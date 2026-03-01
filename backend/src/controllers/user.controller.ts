import { Response, NextFunction } from 'express';
import User from '../models/User';
import { AuthenticatedRequest, AppError } from '../types';
import { getOnlineUsers } from '../socket/socketHandler';

/**
 * GET /api/users/search?q=keyword
 */
export const searchUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length < 1) {
      return res.status(200).json({ success: true, data: { users: [] } });
    }

    const users = await User.find({
      _id: { $ne: req.user.id },
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
    })
      .select('username email profilePicture status lastSeen bio')
      .limit(20);

    res.status(200).json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/online
 */
export const getOnlineUsersList = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    const onlineUserIds = Array.from(getOnlineUsers().keys());
    const users = await User.find({ _id: { $in: onlineUserIds } }).select(
      'username profilePicture status'
    );
    res.status(200).json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id
 */
export const getUserProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await User.findById(req.params.id).select(
      'username email profilePicture bio status lastSeen createdAt'
    );
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/profile — update current user's profile
 */
export const updateUserProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const allowedFields = ['username', 'bio', 'profilePicture'];
    const updates: Record<string, any> = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select('username email profilePicture bio status lastSeen createdAt');

    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};
