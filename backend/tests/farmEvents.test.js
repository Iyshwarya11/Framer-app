const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const FarmEvent = require('../models/FarmEvent');

describe('Farm Events Endpoints', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // Clean up data
    await User.deleteMany({});
    await FarmEvent.deleteMany({});

    // Create and login a test user
    const userData = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'test123',
      firstName: 'Test',
      lastName: 'User'
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);

    authToken = registerResponse.body.data.token;
    userId = registerResponse.body.data.user._id;
  });

  describe('POST /api/farm-events', () => {
    it('should create a new farm event', async () => {
      const eventData = {
        type: 'sowing',
        title: 'Wheat Sowing',
        description: 'Sowed wheat seeds in field A',
        date: new Date().toISOString(),
        location: {
          name: 'Field A',
          coordinates: { lat: 40.7128, lng: -74.0060 }
        }
      };

      const response = await request(app)
        .post('/api/farm-events')
        .set('Authorization', `Bearer ${authToken}`)
        .send(eventData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.event.title).toBe(eventData.title);
      expect(response.body.data.event.user).toBe(userId);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/farm-events')
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should not create event without authentication', async () => {
      const eventData = {
        type: 'sowing',
        title: 'Wheat Sowing',
        description: 'Sowed wheat seeds in field A',
        date: new Date().toISOString()
      };

      const response = await request(app)
        .post('/api/farm-events')
        .send(eventData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/farm-events', () => {
    beforeEach(async () => {
      // Create test events
      const events = [
        {
          user: userId,
          type: 'sowing',
          title: 'Wheat Sowing',
          description: 'Sowed wheat seeds',
          date: new Date(),
          clientId: 'client_1'
        },
        {
          user: userId,
          type: 'irrigation',
          title: 'Field Irrigation',
          description: 'Irrigated field',
          date: new Date(),
          clientId: 'client_2'
        }
      ];

      await FarmEvent.insertMany(events);
    });

    it('should get all farm events for user', async () => {
      const response = await request(app)
        .get('/api/farm-events')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toHaveLength(2);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should filter events by type', async () => {
      const response = await request(app)
        .get('/api/farm-events?type=sowing')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toHaveLength(1);
      expect(response.body.data.events[0].type).toBe('sowing');
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/farm-events?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toHaveLength(1);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(1);
    });
  });

  describe('PUT /api/farm-events/:id', () => {
    let eventId;

    beforeEach(async () => {
      const eventData = {
        user: userId,
        type: 'sowing',
        title: 'Wheat Sowing',
        description: 'Sowed wheat seeds',
        date: new Date(),
        clientId: 'client_1'
      };

      const event = new FarmEvent(eventData);
      await event.save();
      eventId = event._id;
    });

    it('should update farm event', async () => {
      const updateData = {
        title: 'Updated Wheat Sowing',
        description: 'Updated description'
      };

      const response = await request(app)
        .put(`/api/farm-events/${eventId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.event.title).toBe(updateData.title);
    });

    it('should not update event of another user', async () => {
      // Create another user
      const anotherUserData = {
        username: 'anotheruser',
        email: 'another@example.com',
        password: 'test123',
        firstName: 'Another',
        lastName: 'User'
      };

      const anotherUserResponse = await request(app)
        .post('/api/auth/register')
        .send(anotherUserData);

      const updateData = {
        title: 'Hacked Event'
      };

      const response = await request(app)
        .put(`/api/farm-events/${eventId}`)
        .set('Authorization', `Bearer ${anotherUserResponse.body.data.token}`)
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/farm-events/:id', () => {
    let eventId;

    beforeEach(async () => {
      const eventData = {
        user: userId,
        type: 'sowing',
        title: 'Wheat Sowing',
        description: 'Sowed wheat seeds',
        date: new Date(),
        clientId: 'client_1'
      };

      const event = new FarmEvent(eventData);
      await event.save();
      eventId = event._id;
    });

    it('should delete farm event', async () => {
      const response = await request(app)
        .delete(`/api/farm-events/${eventId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);

      // Verify event is deleted
      const deletedEvent = await FarmEvent.findById(eventId);
      expect(deletedEvent).toBeNull();
    });
  });
});
