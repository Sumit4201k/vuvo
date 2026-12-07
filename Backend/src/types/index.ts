import { Document, Types } from 'mongoose';

export interface IUser {
  username: string;
  Email: string;
  Fullname: string;
  avatar: string;
  coverimage?: string;
  watchHistory: Types.ObjectId[];
  password: string;
  refreshTocken?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserMethods {
  isPasswordcorrect(password: string): Promise<boolean>;
  generateAccesstoken(): string;
  generateRefreshtoken(): string;
}

export type IUserDocument = Document<unknown, object, IUser> &
  IUser &
  IUserMethods & {
    _id: Types.ObjectId;
  };

export interface MulterFilesMap {
  [fieldname: string]: Express.Multer.File[];
}

export interface JwtAccessPayload {
  _id: string;
  Email?: string;
  usernmae?: string;
  Fullname?: string;
}

export interface JwtRefreshPayload {
  _id: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: IUserDocument;
    }
  }
}
