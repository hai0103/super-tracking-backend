const mongoose = require('mongoose');

// Helper function to encode MongoDB URI if it contains special characters
const encodeMongoURI = (uri) => {
  if (!uri || !uri.includes('mongodb+srv://') && !uri.includes('mongodb://')) {
    return uri;
  }

  try {
    // Parse the URI
    const url = new URL(uri);
    
    // If password exists and contains special characters, encode it
    if (url.password) {
      // Decode first in case it's already encoded, then re-encode properly
      const decodedPassword = decodeURIComponent(url.password);
      const encodedPassword = encodeURIComponent(decodedPassword);
      
      // Reconstruct the URI with encoded password
      url.password = encodedPassword;
      return url.toString();
    }
    
    return uri;
  } catch (error) {
    // If URL parsing fails, try manual encoding for mongodb+srv://
    if (uri.includes('mongodb+srv://')) {
      // Simpler approach: encode password between : and @
      const parts = uri.split('@');
      if (parts.length > 1) {
        const credentials = parts[0].split('://')[1];
        const [username, ...passwordParts] = credentials.split(':');
        const password = passwordParts.join(':');
        const encodedPassword = encodeURIComponent(password);
        return uri.replace(`:${password}@`, `:${encodedPassword}@`);
      }
    }
    
    return uri;
  }
};

const connectDB = async () => {
  try {
    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/package_tracking';
    
    // Encode URI if it contains special characters in password
    mongoURI = encodeMongoURI(mongoURI);
    
    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;

