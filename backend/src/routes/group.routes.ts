import { Router } from 'express';
import * as groupController from '../controllers/group.controller';
import { protect } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createGroupValidation,
  updateGroupValidation,
  groupMemberValidation,
  groupIdValidation,
} from '../validators/group.validator';

const router = Router();

router.post('/', protect, validate(createGroupValidation), groupController.createGroup);
router.get('/', protect, groupController.getGroups);
router.get('/:id', protect, validate(groupIdValidation), groupController.getGroup);
router.put('/:id', protect, validate(updateGroupValidation), groupController.updateGroup);
router.delete('/:id', protect, validate(groupIdValidation), groupController.deleteGroup);
router.post('/:id/members', protect, validate(groupMemberValidation), groupController.addMember);
router.delete('/:id/members/:userId', protect, groupController.removeMember);
router.post('/:id/leave', protect, validate(groupIdValidation), groupController.leaveGroup);

export default router;
