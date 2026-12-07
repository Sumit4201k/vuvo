import { Router } from 'express';
import {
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
} from '../controllers/User.js';
import { Upload } from '../middleware/multer.js';
import { varifyJwt } from '../middleware/auth.js';

const router: Router = Router();

router.route('/register').post(
  Upload.fields([
    {
      name: 'avatar',
      maxCount: 1,
    },
    {
      name: 'coverimage',
      maxCount: 1,
    },
  ]),
  registerUser
);

router.route('/login').post(loginUser);

// secured routes
router.route('/logout').post(varifyJwt, Userlogout);
router.route('/new-acesstoken').post(newAccestoken);
router.route('/changeCurrentPassword').post(varifyJwt, changeCurrentPassword);
router.route('/getCurrentUser').get(varifyJwt, getCurrentUser);
router.route('/updateAccountdetails').patch(varifyJwt, updateAccountdetails);
router.route('/avatarUpdate').patch(varifyJwt, Upload.single('avatar'), avatarUpdate);
router.route('/coverimageUpdate').patch(varifyJwt, Upload.single('coverImage'), coverimageUpdate);
router.route('/:username').get(varifyJwt, getUserChannelProfile);
router.route('/watchistory').get(varifyJwt, watchHistoryofuser);

export default router;
