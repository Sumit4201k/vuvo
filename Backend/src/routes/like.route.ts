import { Router } from 'express';
import { toggleVideoLike, getVideoLikes } from '../controllers/like.js';
import { varifyJwt } from '../middleware/auth.js';

const router: Router = Router();

router.route('/v/:videoId').get(getVideoLikes);
router.route('/toggle/v/:videoId').post(varifyJwt, toggleVideoLike);

export default router;
