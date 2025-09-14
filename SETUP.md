# Farmer App - Quick Setup Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm installed
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```
   
   If you encounter issues with npm not being recognized, ensure Node.js is properly installed and added to your PATH.

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Open in Browser**
   Navigate to `http://localhost:3000`

## 📱 Testing PWA Features

### Install as PWA
1. Open the app in Chrome/Edge
2. Look for the install icon (⊕) in the address bar
3. Click "Install" to add to your desktop

### Test Offline Functionality
1. Open Developer Tools (F12)
2. Go to Network tab
3. Check "Offline" to simulate no internet
4. Add farm events - they should be stored locally
5. Uncheck "Offline" to go back online
6. Watch the sync status indicator

### Test Multilingual Support
1. Click the language selector in the top-right
2. Switch between English, Tamil (தமிழ்), and Kannada (ಕನ್ನಡ)
3. Verify all text is translated

## 🏗️ Project Structure Overview

```
farmer-app/
├── app/                 # Next.js app directory
├── components/          # React components
├── hooks/              # Custom hooks
├── lib/                # Utilities and services
├── locales/            # Translation files
└── public/             # Static assets
```

## 🔧 Key Features Implemented

### ✅ Offline-First Architecture
- IndexedDB storage with localForage
- Automatic sync when online
- Offline event logging
- Sync status indicators

### ✅ Progressive Web App (PWA)
- Service worker for caching
- Installable on mobile/desktop
- Offline functionality
- App manifest

### ✅ Multilingual Support
- English, Tamil, Kannada
- JSON-based translations
- Language switcher
- RTL support ready

### ✅ Modern UI/UX
- Tailwind CSS styling
- Responsive design
- Accessibility features
- Mobile-first approach

### ✅ Core Components
- Dashboard with tabs
- Farm event forms
- AI alerts panel
- Weather widget
- Farm map visualization
- Sync status indicator

## 🧪 Testing Checklist

- [ ] App loads without errors
- [ ] Can add farm events offline
- [ ] Events sync when online
- [ ] Language switching works
- [ ] PWA installation works
- [ ] Responsive design on mobile
- [ ] All forms are functional
- [ ] Weather widget displays
- [ ] Map component loads
- [ ] Alerts panel shows data

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Netlify/Vercel
1. Connect your repository
2. Set build command: `npm run build`
3. Set publish directory: `out`
4. Deploy!

## 🆘 Troubleshooting

### Common Issues

1. **npm not recognized**
   - Install Node.js from nodejs.org
   - Restart terminal/command prompt

2. **Build errors**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Node.js version: `node --version`

3. **PWA not installing**
   - Ensure HTTPS in production
   - Check manifest.json is accessible
   - Verify service worker registration

4. **Offline sync not working**
   - Check browser console for errors
   - Verify IndexedDB is supported
   - Test network connectivity

## 📞 Support

If you encounter issues:
1. Check the browser console for errors
2. Review the README.md for detailed documentation
3. Ensure all dependencies are installed
4. Verify Node.js version compatibility

---

**Ready to help farmers manage their fields efficiently! 🌱**
