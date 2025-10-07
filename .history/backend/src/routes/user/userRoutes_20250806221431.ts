import express from 'express';
import { 
  getUserProfile, 
  updateUserProfile, 
  updateUserAvatar, 
  updateUserPassword 
} from '../../controllers/user/userController';
import { authenticateUser } from '../../middleware/authMiddleware'; // Đảm bảo bạn có middleware này

import multer from 'multer';
import path from 'path';

// Cấu hình multer để upload avatar
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../uploads/avatars')); // tạo thư mục nếu chưa có
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

const router = express.Router();

router.get('/profile', authenticateUser, getUserProfile);
router.put('/profile', authenticateUser, updateUserProfile); // ⚠️ Cập nhật thông tin
router.put('/profile/password', authenticateUser, updateUserPassword); // ⚠️ Đổi mật khẩu
router.put('/profile/avatar', authenticateUser, upload.single('avatar'), updateUserAvatar); // ⚠️ Upload avatar

export default router;
