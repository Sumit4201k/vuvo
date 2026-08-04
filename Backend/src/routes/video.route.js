import { Router } from "express";
import { publishVideo, getAllVideos, getVideoById } from "../controllers/video.js";
import { varifyJwt } from "../middleware/auth.js";
import { Upload } from "../middleware/multer.js";

const router = Router();

// Public routes for video feed and video details
router.route("/").get(getAllVideos);
router.route("/v/:videoId").get(getVideoById);

// Protected route to publish a video
router.route("/videoUpload/publish").post(
    varifyJwt,
    Upload.fields([
        { name: "video", maxCount: 1 },
        { name: "thumbnail", maxCount: 1 }
    ]),
    publishVideo
);

export default router;