import { Comment } from "../models/comments.model.js";
import { asyncyHandler } from "../utils/asyncHandler.js";
import { apierror } from "../utils/apierror.js";
import { apiResponse } from "../utils/apiResponse.js";

const getVideoComments = asyncyHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!videoId) {
        throw new apierror(400, "Video ID is required");
    }

    const skip = (Number(page) - 1) * Number(limit);

    const commentsList = await Comment.find({ video: videoId })
        .populate("owner", "username Fullname avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

    const totalComments = await Comment.countDocuments({ video: videoId });

    return res.status(200).json(
        new apiResponse(200, {
            comments: commentsList,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: totalComments,
                pages: Math.ceil(totalComments / Number(limit)) || 1
            }
        }, "Comments fetched successfully")
    );
});

const addComment = asyncyHandler(async (req, res) => {
    const { videoId } = req.params;
    const { content } = req.body;

    if (!videoId) {
        throw new apierror(400, "Video ID is required");
    }
    if (!content || content.trim() === "") {
        throw new apierror(400, "Comment content is required");
    }

    const commentDoc = await Comment.create({
        content: content,
        video: videoId,
        owner: req.user?._id
    });

    return res.status(201).json(
        new apiResponse(201, commentDoc, "Comment added successfully")
    );
});

const deleteComment = asyncyHandler(async (req, res) => {
    const { commentId } = req.params;

    if (!commentId) {
        throw new apierror(400, "Comment ID is required");
    }

    const commentDoc = await Comment.findById(commentId);

    if (!commentDoc) {
        throw new apierror(404, "Comment not found");
    }

    if (commentDoc.owner.toString() !== req.user?._id.toString()) {
        throw new apierror(403, "You can only delete your own comments");
    }

    await Comment.findByIdAndDelete(commentId);

    return res.status(200).json(
        new apiResponse(200, {}, "Comment deleted successfully")
    );
});

export { getVideoComments, addComment, deleteComment };
