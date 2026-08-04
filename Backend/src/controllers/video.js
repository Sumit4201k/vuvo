import { uploadToS3 } from "../utils/s3.js";
import { asyncyHandler } from "../utils/asyncHandler.js";
import { apierror } from "../utils/apierror.js";
import { apiResponse } from "../utils/apiResponse.js";
import { video } from "../models/video.model.js";

const publishVideo = asyncyHandler(async (req, res) => {
    const { title, description, duration } = req.body;

    if (!title || !description) {
        throw new apierror(400, "Title and description are required");
    }

    const owner = req.user?._id;

    const videoLocalPath = req.files?.video?.[0]?.path;
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

    if (!videoLocalPath) {
        throw new apierror(400, "Video file is required");
    }
    if (!thumbnailLocalPath) {
        throw new apierror(400, "Thumbnail file is required");
    }

    const videoUpload = await uploadToS3(videoLocalPath, "videos");
    const thumbnailUpload = await uploadToS3(thumbnailLocalPath, "thumbnails");

    if (!videoUpload || !thumbnailUpload) {
        throw new apierror(500, "Video or thumbnail upload failed");
    }

    const videos = await video.create({
        videoFile: videoUpload.url,
        thumbnail: thumbnailUpload.url,
        duration: Number(duration) || 0,
        title: title,
        description: description,
        owner: owner
    });

    return res.status(201).json(
        new apiResponse(
            201,
            videos,
            "Video published successfully"
        )
    );
});

const getAllVideos = asyncyHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy = "createdAt", sortType = "desc" } = req.query;

    const filter = { isPublished: true };
    if (query) {
        filter.$or = [
            { title: { $regex: query, $options: "i" } },
            { description: { $regex: query, $options: "i" } }
        ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortType === "asc" ? 1 : -1;

    const skip = (Number(page) - 1) * Number(limit);

    const videosList = await video.find(filter)
        .populate("owner", "username Fullname avatar")
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit));

    const totalVideos = await video.countDocuments(filter);

    return res.status(200).json(
        new apiResponse(200, {
            videos: videosList,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: totalVideos,
                pages: Math.ceil(totalVideos / Number(limit)) || 1
            }
        }, "Videos fetched successfully")
    );
});

const getVideoById = asyncyHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!videoId) {
        throw new apierror(400, "Video ID is required");
    }

    const videoDoc = await video.findByIdAndUpdate(
        videoId,
        { $inc: { views: 1 } },
        { new: true }
    ).populate("owner", "username Fullname avatar");

    if (!videoDoc) {
        throw new apierror(404, "Video not found");
    }

    return res.status(200).json(
        new apiResponse(200, videoDoc, "Video details fetched successfully")
    );
});

export { publishVideo, getAllVideos, getVideoById };