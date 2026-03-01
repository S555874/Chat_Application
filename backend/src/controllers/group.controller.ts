import { Response, NextFunction } from 'express';
import Group from '../models/Group';
import Conversation from '../models/Conversation';
import { AuthenticatedRequest, AppError } from '../types';

/**
 * POST /api/groups — create a group
 */
export const createGroup = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    const { name, description, members, profilePicture } = req.body;

    // Ensure creator is included in participants
    const allParticipants = [...new Set([req.user.id, ...members])];

    // Create group conversation first
    const conversation = await Conversation.create({
      type: 'group',
      participants: allParticipants,
    });

    // Create group with the creator as admin
    const group = await Group.create({
      name,
      description: description || '',
      profilePicture: profilePicture || '',
      conversation: conversation._id,
      createdBy: req.user.id,
      members: allParticipants.map((uid) => ({
        user: uid,
        role: uid === req.user!.id ? 'admin' : 'member',
        joinedAt: new Date(),
      })),
    });

    // Link conversation back to group
    conversation.groupId = group._id;
    await conversation.save();

    const populated = await group.populate([
      { path: 'members.user', select: 'username profilePicture status' },
      { path: 'createdBy', select: 'username profilePicture' },
    ]);

    res.status(201).json({ success: true, data: { group: populated } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/groups — list groups for current user
 */
export const getGroups = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const groups = await Group.find({ 'members.user': req.user.id })
      .populate('members.user', 'username profilePicture status')
      .populate('conversation')
      .sort({ updatedAt: -1 });

    res.status(200).json({ success: true, data: { groups } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/groups/:id
 */
export const getGroup = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('members.user', 'username profilePicture status lastSeen')
      .populate('createdBy', 'username profilePicture');

    if (!group) return next(new AppError('Group not found', 404));
    res.status(200).json({ success: true, data: { group } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/groups/:id — update group details (admin only)
 */
export const updateGroup = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found', 404));

    const member = group.members.find((m) => m.user.toString() === req.user!.id);
    if (!member || member.role !== 'admin')
      return next(new AppError('Only admins can update the group', 403));

    const { name, description, profilePicture } = req.body;
    if (name) group.name = name;
    if (description !== undefined) group.description = description;
    if (profilePicture !== undefined) group.profilePicture = profilePicture;

    await group.save();
    const populated = await group.populate('members.user', 'username profilePicture status');

    res.status(200).json({ success: true, data: { group: populated } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/groups/:id/members — add member
 */
export const addMember = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found', 404));

    const adminMember = group.members.find((m) => m.user.toString() === req.user!.id);
    if (!adminMember || !['admin', 'moderator'].includes(adminMember.role))
      return next(new AppError('Not authorized to add members', 403));

    const { userId, role } = req.body;

    const alreadyMember = group.members.some((m) => m.user.toString() === userId);
    if (alreadyMember) return next(new AppError('User is already a member', 400));

    group.members.push({ user: userId, role: role || 'member', joinedAt: new Date() });
    await group.save();

    // Add to conversation participants too
    await Conversation.findByIdAndUpdate(group.conversation, {
      $addToSet: { participants: userId },
    });

    const populated = await group.populate('members.user', 'username profilePicture status');
    res.status(200).json({ success: true, data: { group: populated } });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/groups/:id/members/:userId — remove member
 */
export const removeMember = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found', 404));

    const adminMember = group.members.find((m) => m.user.toString() === req.user!.id);
    if (!adminMember || adminMember.role !== 'admin')
      return next(new AppError('Only admins can remove members', 403));

    const userIdToRemove = req.params.userId;
    if (userIdToRemove === req.user.id)
      return next(new AppError('Admin cannot remove themselves; use leave instead', 400));

    group.members = group.members.filter((m) => m.user.toString() !== userIdToRemove);
    await group.save();

    await Conversation.findByIdAndUpdate(group.conversation, {
      $pull: { participants: userIdToRemove },
    });

    res.status(200).json({ success: true, message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/groups/:id/leave — current user leaves
 */
export const leaveGroup = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found', 404));

    group.members = group.members.filter((m) => m.user.toString() !== req.user!.id);

    // If admin leaves and there are others, promote next member
    if (group.members.length > 0) {
      const hasAdmin = group.members.some((m) => m.role === 'admin');
      if (!hasAdmin) group.members[0].role = 'admin';
    }

    await group.save();

    await Conversation.findByIdAndUpdate(group.conversation, {
      $pull: { participants: req.user.id },
    });

    // If no more members, delete group and conversation
    if (group.members.length === 0) {
      await Conversation.findByIdAndDelete(group.conversation);
      await Group.findByIdAndDelete(group._id);
    }

    res.status(200).json({ success: true, message: 'Left group successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/groups/:id — delete group (admin only)
 */
export const deleteGroup = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));

    const group = await Group.findById(req.params.id);
    if (!group) return next(new AppError('Group not found', 404));

    const adminMember = group.members.find((m) => m.user.toString() === req.user!.id);
    if (!adminMember || adminMember.role !== 'admin')
      return next(new AppError('Only admins can delete the group', 403));

    await Conversation.findByIdAndDelete(group.conversation);
    await Group.findByIdAndDelete(group._id);

    res.status(200).json({ success: true, message: 'Group deleted' });
  } catch (error) {
    next(error);
  }
};
