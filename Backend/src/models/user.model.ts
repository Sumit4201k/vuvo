import mongoose, { Schema, Model } from 'mongoose';
import jwt, { SignOptions } from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { IUser, IUserMethods } from '../types/index.js';

export type UserModelType = Model<IUser, object, IUserMethods>;

const userschema = new Schema<IUser, UserModelType, IUserMethods>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    Email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    Fullname: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    avatar: {
      type: String, // url
      required: true,
    },
    coverimage: {
      type: String, // url
    },
    watchHistory: [
      {
        type: Schema.Types.ObjectId,
        ref: 'video',
      },
    ],
    password: {
      type: String,
      required: true,
    },
    refreshTocken: {
      type: String,
    },
  },
  { timestamps: true }
);

userschema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userschema.methods.isPasswordcorrect = async function (password: string): Promise<boolean> {
  return await bcrypt.compare(password, this.password);
};

userschema.methods.generateAccesstoken = function (): string {
  const secret = process.env.ACESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error('ACESS_TOKEN_SECRET is not configured');
  }
  const expiresIn = (process.env.ACESS_TOKEN_EXPIRY || '1d') as SignOptions['expiresIn'];
  return jwt.sign(
    {
      _id: this._id.toString(),
      Email: this.Email,
      usernmae: this.username,
      Fullname: this.Fullname,
    },
    secret,
    { expiresIn }
  );
};

userschema.methods.generateRefreshtoken = function (): string {
  const secret = process.env.REFRESH_TOKEN;
  if (!secret) {
    throw new Error('REFRESH_TOKEN is not configured');
  }
  const expiresIn = (process.env.REFRESH_TOKEN_EXPIRY || '10d') as SignOptions['expiresIn'];
  return jwt.sign(
    {
      _id: this._id.toString(),
    },
    secret,
    { expiresIn }
  );
};

export const User = mongoose.model<IUser, UserModelType>('User', userschema);
