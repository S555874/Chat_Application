import { body, param } from 'express-validator';

export const createGroupValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Group name must be 2-50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be at most 500 characters'),
  body('members')
    .isArray({ min: 1 })
    .withMessage('At least one member is required'),
  body('members.*').isMongoId().withMessage('Invalid member ID'),
];

export const updateGroupValidation = [
  param('id').isMongoId().withMessage('Invalid group ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Group name must be 2-50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be at most 500 characters'),
];

export const groupMemberValidation = [
  param('id').isMongoId().withMessage('Invalid group ID'),
  body('userId').isMongoId().withMessage('Invalid user ID'),
  body('role')
    .optional()
    .isIn(['admin', 'moderator', 'member'])
    .withMessage('Role must be admin, moderator, or member'),
];

export const groupIdValidation = [
  param('id').isMongoId().withMessage('Invalid group ID'),
];
