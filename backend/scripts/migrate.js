const mongoose = require('mongoose');
require('dotenv').config();

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/farmer_app', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('📦 Connected to MongoDB');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

// Create indexes
const createIndexes = async () => {
  try {
    console.log('🔧 Creating database indexes...');

    // User indexes
    await mongoose.connection.db.collection('users').createIndex({ email: 1 }, { unique: true });
    await mongoose.connection.db.collection('users').createIndex({ username: 1 }, { unique: true });
    await mongoose.connection.db.collection('users').createIndex({ createdAt: -1 });

    // FarmEvent indexes
    await mongoose.connection.db.collection('farmevents').createIndex({ user: 1, date: -1 });
    await mongoose.connection.db.collection('farmevents').createIndex({ type: 1 });
    await mongoose.connection.db.collection('farmevents').createIndex({ isSynced: 1 });
    await mongoose.connection.db.collection('farmevents').createIndex({ clientId: 1 }, { unique: true });
    await mongoose.connection.db.collection('farmevents').createIndex({ createdAt: -1 });

    console.log('✅ Indexes created successfully');
  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    throw error;
  }
};

// Create sample data
const createSampleData = async () => {
  try {
    console.log('🌱 Creating sample data...');

    const User = require('../models/User');
    const FarmEvent = require('../models/FarmEvent');

    // Check if sample data already exists
    const existingUser = await User.findOne({ email: 'demo@farmerapp.com' });
    if (existingUser) {
      console.log('📋 Sample data already exists, skipping...');
      return;
    }

    // Create demo user
    const demoUser = new User({
      username: 'demo_farmer',
      email: 'demo@farmerapp.com',
      password: 'demo123',
      firstName: 'Demo',
      lastName: 'Farmer',
      phone: '+1234567890',
      role: 'farmer',
      preferences: {
        language: 'en',
        theme: 'system',
        notifications: true,
        autoSync: true,
      },
      farmInfo: {
        farmName: 'Demo Farm',
        location: {
          address: '123 Farm Road, Agriculture City',
          coordinates: {
            lat: 40.7128,
            lng: -74.0060,
          },
        },
        farmSize: 50,
        cropTypes: ['wheat', 'corn', 'soybeans'],
      },
    });

    await demoUser.save();
    console.log('👤 Demo user created');

    // Create sample farm events
    const sampleEvents = [
      {
        user: demoUser._id,
        type: 'sowing',
        title: 'Wheat Sowing',
        description: 'Sowed wheat seeds in field A',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        location: {
          name: 'Field A',
          coordinates: { lat: 40.7128, lng: -74.0060 },
        },
        metadata: {
          cropType: 'wheat',
          variety: 'Winter Wheat',
          quantity: 100,
          unit: 'kg',
        },
        status: 'completed',
        priority: 'high',
        clientId: `client_${Date.now()}_1`,
      },
      {
        user: demoUser._id,
        type: 'irrigation',
        title: 'Field Irrigation',
        description: 'Irrigated field B with sprinkler system',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        location: {
          name: 'Field B',
          coordinates: { lat: 40.7130, lng: -74.0058 },
        },
        metadata: {
          cropType: 'corn',
          quantity: 2000,
          unit: 'liters',
        },
        status: 'completed',
        priority: 'medium',
        clientId: `client_${Date.now()}_2`,
      },
      {
        user: demoUser._id,
        type: 'pestSighting',
        title: 'Aphid Infestation',
        description: 'Found aphids on corn plants in field C',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        location: {
          name: 'Field C',
          coordinates: { lat: 40.7132, lng: -74.0056 },
        },
        metadata: {
          cropType: 'corn',
          pestType: 'aphids',
          severity: 'moderate',
        },
        status: 'pending',
        priority: 'urgent',
        clientId: `client_${Date.now()}_3`,
      },
      {
        user: demoUser._id,
        type: 'fertilization',
        title: 'Nitrogen Fertilizer Application',
        description: 'Applied nitrogen fertilizer to wheat field',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        location: {
          name: 'Field A',
          coordinates: { lat: 40.7128, lng: -74.0060 },
        },
        metadata: {
          cropType: 'wheat',
          fertilizerType: 'nitrogen',
          quantity: 50,
          unit: 'kg',
        },
        status: 'completed',
        priority: 'medium',
        clientId: `client_${Date.now()}_4`,
      },
    ];

    for (const eventData of sampleEvents) {
      const event = new FarmEvent(eventData);
      await event.save();
    }

    console.log('🌾 Sample farm events created');
    console.log('✅ Sample data creation completed');
  } catch (error) {
    console.error('❌ Error creating sample data:', error);
    throw error;
  }
};

// Main migration function
const migrate = async () => {
  try {
    await connectDB();
    await createIndexes();
    await createSampleData();
    console.log('🎉 Migration completed successfully');
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('📦 Database connection closed');
  }
};

// Run migration if this file is executed directly
if (require.main === module) {
  migrate();
}

module.exports = { migrate, createIndexes, createSampleData };
