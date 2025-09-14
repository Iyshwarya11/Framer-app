const express = require('express');
const FarmEvent = require('../models/FarmEvent');
const { auth } = require('../middleware/auth');
const { validateSyncRequest } = require('../middleware/validation');

const router = express.Router();

// @route   POST /api/sync/upload
// @desc    Upload farm events from client
// @access  Private
router.post('/upload', auth, validateSyncRequest, async (req, res) => {
  try {
    const { events, lastSyncTime } = req.body;
    const userId = req.user._id;
    
    const results = {
      created: 0,
      updated: 0,
      errors: []
    };

    for (const eventData of events) {
      try {
        // Check if event already exists by clientId
        const existingEvent = await FarmEvent.findOne({
          clientId: eventData.clientId,
          user: userId
        });

        if (existingEvent) {
          // Update existing event
          Object.assign(existingEvent, eventData);
          existingEvent.isSynced = true;
          existingEvent.syncStatus.lastSyncAttempt = new Date();
          existingEvent.syncStatus.syncAttempts = 0;
          existingEvent.syncStatus.syncError = null;
          await existingEvent.save();
          results.updated++;
        } else {
          // Create new event
          const newEvent = new FarmEvent({
            ...eventData,
            user: userId,
            isSynced: true,
            syncStatus: {
              lastSyncAttempt: new Date(),
              syncAttempts: 0,
              syncError: null
            }
          });
          await newEvent.save();
          results.created++;
        }
      } catch (error) {
        console.error(`Error processing event ${eventData.clientId}:`, error);
        results.errors.push({
          clientId: eventData.clientId,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: 'Sync upload completed',
      data: {
        results,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Sync upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during sync upload'
    });
  }
});

// @route   GET /api/sync/download
// @desc    Download farm events to client
// @access  Private
router.get('/download', auth, async (req, res) => {
  try {
    const { lastSyncTime, limit = 100 } = req.query;
    const userId = req.user._id;
    
    const filter = { user: userId };
    
    if (lastSyncTime) {
      filter.updatedAt = { $gt: new Date(lastSyncTime) };
    }

    const events = await FarmEvent.find(filter)
      .sort({ updatedAt: 1 })
      .limit(parseInt(limit))
      .select('-__v');

    res.json({
      success: true,
      message: 'Sync download completed',
      data: {
        events,
        timestamp: new Date().toISOString(),
        count: events.length
      }
    });
  } catch (error) {
    console.error('Sync download error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during sync download'
    });
  }
});

// @route   POST /api/sync/full
// @desc    Perform full bidirectional sync
// @access  Private
router.post('/full', auth, validateSyncRequest, async (req, res) => {
  try {
    const { events, lastSyncTime } = req.body;
    const userId = req.user._id;
    
    const results = {
      upload: {
        created: 0,
        updated: 0,
        errors: []
      },
      download: {
        events: [],
        count: 0
      }
    };

    // Upload client events
    if (events && events.length > 0) {
      for (const eventData of events) {
        try {
          const existingEvent = await FarmEvent.findOne({
            clientId: eventData.clientId,
            user: userId
          });

          if (existingEvent) {
            Object.assign(existingEvent, eventData);
            existingEvent.isSynced = true;
            existingEvent.syncStatus.lastSyncAttempt = new Date();
            existingEvent.syncStatus.syncAttempts = 0;
            existingEvent.syncStatus.syncError = null;
            await existingEvent.save();
            results.upload.updated++;
          } else {
            const newEvent = new FarmEvent({
              ...eventData,
              user: userId,
              isSynced: true,
              syncStatus: {
                lastSyncAttempt: new Date(),
                syncAttempts: 0,
                syncError: null
              }
            });
            await newEvent.save();
            results.upload.created++;
          }
        } catch (error) {
          console.error(`Error processing event ${eventData.clientId}:`, error);
          results.upload.errors.push({
            clientId: eventData.clientId,
            error: error.message
          });
        }
      }
    }

    // Download server events
    const downloadFilter = { user: userId };
    if (lastSyncTime) {
      downloadFilter.updatedAt = { $gt: new Date(lastSyncTime) };
    }

    const serverEvents = await FarmEvent.find(downloadFilter)
      .sort({ updatedAt: 1 })
      .limit(100)
      .select('-__v');

    results.download.events = serverEvents;
    results.download.count = serverEvents.length;

    res.json({
      success: true,
      message: 'Full sync completed',
      data: {
        results,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Full sync error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during full sync'
    });
  }
});

// @route   GET /api/sync/status
// @desc    Get sync status for user
// @access  Private
router.get('/status', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const [
      totalEvents,
      syncedEvents,
      pendingEvents,
      lastSyncTime
    ] = await Promise.all([
      FarmEvent.countDocuments({ user: userId }),
      FarmEvent.countDocuments({ user: userId, isSynced: true }),
      FarmEvent.countDocuments({ user: userId, isSynced: false }),
      FarmEvent.findOne({ user: userId, isSynced: true })
        .sort({ syncStatus.lastSyncAttempt: -1 })
        .select('syncStatus.lastSyncAttempt')
    ]);

    res.json({
      success: true,
      data: {
        totalEvents,
        syncedEvents,
        pendingEvents,
        lastSyncTime: lastSyncTime?.syncStatus?.lastSyncAttempt || null,
        syncPercentage: totalEvents > 0 ? Math.round((syncedEvents / totalEvents) * 100) : 0
      }
    });
  } catch (error) {
    console.error('Get sync status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching sync status'
    });
  }
});

// @route   POST /api/sync/retry
// @desc    Retry failed sync events
// @access  Private
router.post('/retry', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    const maxRetries = 3;
    
    const failedEvents = await FarmEvent.find({
      user: userId,
      isSynced: false,
      'syncStatus.syncAttempts': { $lt: maxRetries }
    });

    const results = {
      retried: 0,
      errors: []
    };

    for (const event of failedEvents) {
      try {
        event.syncStatus.lastSyncAttempt = new Date();
        event.syncStatus.syncAttempts += 1;
        event.syncStatus.syncError = null;
        await event.save();
        results.retried++;
      } catch (error) {
        console.error(`Error retrying event ${event.clientId}:`, error);
        results.errors.push({
          clientId: event.clientId,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: 'Retry sync completed',
      data: {
        results,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Retry sync error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during retry sync'
    });
  }
});

module.exports = router;
