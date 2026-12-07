import mongoose, { Schema, Types } from 'mongoose';

export interface ILike {
  video?: Types.ObjectId;
  comment?: Types.ObjectId;
  likedBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const likeSchema = new Schema<ILike>(
  {
    video: {
      type: Schema.Types.ObjectId,
      ref: 'video',
    },
    comment: {
      type: Schema.Types.ObjectId,
      ref: 'Comment',
    },
    likedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Like = mongoose.model<ILike>('Like', likeSchema);
