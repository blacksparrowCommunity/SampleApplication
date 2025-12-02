// Backend/db/mongo.js
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sampledb';
const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true
};

async function connect() {
  try {
    await mongoose.connect(MONGO_URI, options);
    console.log('MongoDB connected:', MONGO_URI);
  } catch (err) {
    console.error('Mongo connection error', err);
    throw err;
  }
}

module.exports = { connect, mongoose };
