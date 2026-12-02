import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user-model.js';

function badRequest(res, message) {
  return res.status(400).json({ error: { message } });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};
    if (!name || !email || !password) return badRequest(res, 'Name, email and password are required');
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return badRequest(res, 'Name, email and password must be strings');
    }
    if (password.length < 6) return badRequest(res, 'Password must be at least 6 characters');

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ error: { message: 'Email already registered' } });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: normalizedEmail, passwordHash });
    return res.status(201).json(user);
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ error: { message: 'Email already registered' } });
    if (error?.name === 'ValidationError') return badRequest(res, error.message);
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(401).json({ error: { message: 'Invalid email or password' } });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const validPassword = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!validPassword) return res.status(401).json({ error: { message: 'Invalid email or password' } });

    const options = {};
    if (process.env.JWT_EXPIRES_IN) options.expiresIn = process.env.JWT_EXPIRES_IN;
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, options);
    return res.json({ token, user });
  } catch (error) { return next(error); }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: { message: 'Unauthorized' } });
    return res.json(user);
  } catch (error) { return next(error); }
}
