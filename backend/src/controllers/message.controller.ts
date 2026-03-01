import { Response, NextFunction } from 'express';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import { AuthenticatedRequest, AppError } from '../types';

/**
 * POST /api/messages — send a message (REST fallback; primary path is Socket)
 */
export const sendMessage = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const { conversationId, content, messageType, replyTo, fileUrl, fileName, fileSize } = req.body;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user.id,
    });
    if (!conversation) return next(new AppError('Conversation not found', 404));

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user.id,
      content,
      messageType: messageType || 'text',
      replyTo,
      fileUrl,
      fileName,
      fileSize,
      readBy: [{ user: req.user.id, readAt: new Date() }],
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    const populated = await message.populate('sender', 'username profilePicture');

    res.status(201).json({ success: true, data: { message: populated } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/messages/:id — edit a message
 */
export const editMessage = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const message = await Message.findById(req.params.id);
    if (!message) return next(new AppError('Message not found', 404));
    if (message.sender.toString() !== req.user.id)
      return next(new AppError('You can only edit your own messages', 403));

    message.content = req.body.content;
    message.isEdited = true;
    await message.save();

    res.status(200).json({ success: true, data: { message } });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/messages/:id — soft delete
 */
export const deleteMessage = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const message = await Message.findById(req.params.id);
    if (!message) return next(new AppError('Message not found', 404));
    if (message.sender.toString() !== req.user.id)
      return next(new AppError('You can only delete your own messages', 403));

    message.isDeleted = true;
    message.content = 'This message was deleted';
    await message.save();

    res.status(200).json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/messages/:id/read — mark message as read
 */
export const markAsRead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const message = await Message.findById(req.params.id);
    if (!message) return next(new AppError('Message not found', 404));

    const alreadyRead = message.readBy.some((r) => r.user.toString() === req.user!.id);
    if (!alreadyRead) {
      message.readBy.push({
        user: req.user.id as unknown as import('mongoose').Types.ObjectId,
        readAt: new Date(),
      });
      message.status = 'read';
      await message.save();
    }

    res.status(200).json({ success: true, message: 'Message marked as read' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/messages/search?q=keyword&conversationId=xxx
 */
export const searchMessages = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const { q, conversationId } = req.query;
    if (!q || !conversationId)
      return next(new AppError('q and conversationId are required', 400));

    const messages = await Message.find({
      conversation: conversationId,
      content: { $regex: q as string, $options: 'i' },
      isDeleted: false,
    })
      .populate('sender', 'username profilePicture')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({ success: true, data: { messages } });
  } catch (error) {
    next(error);
  }
};
