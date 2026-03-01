import jwt from 'jsonwebtoken';
import User, { IUserDocument } from '../models/User';
import { AppError, IUserPayload } from '../types';

/**
 * Generate JWT access token (short-lived).
 */
export const generateAccessToken = (user: IUserPayload): string => {
  return jwt.sign(
    { id: user.id, email: user.email, username: user.username },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: (process.env.JWT_EXPIRE || '15m') as any }
  );
};

/**
 * Generate JWT refresh token (long-lived).
 */
export const generateRefreshToken = (user: IUserPayload): string => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret',
    { expiresIn: (process.env.JWT_REFRESH_EXPIRE || '7d') as any }
  );
};

/**
 * Register a new user.
 */
export const registerUser = async (data: {
  username: string;
  email: string;
  password: string;
}): Promise<{ user: IUserDocument; token: string; refreshToken: string }> => {
  const { username, email, password } = data;

  // Check existing user
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    if (existingUser.email === email) throw new AppError('Email already registered', 400);
    throw new AppError('Username already taken', 400);
  }

  const user = await User.create({ username, email, password });

  const payload: IUserPayload = {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
  };

  const token = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Store refresh token in DB
  user.refreshToken = refreshToken;
  await user.save();

  return { user, token, refreshToken };
};

/**
 * Login a user.
 */
export const loginUser = async (data: {
  email: string;
  password: string;
}): Promise<{ user: IUserDocument; token: string; refreshToken: string }> => {
  const { email, password } = data;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new AppError('Invalid email or password', 401);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError('Invalid email or password', 401);

  const payload: IUserPayload = {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
  };

  const token = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Update user status and store refresh token
  user.status = 'online';
  user.refreshToken = refreshToken;
  await user.save();

  return { user, token, refreshToken };
};

/**
 * Refresh access token using a valid refresh token.
 */
export const refreshAccessToken = async (
  oldRefreshToken: string
): Promise<{ token: string; refreshToken: string }> => {
  const decoded = jwt.verify(
    oldRefreshToken,
    process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret'
  ) as { id: string };

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user) throw new AppError('User not found', 401);
  if (user.refreshToken !== oldRefreshToken) throw new AppError('Invalid refresh token', 401);

  const payload: IUserPayload = {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
  };

  const token = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  user.refreshToken = refreshToken;
  await user.save();

  return { token, refreshToken };
};

/**
 * Logout — clear refresh token and set status to offline.
 */
export const logoutUser = async (userId: string): Promise<void> => {
  await User.findByIdAndUpdate(userId, {
    refreshToken: '',
    status: 'offline',
    lastSeen: new Date(),
  });
};
