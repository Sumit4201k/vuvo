import mongoose, { Schema, Types } from 'mongoose';

export interface ISubscription {
  subscriber?: Types.ObjectId;
  channel?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    subscriber: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    channel: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

export const subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);
