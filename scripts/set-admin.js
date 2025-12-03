/**
 * Script to set a user as an admin
 * 
 * Usage: node scripts/set-admin.js <email>
 * 
 * Example: node scripts/set-admin.js admin@example.com
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import User model
const User = require('../models/User');

// Connect to database
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

// Get email from command line arguments
const email = process.argv[2];

if (!email) {
  console.error('Please provide an email address');
  console.log('Usage: node scripts/set-admin.js <email>');
  process.exit(1);
}

// Find user and set as admin
async function setAdmin() {
  try {
    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.error(`User with email ${email} not found`);
      process.exit(1);
    }

    // Set user as admin
    user.isAdmin = true;
    await user.save();

    console.log(`User ${user.firstName} ${user.lastName} (${user.email}) is now an admin`);
    process.exit(0);
  } catch (err) {
    console.error('Error setting admin:', err);
    process.exit(1);
  }
}

setAdmin();
