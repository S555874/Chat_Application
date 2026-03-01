import { Request, Response, NextFunction } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { AuthenticatedRequest, AppError } from '../types';

/**
 * POST /api/upload — upload a file to Cloudinary
 */
export const uploadFile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    if (!req.file) return next(new AppError('No file uploaded', 400));

    const file = req.file as Express.Multer.File & { path?: string };

    // Determine resource type from mimetype
    let resourceType: 'image' | 'video' | 'raw' = 'raw';
    if (file.mimetype.startsWith('image/')) resourceType = 'image';
    else if (file.mimetype.startsWith('video/')) resourceType = 'video';

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(file.path || file.buffer.toString('base64'), {
      resource_type: resourceType,
      folder: 'chatterbox',
      use_filename: true,
      unique_filename: true,
    });

    res.status(200).json({
      success: true,
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        fileName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/upload/:publicId — delete a file from Cloudinary
 */
export const deleteFile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { publicId } = req.params;
    if (!publicId) return next(new AppError('publicId is required', 400));

    await cloudinary.uploader.destroy(publicId);
    res.status(200).json({ success: true, message: 'File deleted' });
  } catch (error) {
    next(error);
  }
};
