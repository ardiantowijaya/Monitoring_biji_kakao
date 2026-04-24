const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {});
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.warn(`MongoDB Connection Failed: ${error.message}`);
        console.warn('Aplikasi akan berjalan dengan in-memory database (data tidak persisten setelah restart).');
    }
};

module.exports = connectDB;

