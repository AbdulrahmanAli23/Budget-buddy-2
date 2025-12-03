const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/budget-buddy')
  .then(async () => {
    console.log('MongoDB Connected');
    
    // Drop collections
    try {
      await mongoose.connection.db.dropCollection('users');
      console.log('Users collection dropped');
    } catch (err) {
      console.log('Users collection does not exist or already dropped');
    }
    
    try {
      await mongoose.connection.db.dropCollection('budgets');
      console.log('Budgets collection dropped');
    } catch (err) {
      console.log('Budgets collection does not exist or already dropped');
    }
    
    try {
      await mongoose.connection.db.dropCollection('expenses');
      console.log('Expenses collection dropped');
    } catch (err) {
      console.log('Expenses collection does not exist or already dropped');
    }
    
    try {
      await mongoose.connection.db.dropCollection('sessions');
      console.log('Sessions collection dropped');
    } catch (err) {
      console.log('Sessions collection does not exist or already dropped');
    }
    
    console.log('Database reset complete');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  });
