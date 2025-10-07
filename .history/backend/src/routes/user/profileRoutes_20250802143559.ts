import { Router } from 'express';
import { protect } from '../../middlewares/protect';
import { getProfile, updateProfile, updateAvatar } from '../../controllers/user/profileController';
import { body } from 'express-validator';

const router = Router();

// Validation rules cho updateProfile
const updateProfileValidation = [
  body('name').optional().trim().notEmpty().withMessage('Tên không được để trống'),
  body('email').optional().isEmail().withMessage('Email không hợp lệ'),
  body('phone')
    .optional()
    .matches(/^(\+?[0-9]{1,4})?[0-9]{9,12}$/)
    .withMessage('Số điện thoại không hợp lệ'),
];

// Routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfileValidation, updateProfile);
router.put('/profile/avatar', protect, updateAvatar);

export default router;