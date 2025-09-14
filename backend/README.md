# Farmer App Backend

A robust Node.js/Express.js backend API for the Farmer App, designed to support offline-first functionality with real-time synchronization.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Farm Events Management**: CRUD operations for farm events with offline sync support
- **Real-time Synchronization**: Bidirectional sync between client and server
- **Database Integration**: MongoDB with Mongoose ODM
- **Error Handling**: Comprehensive error handling with retry logic
- **Security**: Rate limiting, CORS, helmet, input validation
- **API Documentation**: Well-structured REST API endpoints

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: express-validator
- **Security**: helmet, cors, express-rate-limit
- **Environment**: dotenv

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. **Clone the repository and navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   PORT=3001
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/farmer_app
   JWT_SECRET=your-super-secret-jwt-key-here
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB**:
   Make sure MongoDB is running on your system.

5. **Run database migration** (optional):
   ```bash
   npm run migrate
   ```
   This will create indexes and sample data.

6. **Start the server**:
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/preferences` - Update user preferences
- `POST /api/auth/change-password` - Change password

### Farm Events
- `GET /api/farm-events` - Get all farm events (with pagination and filters)
- `GET /api/farm-events/:id` - Get single farm event
- `POST /api/farm-events` - Create new farm event
- `PUT /api/farm-events/:id` - Update farm event
- `DELETE /api/farm-events/:id` - Delete farm event
- `GET /api/farm-events/stats/overview` - Get farm events statistics
- `GET /api/farm-events/calendar/:year/:month` - Get calendar events

### Synchronization
- `POST /api/sync/upload` - Upload events from client
- `GET /api/sync/download` - Download events to client
- `POST /api/sync/full` - Perform full bidirectional sync
- `GET /api/sync/status` - Get sync status
- `POST /api/sync/retry` - Retry failed sync events

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id/status` - Update user status
- `PUT /api/users/:id/role` - Update user role
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats/overview` - Get user statistics

## Database Schema

### User Model
```javascript
{
  username: String (unique),
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  phone: String,
  role: String (farmer|admin|advisor),
  isActive: Boolean,
  lastLogin: Date,
  preferences: {
    language: String,
    theme: String,
    notifications: Boolean,
    autoSync: Boolean
  },
  farmInfo: {
    farmName: String,
    location: Object,
    farmSize: Number,
    cropTypes: [String]
  }
}
```

### FarmEvent Model
```javascript
{
  user: ObjectId (ref: User),
  type: String (sowing|irrigation|pestSighting|harvest|fertilization|pruning|other),
  title: String,
  description: String,
  date: Date,
  location: {
    name: String,
    coordinates: { lat: Number, lng: Number }
  },
  images: [Object],
  metadata: Object,
  status: String (pending|completed|cancelled),
  priority: String (low|medium|high|urgent),
  tags: [String],
  isSynced: Boolean,
  syncStatus: Object,
  clientId: String (unique)
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/farmer_app |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRES_IN` | JWT expiration time | 7d |
| `CORS_ORIGIN` | CORS allowed origin | http://localhost:3000 |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | 900000 (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100 |

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run migrate` - Run database migration

### Code Structure
```
backend/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling middleware
│   └── validation.js        # Input validation middleware
├── models/
│   ├── User.js              # User model
│   └── FarmEvent.js         # Farm event model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── farmEvents.js        # Farm events routes
│   ├── sync.js              # Sync routes
│   └── users.js             # User management routes
├── scripts/
│   └── migrate.js           # Database migration script
├── server.js                # Main server file
└── package.json
```

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Comprehensive request validation
- **CORS Protection**: Configured CORS policies
- **Helmet**: Security headers
- **Error Handling**: Secure error responses

## Testing

Run the test suite:
```bash
npm test
```

## Deployment

1. **Set production environment variables**
2. **Build the application**:
   ```bash
   npm install --production
   ```
3. **Start the server**:
   ```bash
   npm start
   ```

## API Documentation

The API follows RESTful conventions and returns JSON responses. All endpoints require authentication except for registration and login.

### Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Format
```json
{
  "success": false,
  "message": "Error description",
  "errors": [ ... ]
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
