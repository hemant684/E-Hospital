const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    // Provide a clearer message to help debugging common issues (Atlas IP whitelist, TLS)
    console.error('Failed to connect to MongoDB. Please check the following:');
    console.error('- Is MONGO_URI set correctly in server/.env?');
    console.error('- If using MongoDB Atlas, has your current IP been added to Network Access (IP whitelist)?');
    console.error('- Is your machine behind a proxy or VPN that might block TLS handshakes?');
    console.error('Original error:');
    console.error(error.message);
    // Exit since the application requires DB connectivity
    process.exit(1);
  }
};

module.exports = connectDB;
