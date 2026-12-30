import 'dotenv/config';
import { connectDB, seedDatabase, closeDB } from './db.js';

await connectDB();
await seedDatabase();
console.log('Seeding completed successfully.');
await closeDB();
process.exit(0);
