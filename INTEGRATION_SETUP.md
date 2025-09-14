# Frontend-Backend Integration Setup Guide

This guide will help you set up the complete Farmer App with both frontend and backend integration.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn
- Git

## Quick Start

### 1. Backend Setup

1. **Navigate to backend directory**:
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
   
   Update the `.env` file:
   ```env
   PORT=3001
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/farmer_app
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   CORS_ORIGIN=http://localhost:3000
   ```

4. **Start MongoDB**:
   - Make sure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017`

5. **Run database migration**:
   ```bash
   npm run migrate
   ```
   This creates indexes and sample data.

6. **Start the backend server**:
   ```bash
   npm run dev
   ```
   Backend will be available at `http://localhost:3001`

### 2. Frontend Setup

1. **Navigate to project root**:
   ```bash
   cd ..
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp env.local.example .env.local
   ```
   
   Update the `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   NEXT_PUBLIC_APP_NAME=Farmer App
   NEXT_PUBLIC_ENABLE_OFFLINE_MODE=true
   NEXT_PUBLIC_ENABLE_PWA=true
   ```

4. **Start the frontend development server**:
   ```bash
   npm run dev
   ```
   Frontend will be available at `http://localhost:3000`

## Project Structure

```
project/
├── backend/                 # Backend API server
│   ├── config/             # Database and app configuration
│   ├── middleware/         # Express middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── scripts/            # Database migration scripts
│   ├── server.js           # Main server file
│   └── package.json
├── app/                    # Next.js app directory
├── components/             # React components
├── hooks/                  # Custom React hooks
├── lib/                    # Utility libraries and services
│   ├── apiService.ts       # Backend API communication
│   ├── authService.ts      # Authentication service
│   ├── syncService.ts      # Offline sync service
│   └── errorService.ts     # Error handling service
├── locales/                # Internationalization files
└── public/                 # Static assets
```

## Key Features Implemented

### Backend Features
- ✅ **RESTful API** with Express.js
- ✅ **Authentication** with JWT tokens
- ✅ **Database Integration** with MongoDB/Mongoose
- ✅ **Farm Events Management** with full CRUD operations
- ✅ **Synchronization System** for offline-first functionality
- ✅ **User Management** with role-based access control
- ✅ **Security** with rate limiting, CORS, validation
- ✅ **Error Handling** with comprehensive error responses

### Frontend Features
- ✅ **API Service Layer** for backend communication
- ✅ **Authentication Service** with React hooks
- ✅ **Offline Sync Integration** with real backend
- ✅ **Error Handling** with retry logic
- ✅ **TypeScript Support** for type safety
- ✅ **PWA Support** for offline functionality

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/preferences` - Update preferences

### Farm Events
- `GET /api/farm-events` - List events (with pagination/filters)
- `POST /api/farm-events` - Create event
- `PUT /api/farm-events/:id` - Update event
- `DELETE /api/farm-events/:id` - Delete event
- `GET /api/farm-events/stats/overview` - Get statistics

### Synchronization
- `POST /api/sync/full` - Full bidirectional sync
- `GET /api/sync/status` - Get sync status
- `POST /api/sync/retry` - Retry failed syncs

## Testing the Integration

### 1. Test Backend API
```bash
# Health check
curl http://localhost:3001/health

# Register a user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "test123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### 2. Test Frontend
1. Open `http://localhost:3000`
2. Register a new account or use demo credentials
3. Create farm events
4. Test offline functionality
5. Test sync when coming back online

### 3. Demo Account
The migration script creates a demo account:
- **Email**: demo@farmerapp.com
- **Password**: demo123

## Development Workflow

### Backend Development
```bash
cd backend
npm run dev  # Starts with nodemon for auto-restart
```

### Frontend Development
```bash
npm run dev  # Starts Next.js dev server
```

### Database Management
```bash
cd backend
npm run migrate  # Run migrations and create sample data
```

## Environment Configuration

### Backend (.env)
```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/farmer_app
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_APP_NAME=Farmer App
NEXT_PUBLIC_ENABLE_OFFLINE_MODE=true
NEXT_PUBLIC_ENABLE_PWA=true
NEXT_PUBLIC_SYNC_INTERVAL=300000
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check connection string in `.env`

2. **CORS Errors**:
   - Verify `CORS_ORIGIN` in backend `.env`
   - Check frontend URL matches

3. **Authentication Issues**:
   - Check JWT_SECRET is set
   - Verify token in browser localStorage

4. **Sync Issues**:
   - Check network connectivity
   - Verify API endpoints are accessible
   - Check browser console for errors

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in backend `.env`.

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use production MongoDB URI
3. Set secure JWT_SECRET
4. Configure proper CORS origins
5. Use PM2 or similar process manager

### Frontend
1. Build the application: `npm run build`
2. Set production API URL
3. Deploy to Vercel, Netlify, or similar

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation in backend/README.md
3. Check browser console and network tabs
4. Verify all environment variables are set correctly

## Next Steps

1. **Add Real-time Features**: WebSocket integration for live updates
2. **File Upload**: Image upload for farm events
3. **Push Notifications**: Browser notifications for alerts
4. **Advanced Analytics**: Detailed reporting and insights
5. **Mobile App**: React Native version
6. **Testing**: Comprehensive test suite
7. **CI/CD**: Automated deployment pipeline
