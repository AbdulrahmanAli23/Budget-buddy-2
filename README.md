# Budget Buddy - Personal Finance Management System

<div align="center">
  <img src="public/images/Budgeticoo.png" alt="Budget Buddy Dashboard" width="600"/>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![Node.js](https://img.shields.io/badge/Node.js-v16+-green.svg)](https://nodejs.org)
  [![MongoDB](https://img.shields.io/badge/MongoDB-v4.4+-blue.svg)](https://www.mongodb.com)
  [![PWA](https://img.shields.io/badge/PWA-Ready-purple.svg)](https://web.dev/progressive-web-apps/)
</div>

## 📋 Overview

Budget Buddy is a comprehensive personal finance management system designed to help users take control of their financial lives. With an intuitive interface and powerful features, it enables users to track income, manage expenses, set budgets, and receive AI-powered financial insights.

**🚀 Now Available as a Progressive Web App (PWA)!** - Install on your mobile device or desktop for a native app experience.

## 🚀 Features

### 💰 Financial Management

- **Expense Tracking**

- Add, edit, and delete expenses

  - Categorize expenses (Housing, Food, Transportation, etc.)
  - Set payment methods
  - Add expense dates and descriptions
  - **NEW: AI-Powered Invoice Analysis** - Upload receipt/invoice images and automatically extract expense data using Google Gemini AI
  - View expense history and trends
  - Export expense data

- **Income Management**

  - Track multiple income sources
  - Set income categories
  - Add income dates and descriptions
  - View income history

- **Budget Planning**
  - Set monthly budgets by category
  - Track budget vs actual spending
  - Receive budget notifications
  - Visual budget progress indicators

### 📊 Analytics & Insights

- **Visual Analytics**

  - Interactive charts and graphs
  - Expense breakdown by category
  - Monthly spending trends
  - Income vs expense comparison
  - Budget utilization charts

- **Smart Reports**
  - Monthly financial summaries
  - Category-wise spending analysis
  - Budget performance reports
  - Exportable financial data

### 🤖 AI-Powered Features

- **Smart Invoice Analysis**

  - Upload receipt/invoice photos
  - Automatic data extraction using Google Gemini AI
  - Extracts amount, date, category, and description
  - Supports multiple languages (Arabic/English)
  - Real-time processing with loading indicators
  - Available in add/edit expense forms and dashboard

- **AI Financial Assistant**
  - Chat with AI-powered financial advisor
  - Get personalized financial advice
  - Budget optimization suggestions
  - Saving and investment tips
  - Multi-language support (Arabic/English)

### 🔔 Smart Notifications

- **Budget Alerts**

  - Real-time budget limit notifications
  - Category-wise spending alerts
  - Email notifications for budget overruns

- **Reminder System**
  - Set payment reminders
  - Due date notifications
  - Customizable reminder intervals
  - Email and in-app notifications

### 👤 User Management

- **Account Security**

  - Secure registration and login
  - Email verification system
  - Password reset functionality
  - Session management
  - **NEW: Google OAuth Integration** - Sign in with Google account

- **Profile Management**
  - Update personal information
  - Change password securely
  - Manage account preferences
  - Profile picture upload

### 📱 Progressive Web App (PWA)

- **Mobile App Experience**

  - Install on home screen (iOS/Android)
  - Native app-like interface
  - Full-screen mode
  - Splash screen and app icons

- **Offline Functionality**

  - Works without internet connection
  - Cached data for offline viewing
  - Sync when back online
  - Offline expense entry

- **Push Notifications**

  - Budget alerts and reminders
  - Real-time notifications
  - Customizable notification settings
  - Background sync

- **Performance**
  - Fast loading with service worker caching
  - Optimized for mobile devices
  - Responsive design
  - Smooth animations

### 🎨 UI/UX Features

- Dark/Light theme support
- Responsive design
- Modern glass-morphism interface
- Intuitive navigation
- Real-time notifications
- Smooth loading animations
- Toast notifications

### 👨‍💼 Admin Dashboard

- **Main Panel** (`/admin`)

  - Real-time system statistics
  - Interactive financial charts
  - User activity monitoring
  - System alerts
  - AJAX-powered updates

- **Analytics** (`/admin/analytics`)

  - Comprehensive data visualization
  - Financial trend analysis
  - User engagement metrics
  - Exportable reports
  - Customizable date ranges

- **User Management** (`/admin/users`)
  - Advanced user database
  - Real-time profile management
  - Account status control
  - Permission management
  - Bulk operations
  - CSV export functionality

## 🛠️ Technology Stack

### Frontend

- EJS (Embedded JavaScript)
- CSS3 with custom variables
- Modern JavaScript (ES6+)
- Chart.js for visualization
- Fetch API for AJAX
- Font Awesome icons
- CSS Grid/Flexbox
- LocalStorage for state management
- **PWA Technologies**
  - Service Workers for offline functionality
  - Web App Manifest for app installation
  - Push API for notifications
  - Background Sync API

### Backend

- Node.js runtime
- Express.js framework
- MongoDB database
- Mongoose ODM
- Session-based authentication
- Nodemailer for emails
- Google Gemini API integration
- **NEW: Passport.js with Google OAuth**

### Security

- bcrypt for password hashing
- Helmet for HTTP security
- CORS protection
- Input validation
- Environment variables
- Rate limiting
- Content Security Policy

## 🚀 Getting Started

### Prerequisites

- Node.js (v16+)
- MongoDB (v4.4+)
- npm/yarn
- Google Gemini API key

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/budget-buddy.git
   cd budget-buddy
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables:
   Create a `.env` file with:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_session_secret
   GEMINI_API_KEY=your_gemini_api_key
   EMAIL_USER=your_email
   EMAIL_PASS=your_email_password
   PORT=3000
   NODE_ENV=development
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

### PWA Installation

1. **On Mobile (Chrome/Edge)**:

   - Visit the website
   - Tap the "Install" button in the address bar
   - Or tap the floating install button
   - Follow the prompts to install

2. **On Desktop (Chrome/Edge)**:

   - Visit the website
   - Click the install icon in the address bar
   - Or click the floating install button
   - Follow the prompts to install

3. **On iOS Safari**:
   - Visit the website
   - Tap the share button
   - Select "Add to Home Screen"
   - Follow the prompts

## 📱 PWA Features

### Offline Mode

- View cached dashboard data
- Add expenses (syncs when online)
- View analytics and reports
- Access basic functionality without internet

### App Shortcuts

- Quick access to Add Expense
- Direct Dashboard access
- Analytics shortcut
- Right-click menu shortcuts (desktop)

### Notifications

- Budget limit alerts
- Payment reminders
- System updates
- Customizable notification preferences

### Performance

- Fast loading with service worker caching
- Optimized for mobile devices
- Smooth animations and transitions
- Efficient data management

## 🔧 Configuration

### PWA Settings

The PWA configuration can be customized in the following files:

- `public/manifest.json` - App metadata and installation settings
- `public/sw.js` - Service worker for offline functionality
- `public/js/pwa.js` - PWA management and notifications

### Customization

1. **App Icons**: Replace icons in `public/images/` with your own
2. **Colors**: Update theme colors in `manifest.json` and CSS variables
3. **Notifications**: Customize notification settings in `pwa.js`
4. **Offline Content**: Modify cached files in `sw.js`

## 📊 API Endpoints

### Authentication

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/verify/:token` - Email verification

### Expenses

- `GET /expenses` - Get all expenses
- `POST /expenses` - Add new expense
- `PUT /expenses/:id` - Update expense
- `DELETE /expenses/:id` - Delete expense
- `POST /expenses/analyze-image` - AI image analysis

### Analytics

- `GET /analytics` - Get analytics data
- `GET /analytics/export` - Export data

### PWA

- `GET /api/health` - Health check for offline detection
- `GET /manifest.json` - PWA manifest
- `GET /sw.js` - Service worker

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Google Gemini AI for intelligent invoice analysis
- Chart.js for beautiful data visualization
- Font Awesome for icons
- The open-source community for inspiration and tools

## 📞 Support

For support, email support@budgetbuddy.com or join our Slack channel.

---

**Made with ❤️ by the Budget Buddy Team**
