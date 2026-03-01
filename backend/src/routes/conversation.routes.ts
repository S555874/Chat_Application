import { Router } from 'express';
import * as conversationController from '../controllers/conversation.controller';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { conversationMessagesValidation } from '../validators/message.validator';

const router = Router();

router.get('/', protect, conversationController.getConversations);
router.post('/', protect, conversationController.createConversation);
router.get(
  '/:id/messages',
  protect,
  validate(conversationMessagesValidation),
  conversationController.getMessages
);

export default router;
