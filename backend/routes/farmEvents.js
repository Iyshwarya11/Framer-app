const express = require('express');
const FarmEvent = require('../models/FarmEvent');
const { auth } = require('../middleware/auth');
const { validateFarmEvent, validateObjectId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/farm-events
// @desc    Get all farm events for a user
// @access  Private
router.get('/', auth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const { type, status, priority, startDate, endDate, search } = req.query;
    
    // Build filter object
    const filter = { user: req.user._id };
    
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const events = await FarmEvent.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'firstName lastName email');

    const total = await FarmEvent.countDocuments(filter);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get farm events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching farm events'
    });
  }
});

// @route   GET /api/farm-events/:id
// @desc    Get single farm event
// @access  Private
router.get('/:id', auth, validateObjectId, async (req, res) => {
  try {
    const event = await FarmEvent.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('user', 'firstName lastName email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Farm event not found'
      });
    }

    res.json({
      success: true,
      data: { event }
    });
  } catch (error) {
    console.error('Get farm event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching farm event'
    });
  }
});

// @route   POST /api/farm-events
// @desc    Create new farm event
// @access  Private
router.post('/', auth, validateFarmEvent, async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      user: req.user._id
    };

    const event = new FarmEvent(eventData);
    await event.save();

    await event.populate('user', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Farm event created successfully',
      data: { event }
    });
  } catch (error) {
    console.error('Create farm event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating farm event'
    });
  }
});

// @route   PUT /api/farm-events/:id
// @desc    Update farm event
// @access  Private
router.put('/:id', auth, validateObjectId, validateFarmEvent, async (req, res) => {
  try {
    const event = await FarmEvent.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('user', 'firstName lastName email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Farm event not found'
      });
    }

    res.json({
      success: true,
      message: 'Farm event updated successfully',
      data: { event }
    });
  } catch (error) {
    console.error('Update farm event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating farm event'
    });
  }
});

// @route   DELETE /api/farm-events/:id
// @desc    Delete farm event
// @access  Private
router.delete('/:id', auth, validateObjectId, async (req, res) => {
  try {
    const event = await FarmEvent.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Farm event not found'
      });
    }

    res.json({
      success: true,
      message: 'Farm event deleted successfully'
    });
  } catch (error) {
    console.error('Delete farm event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting farm event'
    });
  }
});

// @route   GET /api/farm-events/stats/overview
// @desc    Get farm events statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const [
      totalEvents,
      pendingEvents,
      completedEvents,
      eventsByType,
      recentEvents
    ] = await Promise.all([
      FarmEvent.countDocuments({ user: userId }),
      FarmEvent.countDocuments({ user: userId, status: 'pending' }),
      FarmEvent.countDocuments({ user: userId, status: 'completed' }),
      FarmEvent.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      FarmEvent.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('title type date status')
    ]);

    res.json({
      success: true,
      data: {
        totalEvents,
        pendingEvents,
        completedEvents,
        eventsByType,
        recentEvents
      }
    });
  } catch (error) {
    console.error('Get farm events stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
});

// @route   GET /api/farm-events/calendar/:year/:month
// @desc    Get farm events for calendar view
// @access  Private
router.get('/calendar/:year/:month', auth, async (req, res) => {
  try {
    const { year, month } = req.params;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const events = await FarmEvent.find({
      user: req.user._id,
      date: { $gte: startDate, $lte: endDate }
    }).select('title type date status priority location');

    res.json({
      success: true,
      data: { events }
    });
  } catch (error) {
    console.error('Get calendar events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching calendar events'
    });
  }
});

module.exports = router;
