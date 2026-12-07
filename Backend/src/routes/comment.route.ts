import { Router } from 'express';
import { getVideoComments, addComment, deleteComment } from '../controllers/comment.js';
import { varifyJwt } from '../middleware/auth.js';

const router: Router = Router();

router.route('/v/:videoId').get(getVideoComments).post(varifyJwt, addComment);
router.route('/c/:commentId').delete(varifyJwt, deleteComment);

export default router;
