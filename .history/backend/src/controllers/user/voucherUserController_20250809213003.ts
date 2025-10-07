import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Voucher from '../../models/Voucher';
import User from '../../models/User';
import { body, query, validationResult } from 'express-validator';
import mongoose from 'mongoose';

interface AuthRequest extends Request {
  user?: any;
  body: {
    voucherId?: string;
    orderAmount?: number;
    code?: string;
  };
}

// Validation cho lấy danh sách voucher
export const getVouchersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

// Lấy toàn bộ voucher đang hoạt động và chưa hết hạn
export const getVouchers: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('getVouchers - Validation errors:', errors.array());
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  // Tự động cập nhật trạng thái voucher hết hạn
  await Voucher.updateMany(
    { expiryDate: { $lt: new Date() }, isActive: true },
    { isActive: false }
  );

  const vouchers = await Voucher.find({
    isActive: true,
    expiryDate: { $gte: new Date() },
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const totalVouchers = await Voucher.countDocuments({
    isActive: true,
    expiryDate: { $gte: new Date() },
  });

  console.log(`getVouchers - Fetched ${vouchers.length} vouchers, total: ${totalVouchers}`);

  res.status(200).json({
    message: 'Lấy danh sách voucher thành công',
    vouchers,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: totalVouchers,
      totalPages: Math.ceil(totalVouchers / limitNum),
    },
  });
});

// Validation cho lưu voucher
export const saveVoucherValidation = [
  body('voucherId').isMongoId().withMessage('ID voucher phải là ObjectId hợp lệ'),
];

// Lưu voucher vào tài khoản người dùng
export const saveVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('saveVoucher - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('saveVoucher - Validation errors:', errors.array());
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { voucherId } = req.body;

  const voucher = await Voucher.findById(voucherId);
  if (!voucher || !voucher.isActive || voucher.expiryDate < new Date()) {
    console.log('saveVoucher - Voucher not found or inactive/expired:', voucherId);
    res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
    return;
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    console.log('saveVoucher - User not found:', req.user._id);
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  // Kiểm tra xem voucher đã được lưu chưa
  if (user.vouchers?.includes(voucherId)) {
    console.log('saveVoucher - Voucher already saved:', voucherId);
    res.status(400).json({ message: 'Bạn đã lưu voucher này rồi' });
    return;
  }

  // Thêm voucher vào danh sách của user
  user.vouchers = user.vouchers ? [...user.vouchers, voucherId] : [voucherId];
  await user.save();

  console.log('saveVoucher - Saved voucher for user:', { userId: req.user._id, voucherId });

  res.status(200).json({ message: 'Lưu voucher thành công', voucher });
});

// Validation cho sử dụng voucher
export const useVoucherValidation = [
  body('code').notEmpty().withMessage('Mã voucher không được để trống').trim(),
  body('orderAmount').isFloat({ min: 0 }).withMessage('Số tiền đơn hàng phải là số không âm'),
];

// Sử dụng voucher
export const useVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('useVoucher - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('useVoucher - Validation errors:', errors.array());
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { code, orderAmount } = req.body;

  const voucher = await Voucher.findOne({ code, isActive: true, expiryDate: { $gte: new Date() } });
  if (!voucher) {
    console.log('useVoucher - Voucher not found or inactive/expired:', code);
    res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
    return;
  }

  // Kiểm tra điều kiện sử dụng
  if (voucher.minOrderAmount && orderAmount < voucher.minOrderAmount) {
    console.log('useVoucher - Order amount too low:', { orderAmount, minOrderAmount: voucher.minOrderAmount });
    res.status(400).json({ message: `Đơn hàng phải có giá trị tối thiểu ${voucher.minOrderAmount}` });
    return;
  }

  // Kiểm tra giới hạn sử dụng
  if (voucher.usageLimit && voucher.usageLimit <= 0) {
    console.log('useVoucher - Voucher usage limit reached:', code);
    res.status(400).json({ message: 'Voucher đã hết lượt sử dụng' });
    return;
  }

  // Tính toán số tiền giảm giá
  let discount = (orderAmount * voucher.discountPercentage) / 100;
  if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
    discount = voucher.maxDiscountAmount;
  }

  // Giảm usageLimit nếu có
  if (voucher.usageLimit) {
    voucher.usageLimit -= 1;
    if (voucher.usageLimit <= 0) {
      voucher.isActive = false;
    }
    await voucher.save();
  }

  console.log('useVoucher - Applied voucher:', { code, discount, userId: req.user._id });

  res.status(200).json({
    message: 'Áp dụng voucher thành công',
    discount,
    voucher,
  });
});