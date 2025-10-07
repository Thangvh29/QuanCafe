import { Router, Request, Response, NextFunction } from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import { getUserProfile, updateUserProfile, changePassword, updateAvatar } from '../../controllers/user/userController';
import { body, validationResult } from 'express-validator';
import { AuthRequest } from '../../types/types';

const router = Router();

// Middleware kiểm tra lỗi validation
const validate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return;
  }
  next();
};

// Validation rules cho updateUserProfile
const updateProfileValidation = [
  body('name').optional().trim().notEmpty().withMessage('Tên không được để trống'),
  body('email').optional().isEmail().withMessage('Email không hợp lệ'),
  body('phone')
    .optional()
    .matches(/^(\+?[0-9]{1,4})?[0-9]{9,12}$/)
    .withMessage('Số điện thoại không hợp lệ'),
];

// Validation rules cho changePassword
const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Mật khẩu hiện tại là bắt buộc'),
  body('newPassword')
    .notEmpty()
    .withMessage('Mật khẩu mới là bắt buộc')
    .isLength({ min: 8 })
    .withMessage('Mật khẩu mới phải dài ít nhất 8 ký tự'),
];

// Routes
router.get('/profile', protect, userOnly, getUserProfile);
router.put('/profile', protect, userOnly, updateProfileValidation, validate, updateUserProfile);
router.put('/profile/password', protect, userOnly, changePasswordValidation, validate, changePassword);
router.put('/profile/avatar', protect, userOnly, updateAvatar);

export default router;