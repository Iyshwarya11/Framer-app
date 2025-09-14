# Farmer App - Full-Stack Offline-First Application

A complete full-stack Offline-First Farmer App with React/Next.js frontend and Node.js/Express backend, featuring real-time synchronization, user authentication, and comprehensive farm event management.

## 🌟 Features

### Core Functionality
- **Full-Stack Architecture**: Complete frontend-backend integration with real API endpoints
- **User Authentication**: JWT-based authentication with role-based access control
- **Offline-First Operation**: Works seamlessly offline with automatic data sync when online
- **Progressive Web App (PWA)**: Installable on mobile devices with service worker support
- **Multilingual Support**: English, Tamil (தமிழ்), and Kannada (ಕನ್ನಡ) with JSON-based locale files
- **Local Data Storage**: IndexedDB/localForage for persistent offline storage
- **Real-time Sync Status**: Clear indicators for online/offline and sync progress
- **Database Integration**: MongoDB with Mongoose ODM for data persistence

### User Interface
- **Intuitive Forms**: Large buttons and easy-to-use forms for farm event logging
- **Farm Event Types**: Sowing, irrigation, pest sightings, harvest, fertilization, pruning, and more
- **AI Alerts Panel**: Displays crop health and drought risk notifications
- **Weather Widget**: Current weather and 3-day forecast for farm decision support
- **Farm Map**: Interactive map for farm plot visualization (bonus feature)
- **Responsive Design**: Mobile-first approach with accessibility standards (WCAG)

### Technical Features
- **TypeScript**: Full type safety and maintainability
- **Tailwind CSS**: Clean, responsive, and accessible UI design
- **React Hooks**: Modern functional components with custom hooks
- **Service Workers**: PWA capabilities and offline caching
- **Modular Architecture**: Reusable components and custom hooks

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB 4.4+
- Modern web browser with PWA support

### Full Stack Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd farmer-app
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env with your MongoDB URI and JWT secret
   npm run migrate  # Creates database and sample data
   npm run dev      # Starts backend server on port 3001
   ```

3. **Frontend Setup**
   ```bash
   cd ..  # Back to project root
   npm install
   cp env.local.example .env.local
   # Edit .env.local with your API URL
   npm run dev      # Starts frontend on port 3000
   ```

4. **Access the Application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:3001`
   - Demo Account: demo@farmerapp.com / demo123

### Building for Production

```bash
npm run build
npm start
```

## 📱 PWA Installation

### Desktop (Chrome/Edge)
1. Open the app in Chrome or Edge
2. Look for the install icon in the address bar
3. Click "Install" to add to your desktop

### Mobile (Android/iOS)
1. Open the app in your mobile browser
2. Look for "Add to Home Screen" option
3. Follow the prompts to install

## 🏗️ Project Structure

```
farmer-app/
├── backend/              # Backend API server
│   ├── config/          # Database configuration
│   ├── middleware/      # Express middleware (auth, validation)
│   ├── models/          # MongoDB models (User, FarmEvent)
│   ├── routes/          # API routes (auth, farm-events, sync)
│   ├── scripts/         # Database migration scripts
│   ├── tests/           # Backend test suite
│   ├── server.js        # Main server file
│   └── package.json     # Backend dependencies
├── app/                 # Next.js app directory
│   ├── layout.tsx       # Root layout with PWA meta tags
│   ├── page.tsx         # Main dashboard page
│   ├── providers.tsx    # App providers (theme, i18n)
│   └── globals.css      # Global styles
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   ├── Dashboard.tsx   # Main dashboard component
│   ├── FarmEventForm.tsx # Farm event logging form
│   ├── SyncStatus.tsx  # Sync status indicator
│   ├── AlertsPanel.tsx # AI alerts display
│   ├── WeatherWidget.tsx # Weather information
│   ├── FarmMap.tsx     # Farm plot visualization
│   └── LanguageSelector.tsx # Language switcher
├── hooks/              # Custom React hooks
│   ├── useOfflineSync.ts # Offline sync logic
│   ├── useAuth.ts      # Authentication hook
│   └── useLanguage.ts  # Language management
├── lib/                # Utility libraries and services
│   ├── apiService.ts   # Backend API communication
│   ├── authService.ts  # Authentication service
│   ├── errorService.ts # Error handling service
│   ├── storage.ts      # IndexedDB/localForage storage
│   ├── syncService.ts  # Sync service for server communication
│   ├── i18n.ts        # Internationalization setup
│   └── utils.ts       # Utility functions
├── locales/           # Translation files
│   ├── en.json       # English translations
│   ├── ta.json       # Tamil translations
│   └── kn.json       # Kannada translations
├── public/            # Static assets
│   ├── icons/        # PWA icons
│   └── manifest.json # PWA manifest
├── next.config.js     # Next.js configuration with PWA
└── INTEGRATION_SETUP.md # Detailed setup guide
```

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file for environment-specific configuration:

```env
# API Configuration
NEXT_PUBLIC_API_URL=https://your-api-url.com
NEXT_PUBLIC_WEATHER_API_KEY=your-weather-api-key

# PWA Configuration
NEXT_PUBLIC_APP_NAME=Farmer App
NEXT_PUBLIC_APP_DESCRIPTION=Offline-First Farm Management
```

### Customization

#### Adding New Languages
1. Create a new JSON file in `locales/` (e.g., `hi.json` for Hindi)
2. Add translations following the existing structure
3. Update `lib/i18n.ts` to include the new language
4. Add the language option in `hooks/useLanguage.ts`

#### Adding New Farm Event Types
1. Update the `FarmEvent` interface in `lib/storage.ts`
2. Add new event types to the form schema in `components/FarmEventForm.tsx`
3. Add translations for the new event types in all locale files

#### Customizing Sync Behavior
1. Modify `lib/syncService.ts` to integrate with your backend API
2. Update the sync endpoints and data structures
3. Adjust sync intervals and retry logic as needed

## 📊 Data Storage

### Local Storage Structure
- **Farm Events**: Stored in IndexedDB with offline-first approach
- **Sync Status**: Tracks online/offline state and sync progress
- **App Settings**: User preferences and language settings
- **Pending Sync**: Events waiting to be synchronized

### Data Models

#### FarmEvent
```typescript
interface FarmEvent {
  id: string;
  type: 'sowing' | 'irrigation' | 'pestSighting' | 'harvest' | 'fertilization' | 'pruning' | 'other';
  date: string;
  description: string;
  location?: string;
  coordinates?: { lat: number; lng: number };
  createdAt: string;
  updatedAt: string;
  synced: boolean;
}
```

## 🔄 Offline Sync

### How It Works
1. **Offline Mode**: All farm events are stored locally in IndexedDB
2. **Online Detection**: Automatically detects network connectivity
3. **Auto Sync**: Syncs pending changes when coming online
4. **Manual Sync**: Users can manually trigger sync
5. **Conflict Resolution**: Handles sync conflicts gracefully

### Sync Status Indicators
- 🟢 **Online**: Connected to internet
- 🔴 **Offline**: Working offline, changes queued
- 🔄 **Syncing**: Currently synchronizing data
- ⏱️ **Last Sync**: Shows when data was last synchronized

## 🌐 Internationalization

### Supported Languages
- **English** (en): Default language
- **Tamil** (ta): தமிழ்
- **Kannada** (kn): ಕನ್ನಡ

### Adding Translations
1. Edit the respective JSON files in `locales/`
2. Use the `useTranslation` hook in components
3. Translation keys follow a nested structure (e.g., `events.types.sowing`)

## 🎨 UI/UX Features

### Accessibility
- WCAG 2.1 AA compliant
- Keyboard navigation support
- Screen reader friendly
- High contrast mode support
- Focus indicators

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface
- Adaptive layouts

### Performance
- Optimized bundle size
- Lazy loading components
- Efficient re-renders
- Minimal network usage

## 🧪 Testing

### Manual Testing
1. **Offline Functionality**
   - Disconnect from internet
   - Add farm events
   - Verify data is stored locally
   - Reconnect and check sync

2. **PWA Features**
   - Install the app
   - Test offline functionality
   - Verify service worker caching

3. **Multilingual Support**
   - Switch between languages
   - Verify all text is translated
   - Check RTL support if applicable

### Browser Support
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 🚀 Deployment

### Netlify
1. Connect your repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `out`
4. Deploy automatically on push

### Vercel
1. Import your repository to Vercel
2. Configure build settings
3. Deploy with zero configuration

### Manual Deployment
1. Run `npm run build`
2. Upload the `out` directory to your web server
3. Configure HTTPS (required for PWA)
4. Set up proper MIME types

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🔮 Future Enhancements

- [ ] Real-time collaboration
- [ ] Advanced analytics dashboard
- [ ] Integration with IoT sensors
- [ ] Machine learning predictions
- [ ] Voice input support
- [ ] Advanced mapping features
- [ ] Export/import functionality
- [ ] Multi-farm management

---

**Built with ❤️ for farmers worldwide**
