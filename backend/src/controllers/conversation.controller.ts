import { Response, NextFunction } from 'express';
import Conversation from '../models/Conversation';
import Message from '../models/Message';
import User from '../models/User';
import { AuthenticatedRequest, AppError } from '../types';

/**
 * GET /api/conversations — list all conversations for current user
 */
export const getConversations = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const conversations = await Conversation.find({
      participants: req.user.id,
    })
      .populate('participants', 'username profilePicture status lastSeen')
      .populate('lastMessage')
      .populate('groupId', 'name profilePicture description')
      .sort({ updatedAt: -1 });

    // Attach unread count for current user
    const result = conversations.map((conv) => {
      const obj = conv.toObject();
      return {
        ...obj,
        unreadCount: conv.unreadCount.get(req.user!.id) || 0,
      };
    });

    res.status(200).json({ success: true, data: { conversations: result } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/conversations — create or get private conversation
 */
export const createConversation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    const { participantId } = req.body;

    if (!participantId) return next(new AppError('participantId is required', 400));
    if (participantId === req.user.id)
      return next(new AppError('Cannot start conversation with yourself', 400));

    const otherUser = await User.findById(participantId);
    if (!otherUser) return next(new AppError('User not found', 404));

    // Check if private conversation already exists
    let conversation = await Conversation.findOne({
      type: 'private',
      participants: { $all: [req.user.id, participantId], $size: 2 },
    })
      .populate('participants', 'username profilePicture status lastSeen')
      .populate('lastMessage');

    if (!conversation) {
      conversation = await Conversation.create({
        type: 'private',
        participants: [req.user.id, participantId],
      });
      conversation = await conversation.populate(
        'participants',
        'username profilePicture status lastSeen'
      );
    }

    res.status(200).json({ success: true, data: { conversation } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/conversations/:id/messages — paginated messages
 */
export const getMessages = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const { id } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 30;

    // Ensure user is a participant
    const conversation = await Conversation.findOne({
      _id: id,
      participants: req.user.id,
    });
    if (!conversation) return next(new AppError('Conversation not found', 404));

    const total = await Message.countDocuments({ conversation: id });
    const messages = await Message.find({ conversation: id })
      .populate('sender', 'username profilePicture')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: { messages: messages.reverse() },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};
