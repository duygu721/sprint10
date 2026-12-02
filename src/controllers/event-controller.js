import mongoose from 'mongoose';
import { Event } from '../models/event-model.js';
import { todayStart } from '../utils/date.js';

const PROTECTED_FIELDS = ['_id', 'createdAt', 'updatedAt', '__v', 'owner'];

function notFound(res) {
  return res.status(404).json({ error: { message: 'Event not found' } });
}

function badRequest(res, message) {
  return res.status(400).json({ error: { message } });
}

function handleValidation(error, res, next) {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return badRequest(res, error.message);
  }
  return next(error);
}

export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: safeSearch, $options: 'i' };
    }
    res.json(await Event.find(filter).sort({ date: 1 }));
  } catch (error) { next(error); }
}

export async function getUpcomingEvents(req, res, next) {
  try {
    res.json(await Event.find({ date: { $gte: todayStart() } }).sort({ date: 1, time: 1 }));
  } catch (error) { next(error); }
}

export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (error) { next(error); }
}

export async function createEvent(req, res, next) {
  try {
    const event = await Event.create({ ...(req.body ?? {}), owner: req.user.id });
    res.status(201).json(event);
  } catch (error) { handleValidation(error, res, next); }
}

export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const body = req.body ?? {};
    if (Object.keys(body).length === 0) return badRequest(res, 'Body is empty');
    const protectedFields = Object.keys(body).filter((key) => PROTECTED_FIELDS.includes(key));
    if (protectedFields.length) return badRequest(res, `${protectedFields.join(', ')} cannot be changed`);
    const existing = await Event.findById(req.params.id);
    if (!existing) return notFound(res);
    if (!existing.owner.equals(req.user.id)) {
      return res.status(403).json({ error: { message: 'Forbidden' } });
    }
    const event = await Event.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after', runValidators: true });
    if (!event) return notFound(res);
    res.json(event);
  } catch (error) { handleValidation(error, res, next); }
}

export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    if (!event.owner.equals(req.user.id)) return res.status(403).json({ error: { message: 'Forbidden' } });
    await event.deleteOne();
    res.status(204).end();
  } catch (error) { next(error); }
}
