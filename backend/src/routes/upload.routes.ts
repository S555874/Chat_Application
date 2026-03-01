import { Router } from 'express';
import * as uploadController from '../controllers/upload.controller';
import { protect } from '../middleware/auth';
import { upload } from '../config/multer';

const router = Router();

router.post('/', protect, upload.single('file'), uploadController.uploadFile);
router.delete('/:publicId', protect, uploadController.deleteFile);

export default router;
