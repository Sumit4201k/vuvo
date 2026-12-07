import { Request, Response, NextFunction } from 'express';
import Jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { apierror } from '../utils/apierror.js';
import { asyncyHandler } from '../utils/asyncHandler.js';
import { JwtAccessPayload } from '../types/index.js';

export const varifyJwt = asyncyHandler(async (req: Request, _: Response, next: NextFunction) => {
  try {
    const cookies = req.cookies as Record<string, string | undefined> | undefined;
    const Tocken = cookies?.AccesTocken || req.header('Authorization')?.replace('Bearer ', '');
    console.log('tocken is ', Tocken);

    if (!Tocken) {
      throw new apierror(401, 'error in auth');
    }

    const secret = process.env.ACESS_TOKEN_SECRET;
    if (!secret) {
      throw new apierror(500, 'ACESS_TOKEN_SECRET is not configured');
    }

    const DecodedTocken = Jwt.verify(Tocken, secret) as JwtAccessPayload;

    const user = await User.findById(DecodedTocken?._id).select('-pasword -refreshTocken');

    if (!user) {
      throw new apierror(401, 'invalid user ');
    }

    req.user = user;

    next();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'error in authorization';
    throw new apierror(401, message || 'error in authorization');
  }
});
