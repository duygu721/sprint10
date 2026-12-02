import mongoose from 'mongoose';
import { formatDate, parseDate } from '../utils/date.js';

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  category: { type: String, required: true, enum: ['Seminer', 'Atölye', 'Söyleşi', 'Yarışma'] },
  capacity: { type: Number, min: 0, default: 0 },
  date: { type: Date, required: true, set: parseDate, get: formatDate },
  time: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true, minlength: 3 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true, toJSON: { getters: true }, toObject: { getters: true } });

export const Event = mongoose.model('Event', eventSchema);
