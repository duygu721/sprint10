import { Router } from 'express';
import { createEvent, deleteEvent, getEventById, getEvents, getUpcomingEvents, updateEvent } from '../controllers/event-controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.get('/', getEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/:id', getEventById);
router.post('/', authenticate, createEvent);
router.patch('/:id', authenticate, updateEvent);
router.delete('/:id', authenticate, deleteEvent);
export default router;
