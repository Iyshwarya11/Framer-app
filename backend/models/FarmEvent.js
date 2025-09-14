const mongoose = require('mongoose');

const farmEventSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  type: {
    type: String,
    required: [true, 'Event type is required'],
    enum: ['sowing', 'irrigation', 'pestSighting', 'harvest', 'fertilization', 'pruning', 'other']
  },
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  date: {
    type: Date,
    required: [true, 'Event date is required']
  },
  location: {
    name: String,
    coordinates: {
      lat: {
        type: Number,
        min: -90,
        max: 90
      },
      lng: {
        type: Number,
        min: -180,
        max: 180
      }
    }
  },
  images: [{
    url: String,
    filename: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  metadata: {
    cropType: String,
    variety: String,
    quantity: Number,
    unit: String,
    weather: {
      temperature: Number,
      humidity: Number,
      rainfall: Number
    },
    notes: String
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'cancelled'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  tags: [String],
  isSynced: {
    type: Boolean,
    default: false
  },
  syncStatus: {
    lastSyncAttempt: Date,
    syncAttempts: {
      type: Number,
      default: 0
    },
    syncError: String
  },
  clientId: {
    type: String,
    required: true,
    unique: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
farmEventSchema.index({ user: 1, date: -1 });
farmEventSchema.index({ type: 1 });
farmEventSchema.index({ isSynced: 1 });
farmEventSchema.index({ clientId: 1 });
farmEventSchema.index({ createdAt: -1 });

// Virtual for formatted date
farmEventSchema.virtual('formattedDate').get(function() {
  return this.date.toISOString().split('T')[0];
});

// Ensure virtual fields are serialized
farmEventSchema.set('toJSON', { virtuals: true });

// Pre-save middleware to generate clientId if not provided
farmEventSchema.pre('save', function(next) {
  if (!this.clientId) {
    this.clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  next();
});

module.exports = mongoose.model('FarmEvent', farmEventSchema);
