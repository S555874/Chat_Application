import mongoose, { Schema, Document } from 'mongoose';

export type GroupRole = 'admin' | 'moderator' | 'member';

export interface IGroupMember {
  user: mongoose.Types.ObjectId;
  role: GroupRole;
  joinedAt: Date;
}

export interface IGroupDocument extends Document {
  name: string;
  description: string;
  profilePicture: string;
  conversation: mongoose.Types.ObjectId;
  members: IGroupMember[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const groupSchema = new Schema<IGroupDocument>(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      minlength: [2, 'Group name must be at least 2 characters'],
      maxlength: [50, 'Group name must be at most 50 characters'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description must be at most 500 characters'],
    },
    profilePicture: {
      type: String,
      default: '',
    },
    conversation: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    members: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        role: {
          type: String,
          enum: ['admin', 'moderator', 'member'],
          default: 'member',
        },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

groupSchema.index({ 'members.user': 1 });

const Group = mongoose.model<IGroupDocument>('Group', groupSchema);
export default Group;
