const express = require('express');
const path = require('path');
const morgan = require('morgan');
const bodyParser = require('body-parser');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const dotenv = require('dotenv');
const helmet = require('helmet');
const cors = require('cors');
const passport = require('passport');

// Load environment variables
dotenv.config();
require('./config/passport');

// Database connection
const connectDB = require('./config/db');
connectDB();

// Initialize Express app
const app = express();

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? [process.env.BASE_URL] // In production, only allow requests from your domain
    : '*', // In development, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net", "https://www.youtube.com", "https://youtube.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://cdnjs.cloudflare.com", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "https://*.youtube.com", "https://*.ytimg.com"],
      connectSrc: ["'self'", "https:", "https://*.youtube.com"],
      frameSrc: ["'self'", "https://www.youtube.com", "https://youtube.com", "https://*.youtube.com"],
      mediaSrc: ["'self'", "https://*.youtube.com"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  }
}));

// Middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parser
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// Method override for PUT and DELETE requests
app.use(methodOverride('_method'));

// Set up EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static folder
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Session configuration
const sessionOptions = {
  secret: process.env.SESSION_SECRET || 'fallback_secret_key_for_development',
  resave: true, // Changed to true to ensure session is saved
  saveUninitialized: true, // Changed to true to create session for all users
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions',
    ttl: 24 * 60 * 60, // 1 day
    autoRemove: 'native',
    touchAfter: 24 * 3600 // time period in seconds
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 1 day
    httpOnly: true,
    secure: false, // Set to false for both environments until HTTPS is properly configured
    sameSite: 'lax'
  }
};

// In production, trust proxy and set secure cookie if using HTTPS
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
  // Uncomment the line below when your production environment has HTTPS properly configured
  // sessionOptions.cookie.secure = true;
}

app.use(session(sessionOptions));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Log session middleware only in development
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log('Session ID:', req.sessionID);
    console.log('Session data:', req.session);
    next();
  });
}

// Production specific middleware
if (process.env.NODE_ENV === 'production') {
  // Set trust proxy if behind a reverse proxy (like Heroku, Nginx)
  app.set('trust proxy', 1);

  // Add more strict CSP in production
  app.use((_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://fonts.googleapis.com; font-src 'self' https://cdnjs.cloudflare.com https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https:;"
    );
    next();
  });
}

// Global variables middleware
app.use(async (req, res, next) => {
  // Check if session exists and has userId
  res.locals.user = req.session && req.session.userId ? true : false;
  res.locals.userName = req.session && req.session.userName ? req.session.userName : '';

  // Check if user is admin
  if (req.session && req.session.userId) {
    try {
      const User = require('./models/User');
      const user = await User.findById(req.session.userId);
      res.locals.isAdmin = user && user.isAdmin ? true : false;
    } catch (err) {
      console.error('Error checking admin status:', err);
      res.locals.isAdmin = false;
    }
  } else {
    res.locals.isAdmin = false;
  }

  // Log only in development
  if (process.env.NODE_ENV !== 'production') {
    console.log('Global middleware - res.locals:', res.locals);
  }

  next();
});

// Language middleware
app.use((req, res, next) => {
  let lang = 'en';
  if (req.session && req.session.language) {
    lang = req.session.language;
  } else if (req.user && req.user.language) {
    lang = req.user.language;
  }
  res.locals.language = lang;
  next();
});

// Routes
app.use('/', require('./routes/indexRoutes'));
app.use('/auth', require('./routes/authRoutes'));
app.use('/budget', require('./routes/budgetRoutes'));
app.use('/expenses', require('./routes/expenseRoutes'));
app.use('/analytics', require('./routes/analyticsRoutes'));
app.use('/reminders', require('./routes/reminderRoutes'));
app.use('/chatbot', require('./routes/chatbotRoutes'));
app.use('/profile', require('./routes/profileRoutes'));
app.use('/admin', require('./routes/adminRoutes'));
app.use('/api/currency', require('./routes/currencyRoutes'));
app.use('/challenges', require('./routes/challengeRoutes'));

// Push Notifications API
app.use('/api/notifications', require('./routes/notificationsRoutes'));

// Speech Analysis API
app.use('/api', require('./routes/speechRoutes'));

// 404 handlerllk
app.use((_req, res) => {
  console.log('404 handler - Page not found');
  res.status(404).render('404', {
    title: 'Page Not Found'
  });
});

module.exports = app;
