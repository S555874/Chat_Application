import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/search', protect, userController.searchUsers);
router.get('/online', protect, userController.getOnlineUsersList);
router.put('/profile', protect, userController.updateUserProfile);
router.get('/:id', protect, userController.getUserProfile);

export default router;
