import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { Fruit } from '../../models/Fruit'
import { FRUITS_SEED } from '../data/fruits.seed'

dotenv.config();

async function seedFruits() {
    const mongoUri = process.env.MONGO_CONNECTION_URI;
    if (!mongoUri) {
        throw new Error('MONGO_CONNECTION_URI is missing from /.env');
    }

    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to MongoDB");

        const operations = FRUITS_SEED.map((fruit) => ({
            updateOne: {
                filter: { slug: fruit.slug },
                update: { $set: fruit },
                upsert: true
            },
        }));

        const result = await Fruit.bulkWrite(operations);
        console.log(
            `Seed Complete -> Inserted: ${result.upsertedCount}, Updated: ${result.modifiedCount}, Matched: ${result.matchedCount}`
        );

    } catch (error) {
        console.error("Error seeding fruits : ", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
    }
}

seedFruits();