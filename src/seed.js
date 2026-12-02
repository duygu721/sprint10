import 'dotenv/config';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/database.js';
import { Event } from './models/event-model.js';
import { seedEvents } from './data/seed-events.js';
import { User } from './models/user-model.js';

try {
  await connectDatabase();
  await Event.deleteMany({});
  await User.deleteMany({});
  const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
  const seedUser = await User.create({ name: 'Seed User', email: 'seed@kampus.local', passwordHash });
  const created = await Event.insertMany(seedEvents.map((event) => ({ ...event, owner: seedUser._id })));
  console.log(`${created.length} etkinlik eklendi.`);
} catch (error) {
  console.error(`Seed hatası: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
