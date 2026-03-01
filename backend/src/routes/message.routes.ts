import { Router } from 'express';
import * as messageController from '../controllers/message.controller';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  sendMessageValidation,
  editMessageValidation,
  messageIdValidation,
} from '../validators/message.validator';

const router = Router();

router.post('/', protect, validate(sendMessageValidation), messageController.sendMessage);
router.put('/:id', protect, validate(editMessageValidation), messageController.editMessage);
router.delete('/:id', protect, validate(messageIdValidation), messageController.deleteMessage);
router.put('/:id/read', protect, validate(messageIdValidation), messageController.markAsRead);
router.get('/search', protect, messageController.searchMessages);

export default router;
