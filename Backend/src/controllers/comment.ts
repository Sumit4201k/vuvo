import { Request, Response } from 'express';
import { Comment } from '../models/comments.model.js';
import { asyncyHandler } from '../utils/asyncHandler.js';
import { apierror } from '../utils/apierror.js';
import { apiResponse } from '../utils/apiResponse.js';

const getVideoComments = asyncyHandler(async (req: Request, res: Response) => {
  const rawVideoId = req.params.videoId;
  const videoId = Array.isArray(rawVideoId) ? rawVideoId[0] : rawVideoId;
  const { page = '1', limit = '10' } = req.query as Record<string, string | undefined>;

  if (!videoId) {
    throw new apierror(400, 'Video ID is required');
  }

  const pageNum = Number(page) || 1;
  const limitNum = Number(limit) || 10;
  const skip = (pageNum - 1) * limitNum;

  const commentsList = await Comment.find({ video: videoId })
    .populate('owner', 'username Fullname avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const totalComments = await Comment.countDocuments({ video: videoId });

  return res.status(200).json(
    new apiResponse(
      200,
      {
        comments: commentsList,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: totalComments,
          pages: Math.ceil(totalComments / limitNum) || 1,
        },
      },
      'Comments fetched successfully'
    )
  );
});

const addComment = asyncyHandler(async (req: Request, res: Response) => {
  const rawVideoId = req.params.videoId;
  const videoId = Array.isArray(rawVideoId) ? rawVideoId[0] : rawVideoId;
  const { content } = (req.body || {}) as { content?: string };

  if (!videoId) {
    throw new apierror(400, 'Video ID is required');
  }
  if (!content || content.trim() === '') {
    throw new apierror(400, 'Comment content is required');
  }

  const commentDoc = await Comment.create({
    content,
    video: videoId,
    owner: req.user?._id,
  });

  return res.status(201).json(new apiResponse(201, commentDoc, 'Comment added successfully'));
});

const deleteComment = asyncyHandler(async (req: Request, res: Response) => {
  const rawCommentId = req.params.commentId;
  const commentId = Array.isArray(rawCommentId) ? rawCommentId[0] : rawCommentId;

  if (!commentId) {
    throw new apierror(400, 'Comment ID is required');
  }

  const commentDoc = await Comment.findById(commentId);

  if (!commentDoc) {
    throw new apierror(404, 'Comment not found');
  }

  if (commentDoc.owner?.toString() !== req.user?._id.toString()) {
    throw new apierror(403, 'You can only delete your own comments');
  }

  await Comment.findByIdAndDelete(commentId);

  return res.status(200).json(new apiResponse(200, {}, 'Comment deleted successfully'));
});

export { getVideoComments, addComment, deleteComment };
