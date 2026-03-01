import { body, param, query } from 'express-validator';

export const sendMessageValidation = [
  body('conversationId').isMongoId().withMessage('Invalid conversation ID'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Message must be 1-5000 characters'),
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'video', 'audio', 'file'])
    .withMessage('Invalid message type'),
  body('replyTo').optional().isMongoId().withMessage('Invalid reply message ID'),
];

export const editMessageValidation = [
  param('id').isMongoId().withMessage('Invalid message ID'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 5000 })
    .withMessage('Message must be 1-5000 characters'),
];

export const messageIdValidation = [
  param('id').isMongoId().withMessage('Invalid message ID'),
];

export const conversationMessagesValidation = [
  param('id').isMongoId().withMessage('Invalid conversation ID'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];
