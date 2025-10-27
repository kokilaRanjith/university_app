const mongoose = require('mongoose');
const TrainingData = require('../models/TrainingData');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hostel-ease', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

// Sample training data for food wastage prediction
const sampleTrainingData = [
    {
        date: new Date('2024-01-15'),
        mealType: 'breakfast',
        studentsPresent: 85,
        foodPrepared: 100,
        foodConsumed: 82,
        wastage: 18,
        weather: 'sunny',
        dayOfWeek: 'Monday',
        averageFeedbackScore: 4.2
    },
    {
        date: new Date('2024-01-15'),
        mealType: 'lunch',
        studentsPresent: 92,
        foodPrepared: 120,
        foodConsumed: 105,
        wastage: 15,
        weather: 'sunny',
        dayOfWeek: 'Monday',
        averageFeedbackScore: 4.5
    },
    {
        date: new Date('2024-01-15'),
        mealType: 'dinner',
        studentsPresent: 88,
        foodPrepared: 110,
        foodConsumed: 95,
        wastage: 15,
        weather: 'sunny',
        dayOfWeek: 'Monday',
        averageFeedbackScore: 4.1
    },
    {
        date: new Date('2024-01-16'),
        mealType: 'breakfast',
        studentsPresent: 78,
        foodPrepared: 95,
        foodConsumed: 75,
        wastage: 20,
        weather: 'rainy',
        dayOfWeek: 'Tuesday',
        averageFeedbackScore: 3.8
    },
    {
        date: new Date('2024-01-16'),
        mealType: 'lunch',
        studentsPresent: 95,
        foodPrepared: 125,
        foodConsumed: 110,
        wastage: 15,
        weather: 'rainy',
        dayOfWeek: 'Tuesday',
        averageFeedbackScore: 4.3
    },
    {
        date: new Date('2024-01-16'),
        mealType: 'dinner',
        studentsPresent: 82,
        foodPrepared: 105,
        foodConsumed: 88,
        wastage: 17,
        weather: 'rainy',
        dayOfWeek: 'Tuesday',
        averageFeedbackScore: 4.0
    },
    {
        date: new Date('2024-01-17'),
        mealType: 'breakfast',
        studentsPresent: 90,
        foodPrepared: 105,
        foodConsumed: 88,
        wastage: 17,
        weather: 'cloudy',
        dayOfWeek: 'Wednesday',
        averageFeedbackScore: 4.1
    },
    {
        date: new Date('2024-01-17'),
        mealType: 'lunch',
        studentsPresent: 98,
        foodPrepared: 130,
        foodConsumed: 118,
        wastage: 12,
        weather: 'cloudy',
        dayOfWeek: 'Wednesday',
        averageFeedbackScore: 4.6
    },
    {
        date: new Date('2024-01-17'),
        mealType: 'dinner',
        studentsPresent: 85,
        foodPrepared: 108,
        foodConsumed: 92,
        wastage: 16,
        weather: 'cloudy',
        dayOfWeek: 'Wednesday',
        averageFeedbackScore: 4.2
    },
    {
        date: new Date('2024-01-18'),
        mealType: 'breakfast',
        studentsPresent: 87,
        foodPrepared: 102,
        foodConsumed: 85,
        wastage: 17,
        weather: 'sunny',
        dayOfWeek: 'Thursday',
        averageFeedbackScore: 4.0
    },
    {
        date: new Date('2024-01-18'),
        mealType: 'lunch',
        studentsPresent: 93,
        foodPrepared: 122,
        foodConsumed: 108,
        wastage: 14,
        weather: 'sunny',
        dayOfWeek: 'Thursday',
        averageFeedbackScore: 4.4
    },
    {
        date: new Date('2024-01-18'),
        mealType: 'dinner',
        studentsPresent: 89,
        foodPrepared: 112,
        foodConsumed: 96,
        wastage: 16,
        weather: 'sunny',
        dayOfWeek: 'Thursday',
        averageFeedbackScore: 4.3
    },
    {
        date: new Date('2024-01-19'),
        mealType: 'breakfast',
        studentsPresent: 75,
        foodPrepared: 92,
        foodConsumed: 72,
        wastage: 20,
        weather: 'rainy',
        dayOfWeek: 'Friday',
        averageFeedbackScore: 3.7
    },
    {
        date: new Date('2024-01-19'),
        mealType: 'lunch',
        studentsPresent: 88,
        foodPrepared: 115,
        foodConsumed: 98,
        wastage: 17,
        weather: 'rainy',
        dayOfWeek: 'Friday',
        averageFeedbackScore: 4.1
    },
    {
        date: new Date('2024-01-19'),
        mealType: 'dinner',
        studentsPresent: 70,
        foodPrepared: 95,
        foodConsumed: 75,
        wastage: 20,
        weather: 'rainy',
        dayOfWeek: 'Friday',
        averageFeedbackScore: 3.9
    },
    {
        date: new Date('2024-01-20'),
        mealType: 'breakfast',
        studentsPresent: 65,
        foodPrepared: 85,
        foodConsumed: 62,
        wastage: 23,
        weather: 'sunny',
        dayOfWeek: 'Saturday',
        averageFeedbackScore: 3.5
    },
    {
        date: new Date('2024-01-20'),
        mealType: 'lunch',
        studentsPresent: 72,
        foodPrepared: 95,
        foodConsumed: 78,
        wastage: 17,
        weather: 'sunny',
        dayOfWeek: 'Saturday',
        averageFeedbackScore: 3.8
    },
    {
        date: new Date('2024-01-20'),
        mealType: 'dinner',
        studentsPresent: 68,
        foodPrepared: 90,
        foodConsumed: 72,
        wastage: 18,
        weather: 'sunny',
        dayOfWeek: 'Saturday',
        averageFeedbackScore: 3.6
    },
    {
        date: new Date('2024-01-21'),
        mealType: 'breakfast',
        studentsPresent: 70,
        foodPrepared: 88,
        foodConsumed: 68,
        wastage: 20,
        weather: 'cloudy',
        dayOfWeek: 'Sunday',
        averageFeedbackScore: 3.7
    },
    {
        date: new Date('2024-01-21'),
        mealType: 'lunch',
        studentsPresent: 75,
        foodPrepared: 98,
        foodConsumed: 82,
        wastage: 16,
        weather: 'cloudy',
        dayOfWeek: 'Sunday',
        averageFeedbackScore: 4.0
    }
];

const seedTrainingData = async () => {
    try {
        await connectDB();

        // Clear existing training data
        await TrainingData.deleteMany({});
        console.log('Cleared existing training data');

        // Insert sample training data
        const inserted = await TrainingData.insertMany(sampleTrainingData);
        console.log(`✅ Successfully seeded ${inserted.length} training data records`);

        console.log('Training data seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding training data:', error);
        process.exit(1);
    }
};

seedTrainingData();