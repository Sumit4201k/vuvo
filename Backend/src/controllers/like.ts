import { Request, Response } from 'express';
import { Like } from '../models/like.model.js';
import { asyncyHandler } from '../utils/asyncHandler.js';
import { apierror } from '../utils/apierror.js';
import { apiResponse } from '../utils/apiResponse.js';

const toggleVideoLike = asyncyHandler(async (req: Request, res: Response) => {
  const rawVideoId = req.params.videoId;
  const videoId = Array.isArray(rawVideoId) ? rawVideoId[0] : rawVideoId;

  if (!videoId) {
    throw new apierror(400, 'Video ID is required');
  }

  const likedAlready = await Like.findOne({
    video: videoId,
    likedBy: req.user?._id,
  });

  if (likedAlready) {
    await Like.findByIdAndDelete(likedAlready._id);
    return res
      .status(200)
      .json(new apiResponse(200, { isLiked: false }, 'Video unliked successfully'));
  }

  await Like.create({
    video: videoId,
    likedBy: req.user?._id,
  });

  return res.status(200).json(new apiResponse(200, { isLiked: true }, 'Video liked successfully'));
});

const getVideoLikes = asyncyHandler(async (req: Request, res: Response) => {
  const rawVideoId = req.params.videoId;
  const videoId = Array.isArray(rawVideoId) ? rawVideoId[0] : rawVideoId;

  if (!videoId) {
    throw new apierror(400, 'Video ID is required');
  }

  const totalLikes = await Like.countDocuments({ video: videoId });

  let isLiked = false;
  if (req.user?._id) {
    const liked = await Like.findOne({
      video: videoId,
      likedBy: req.user._id,
    });
    isLiked = Boolean(liked);
  }

  return res
    .status(200)
    .json(new apiResponse(200, { totalLikes, isLiked }, 'Likes fetched successfully'));
});

export { toggleVideoLike, getVideoLikes };
