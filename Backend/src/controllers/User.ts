import { CookieOptions, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import mongoose, { Types } from 'mongoose';
import { asyncyHandler } from '../utils/asyncHandler.js';
import { apierror } from '../utils/apierror.js';
import { User } from '../models/user.model.js';
import { uploadToS3, deleteFromS3 } from '../utils/s3.js';
import { apiResponse } from '../utils/apiResponse.js';
import { JwtRefreshPayload, MulterFilesMap } from '../types/index.js';

interface TokenPair {
  RefreshTocken: string;
  AccesTocken: string;
}

const getCookieOptions = (): CookieOptions => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
  };
};

const generateAccestockenandRefreshtocken = async (userId: Types.ObjectId): Promise<TokenPair> => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new apierror(404, 'User not found while generating tokens');
    }

    const RefreshTocken = user.generateRefreshtoken();
    const AccesTocken = user.generateAccesstoken();

    user.refreshTocken = RefreshTocken;
    await user.save({ validateBeforeSave: false });

    return { RefreshTocken, AccesTocken };
  } catch (error: unknown) {
    if (error instanceof apierror) throw error;
    throw new apierror(400, 'something wrong in ACCTKN and REFTKN fetching');
  }
};

const registerUser = asyncyHandler(async (req: Request, res: Response) => {
  const { Fullname, Email, username, password } = (req.body || {}) as {
    Fullname?: string;
    Email?: string;
    username?: string;
    password?: string;
  };

  console.log('email', Email);
  console.log('req BODY:  ', req.body);

  if (!Fullname?.trim() || !Email?.trim() || !username?.trim() || !password?.trim()) {
    throw new apierror(400, 'all fields are neccecary');
  }

  const Existeduser = await User.findOne({
    $or: [{ username }, { Email }],
  });

  if (Existeduser) {
    throw new apierror(400, 'username and email already exist');
  }

  const files = req.files as MulterFilesMap | undefined;
  const avatarLocal = files?.avatar?.[0]?.path;
  let coverimageLocal: string | undefined;

  if (files?.coverimage && Array.isArray(files.coverimage) && files.coverimage.length > 0) {
    coverimageLocal = files.coverimage[0].path;
  }

  console.log('req FILES:  ', req.files);

  if (!avatarLocal) {
    throw new apierror(400, 'avatar is required');
  }

  const avatar = await uploadToS3(avatarLocal, 'avatars');
  const Coverimage = await uploadToS3(coverimageLocal, 'cover-images');

  if (!avatar) {
    throw new apierror(400, 'avatar is required');
  }

  const user = await User.create({
    Fullname,
    avatar: avatar.url,
    coverimage: Coverimage?.url || '',
    Email,
    password,
    username: username.toLowerCase(),
  });

  const Createduser = await User.findById(user._id).select('-password -refreshTocken');
  if (!Createduser) {
    throw new apierror(500, 'server error while registring the user');
  }

  res.status(200).json(new apiResponse(200, Createduser, 'user created'));
});

const loginUser = asyncyHandler(async (req: Request, res: Response) => {
  const { Email, username, password } = (req.body || {}) as {
    Email?: string;
    username?: string;
    password?: string;
  };

  if (!username && !Email) {
    throw new apierror(400, 'username or password reqired ');
  }

  if (!password) {
    throw new apierror(400, 'password is required');
  }

  const user = await User.findOne({
    $or: [{ username }, { Email }],
  });

  if (!user) {
    throw new apierror(400, 'User not found');
  }

  const Userpassword = await user.isPasswordcorrect(password);

  if (!Userpassword) {
    throw new apierror(400, 'incorrect password');
  }

  const { RefreshTocken, AccesTocken } = await generateAccestockenandRefreshtocken(user._id);

  const logeddinUser = await User.findById(user._id).select('-password -refreshTocken');

  const option = getCookieOptions();

  return res
    .status(200)
    .cookie('AccesTocken', AccesTocken, option)
    .cookie('RefreshTocken', RefreshTocken, option)
    .json(
      new apiResponse(
        200,
        {
          user: logeddinUser,
          RefreshTocken,
          AccesTocken,
        },
        'User logged in sucessfully'
      )
    );
});

const Userlogout = asyncyHandler(async (req: Request, res: Response) => {
  if (!req.user?._id) {
    throw new apierror(401, 'Unauthorized');
  }

  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshTocken: 1,
      },
    },
    {
      new: true,
    }
  );

  const option = getCookieOptions();

  return res
    .status(200)
    .clearCookie('AccesTocken', option)
    .clearCookie('RefreshTocken', option)
    .json(new apiResponse(200, {}, 'user LOGGED OUT '));
});

const newAccestoken = asyncyHandler(async (req: Request, res: Response) => {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  const body = (req.body || {}) as { RefreshTocken?: string };
  const IncomingRefToken = cookies?.RefreshTocken || body.RefreshTocken;

  try {
    if (!IncomingRefToken) {
      throw new apierror(400, 'problem in incoming ref tocken');
    }

    const refreshSecret = process.env.REFRESH_TOKEN;
    if (!refreshSecret) {
      throw new apierror(500, 'REFRESH_TOKEN is not configured');
    }

    const DecodedToken = jwt.verify(IncomingRefToken, refreshSecret) as JwtRefreshPayload;

    const user = await User.findById(DecodedToken?._id);

    if (!user) {
      throw new apierror(400, 'problem in user ref tocken');
    }

    if (IncomingRefToken !== user.refreshTocken) {
      throw new apierror(400, 'Incomingref and userref is not matched');
    }

    const { RefreshTocken: newRefreshTocken, AccesTocken } = await generateAccestockenandRefreshtocken(
      user._id
    );

    const option = getCookieOptions();

    return res
      .status(200)
      .cookie('RefreshTocken', newRefreshTocken, option)
      .cookie('AccesTocken', AccesTocken, option)
      .json(new apiResponse(200, { AccesTocken, newRefreshTocken }, 'Acess token refreshed'));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'newACESStoken error';
    throw new apierror(401, message, ['newACESStoken error']);
  }
});

const changeCurrentPassword = asyncyHandler(async (req: Request, res: Response) => {
  const { oldPasword, newPassword } = (req.body || {}) as {
    oldPasword?: string;
    newPassword?: string;
  };

  if (!oldPasword || !newPassword) {
    throw new apierror(400, 'Old and new password are required');
  }

  const user = await User.findById(req.user?._id);
  if (!user) {
    throw new apierror(404, 'User not found');
  }

  const isOldPasswordcorect = await user.isPasswordcorrect(oldPasword);

  if (!isOldPasswordcorect) {
    throw new apierror(400, 'OLD PASSWORD IS NOT CORRECT');
  }

  user.password = newPassword;
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new apiResponse(200, {}, 'PASSWORD RESET SUCCESSFULLY'));
});

const getCurrentUser = asyncyHandler(async (req: Request, res: Response) => {
  return res.status(200).json(new apiResponse(200, req.user, 'CURRENT USER FETCHED SUCESSFULLY'));
});

const updateAccountdetails = asyncyHandler(async (req: Request, res: Response) => {
  const { Fullname, Email } = (req.body || {}) as { Fullname?: string; Email?: string };

  if (!Fullname || !Email) {
    throw new apierror(400, ' EMAIL and FULLNAMES are rqired');
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        Fullname,
        Email,
      },
    },
    { new: true }
  ).select('-password ');

  return res
    .status(200)
    .json(new apiResponse(200, user, 'ACCOUNT DETAILS UPDATED SUCESSFULLY'));
});

const avatarUpdate = asyncyHandler(async (req: Request, res: Response) => {
  const avatarlocalPath = req.file?.path;

  if (!avatarlocalPath) {
    throw new apierror(400, 'AVATAR file is missig');
  }

  const existingUser = await User.findById(req.user?._id);
  if (existingUser?.avatar) {
    await deleteFromS3(existingUser.avatar);
  }

  const avatar = await uploadToS3(avatarlocalPath, 'avatars');

  if (!avatar?.url) {
    throw new apierror(400, 'ERROR WHILE UPLOADING');
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        avatar: avatar.url,
      },
    },
    {
      new: true,
    }
  ).select('-password');

  return res.status(200).json(new apiResponse(200, user, 'VATAR UPDATED SUCESS FULLY'));
});

const coverimageUpdate = asyncyHandler(async (req: Request, res: Response) => {
  const coverimagelocalPath = req.file?.path;

  if (!coverimagelocalPath) {
    throw new apierror(400, ' coverimage file is missig');
  }

  const existingUser = await User.findById(req.user?._id);

  if (existingUser?.coverimage) {
    await deleteFromS3(existingUser.coverimage);
  }

  const coverimage = await uploadToS3(coverimagelocalPath, 'cover-images');

  if (!coverimage?.url) {
    throw new apierror(400, 'ERROR WHILE UPLOADING');
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        coverimage: coverimage.url,
      },
    },
    {
      new: true,
    }
  ).select('-password');

  return res.status(200).json(new apiResponse(200, user, 'COVERIMAGE UPDATED SUCESS FULLY'));
});

const getUserChannelProfile = asyncyHandler(async (req: Request, res: Response) => {
  const rawUsername = req.params.username;
  const username = Array.isArray(rawUsername) ? rawUsername[0] : rawUsername;

  if (!username?.trim()) {
    throw new apierror(400, 'USERNAME is not in params');
  }

  const channel = await User.aggregate([
    {
      $match: {
        username: username.toLowerCase(),
      },
    },
    {
      $lookup: {
        from: 'subscriptions',
        localField: '_id',
        foreignField: 'channel',
        as: 'subscribers',
      },
    },
    {
      $lookup: {
        from: 'subscriptions',
        localField: '_id',
        foreignField: 'subscriber',
        as: 'subscribedTo',
      },
    },
    {
      $addFields: {
        subscribersCount: {
          $size: '$subscribers',
        },
        subscribedToCount: {
          $size: '$subscribedTo',
        },
        isSubscribed: {
          $cond: {
            if: { $in: [req.user?._id, '$subscribers.subscribers'] },
            then: true,
            else: false,
          },
        },
      },
    },
    {
      $project: {
        Fullname: 1,
        username: 1,
        subscribersCount: 1,
        subscribedToCount: 1,
        isSubscribed: 1,
        avatar: 1,
        coverimage: 1,
        Email: 1,
      },
    },
  ]);

  if (!channel?.length) {
    throw new apierror(400, 'channle does not exist');
  }

  console.log('THE DATA OF CHANNLE:  ', channel);

  return res.status(200).json(new apiResponse(200, channel[0], 'User channle found'));
});

const watchHistoryofuser = asyncyHandler(async (req: Request, res: Response) => {
  if (!req.user?._id) {
    throw new apierror(401, 'Unauthorized');
  }

  const user = await User.aggregate<{ watchHistory?: unknown[] }>([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.user._id),
      },
    },
    {
      $lookup: {
        from: 'videos',
        localField: 'watchHistory',
        foreignField: '_id',
        as: 'watchHistory',
        pipeline: [
          {
            $lookup: {
              from: 'users',
              localField: 'owner',
              foreignField: '_id',
              as: 'owner',
              pipeline: [
                {
                  $project: {
                    Fullname: 1,
                    username: 1,
                    avatar: 1,
                  },
                },
              ],
            },
          },
          {
            $addFields: {
              owner: {
                $first: '$owner',
              },
            },
          },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(new apiResponse(200, user[0]?.watchHistory || [], 'watchhistory fetched sucess fully'));
});

export {
  registerUser,
  loginUser,
  Userlogout,
  newAccestoken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountdetails,
  avatarUpdate,
  coverimageUpdate,
  getUserChannelProfile,
  watchHistoryofuser,
};
