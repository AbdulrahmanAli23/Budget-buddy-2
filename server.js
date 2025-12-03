const app = require('./app');
const dotenv = require('dotenv');
const currencyService = require('./utils/currencyService');

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  // Initialize currency service
  try {
    console.log('🔄 Initializing currency service...');
    await currencyService.initializeDefaultCurrencies();

    // Schedule automatic exchange rate updates
    currencyService.scheduleUpdates();
    console.log('✅ Currency service initialized successfully');
    console.log('🔄 Automatic exchange rate updates scheduled (every 24 hours)');
  } catch (error) {
    console.error('❌ Error initializing currency service:', error);
  }
});