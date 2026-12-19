import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError, asyncHandler } from '../utils/helpers.js';
import { registerSchema, loginSchema, preferencesSchema } from '../validators/schemas.js';

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  alertStates: u.alertStates,
  alertCategories: u.alertCategories,
  alertConsent: u.alertConsent,
});

export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);
  if (await User.findOne({ email: data.email })) throw new HttpError(409, 'An account with this email already exists');
  // Public sign-up always creates a normal candidate account, never an admin.
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash: await bcrypt.hash(data.password, 12),
    role: 'user',
  });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await User.findOne({ email: data.email }).select('+passwordHash');
  const ok = user && user.isActive && (await bcrypt.compare(data.password, user.passwordHash));
  if (!ok) throw new HttpError(401, 'Invalid email or password');
  res.json({ token: signToken(user), user: publicUser(user) });
});

export const logout = (_req, res) => res.json({ message: 'Logged out' });

export const me = (req, res) => res.json({ user: publicUser(req.user) });

export const updatePreferences = asyncHandler(async (req, res) => {
  const data = preferencesSchema.parse(req.body);
  Object.assign(req.user, data);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});
