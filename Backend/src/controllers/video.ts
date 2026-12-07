import { Request, Response } from 'express';
import { uploadToS3 } from '../utils/s3.js';
import { asyncyHandler } from '../utils/asyncHandler.js';
import { apierror } from '../utils/apierror.js';
import { apiResponse } from '../utils/apiResponse.js';
import { video } from '../models/video.model.js';
import { MulterFilesMap } from '../types/index.js';

const publishVideo = asyncyHandler(async (req: Request, res: Response) => {
  const { title, description, duration } = (req.body || {}) as {
    title?: string;
    description?: string;
    duration?: string | number;
  };

  if (!title || !description) {
    throw new apierror(400, 'Title and description are required');
  }

  const owner = req.user?._id;
  const files = req.files as MulterFilesMap | undefined;

  const videoLocalPath = files?.video?.[0]?.path;
  const thumbnailLocalPath = files?.thumbnail?.[0]?.path;

  if (!videoLocalPath) {
    throw new apierror(400, 'Video file is required');
  }
  if (!thumbnailLocalPath) {
    throw new apierror(400, 'Thumbnail file is required');
  }

  const videoUpload = await uploadToS3(videoLocalPath, 'videos');
  const thumbnailUpload = await uploadToS3(thumbnailLocalPath, 'thumbnails');

  if (!videoUpload || !thumbnailUpload) {
    throw new apierror(500, 'Video or thumbnail upload failed');
  }

  const videos = await video.create({
    videoFile: videoUpload.url,
    thumbnail: thumbnailUpload.url,
    duration: Number(duration) || 0,
    title,
    description,
    owner,
  });

  return res.status(201).json(new apiResponse(201, videos, 'Video published successfully'));
});

const getAllVideos = asyncyHandler(async (req: Request, res: Response) => {
  const {
    page = '1',
    limit = '10',
    query,
    sortBy = 'createdAt',
    sortType = 'desc',
  } = req.query as Record<string, string | undefined>;

  const pageNum = Number(page) || 1;
  const limitNum = Number(limit) || 10;

  const filter: Record<string, unknown> = { isPublished: true };
  if (query) {
    filter.$or = [
      { title: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
    ];
  }

  const sortOptions: Record<string, 1 | -1> = {};
  sortOptions[sortBy] = sortType === 'asc' ? 1 : -1;

  const skip = (pageNum - 1) * limitNum;

  const videosList = await video
    .find(filter)
    .populate('owner', 'username Fullname avatar')
    .sort(sortOptions)
    .skip(skip)
    .limit(limitNum);

  const totalVideos = await video.countDocuments(filter);

  return res.status(200).json(
    new apiResponse(
      200,
      {
        videos: videosList,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: totalVideos,
          pages: Math.ceil(totalVideos / limitNum) || 1,
        },
      },
      'Videos fetched successfully'
    )
  );
});

const getVideoById = asyncyHandler(async (req: Request, res: Response) => {
  const rawVideoId = req.params.videoId;
  const videoId = Array.isArray(rawVideoId) ? rawVideoId[0] : rawVideoId;

  if (!videoId) {
    throw new apierror(400, 'Video ID is required');
  }

  const videoDoc = await video
    .findByIdAndUpdate(videoId, { $inc: { views: 1 } }, { new: true })
    .populate('owner', 'username Fullname avatar');

  if (!videoDoc) {
    throw new apierror(404, 'Video not found');
  }

  return res.status(200).json(new apiResponse(200, videoDoc, 'Video details fetched successfully'));
});

export { publishVideo, getAllVideos, getVideoById };
