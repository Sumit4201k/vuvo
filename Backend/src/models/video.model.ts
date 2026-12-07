import mongoose, { Schema, Types } from 'mongoose';
import mongooseAggregate from 'mongoose-aggregate-paginate-v2';

export interface IVideo {
  videoFile: string;
  thumbnail: string;
  title: string;
  description: string;
  duration: number;
  views: number;
  isPublished: boolean;
  owner?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const Videoschema = new Schema<IVideo>(
  {
    videoFile: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

Videoschema.plugin(mongooseAggregate);

export const video = mongoose.model<IVideo>('video', Videoschema);
