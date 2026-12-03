import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    let mongoUri = process.env.MONGO_CONNECTION_URI || '';

    // Handle placeholder username/password if present in URI
    if (process.env.MONGO_USER) {
      mongoUri = mongoUri.replace('<db_username>', encodeURIComponent(process.env.MONGO_USER));
    }
    if (process.env.MONGO_PASSWORD) {
      mongoUri = mongoUri.replace('<db_password>', encodeURIComponent(process.env.MONGO_PASSWORD));
    }

    // Fallback if MONGO_CONNECTION_URI is missing but USER & PASSWORD exist
    if (!mongoUri && process.env.MONGO_USER && process.env.MONGO_PASSWORD) {
      mongoUri = `mongodb+srv://${encodeURIComponent(process.env.MONGO_USER)}:${encodeURIComponent(process.env.MONGO_PASSWORD)}@cluster0.5iadenx.mongodb.net/fruit?retryWrites=true&w=majority`;
    }

    if (!mongoUri) {
      throw new Error('MongoDB connection URI is not configured in .env');
    }

    mongoose.connection.on('connected', () => {
      console.log('✅ MongoDB connected successfully to Atlas');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message || err);
      if (err.message && err.message.includes('alert number 80')) {
        console.warn('💡 Tip: SSL alert 80 almost always means your current IP address is not whitelisted in MongoDB Atlas. Go to MongoDB Atlas -> Network Access and add your IP or 0.0.0.0/0.');
      }
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    await mongoose.connect(mongoUri, {
      dbName: 'fruit',
      serverSelectionTimeoutMS: 5000,
    });
  } catch (error: any) {
    console.error('❌ Failed to connect to MongoDB Atlas:', error.message || error);
    if (error.message && error.message.includes('alert number 80')) {
      console.warn('💡 Tip: SSL alert 80 almost always means your current IP address is not whitelisted in MongoDB Atlas. Go to MongoDB Atlas -> Network Access and add your IP or 0.0.0.0/0.');
    }
  }
};
