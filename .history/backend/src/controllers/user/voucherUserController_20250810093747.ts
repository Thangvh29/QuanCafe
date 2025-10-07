// voucherUserController.ts (Backend - Thêm log debug để xác nhận vấn đề)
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

// ===== Validation =====
export const getVouchersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

// ===== Lấy danh sách voucher =====
export const getVouchers: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  // Tự động disable voucher hết hạn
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

  console.log(`[VoucherController] getVouchers → Found: ${vouchers.length}/${totalVouchers}`);

  if (totalVouchers === 0) {
    console.warn('[VoucherController] Không tìm thấy voucher nào. Có thể DB trống hoặc tất cả đã hết hạn.');
  }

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

// ===== Validation lưu voucher =====
export const saveVoucherValidation = [
  body('voucherId').isMongoId().withMessage('ID voucher phải là ObjectId hợp lệ'),
];

// ===== Lưu voucher =====
export const saveVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { voucherId } = req.body;
  const voucher = await Voucher.findById(voucherId);

  if (!voucher || !voucher.isActive || voucher.expiryDate < new Date()) {
    return res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ message: 'Người dùng không tồn tại' });
  }

  if (user.vouchers?.includes(voucherId)) {
    return res.status(400).json({ message: 'Bạn đã lưu voucher này rồi' });
  }

  user.vouchers = [...(user.vouchers || []), voucherId];
  await user.save();

  console.log(`[VoucherController] saveVoucher → user: ${req.user._id} saved voucher: ${voucherId}`);

  res.status(200).json({ message: 'Lưu voucher thành công', voucher });
});

// ===== Validation sử dụng voucher =====
export const useVoucherValidation = [
  body('code').notEmpty().withMessage('Mã voucher không được để trống').trim(),
  body('orderAmount').isFloat({ min: 0 }).withMessage('Số tiền đơn hàng phải >= 0'),
];

// ===== Sử dụng voucher =====
export const useVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { code, orderAmount } = req.body;
  const voucher = await Voucher.findOne({
    code,
    isActive: true,
    expiryDate: { $gte: new Date() },
  });

  if (!voucher) {
    return res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
  }

  if (voucher.minOrderAmount && orderAmount < voucher.minOrderAmount) {
    return res.status(400).json({ message: `Đơn hàng phải tối thiểu ${voucher.minOrderAmount} VND` });
  }

  if (voucher.usageLimit && voucher.usageLimit <= 0) {
    return res.status(400).json({ message: 'Voucher đã hết lượt sử dụng' });
  }

  let discount = (orderAmount * voucher.discountPercentage) / 100;
  if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
    discount = voucher.maxDiscountAmount;
  }

  if (voucher.usageLimit) {
    voucher.usageLimit -= 1;
    if (voucher.usageLimit <= 0) voucher.isActive = false;
    await voucher.save();
  }

  console.log(`[VoucherController] useVoucher → code: ${code}, discount: ${discount}, user: ${req.user._id}`);

  res.status(200).json({
    message: 'Áp dụng voucher thành công',
    discount,
    voucher,
  });
});

// ===== Lấy danh sách voucher đã lưu =====
export const getSavedVouchersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

export const getSavedVouchers: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('[VoucherController] getSavedVouchers → No user found in request');
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('[VoucherController] getSavedVouchers → Validation errors:', errors.array());
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const user = await User.findById(req.user._id).select('vouchers');
  if (!user) {
    console.log('[VoucherController] getSavedVouchers → User not found:', req.user._id);
    return res.status(404).json({ message: 'Người dùng không tồn tại' });
  }

  // Thêm log debug: Check mảng vouchers của user
  console.log('[VoucherController] getSavedVouchers → User vouchers:', user.vouchers ? user.vouchers.map(id => id.toString()) : []);

  // Tự động disable voucher hết hạn (tương tự getVouchers)
  await Voucher.updateMany(
    { expiryDate: { $lt: new Date() }, isActive: true },
    { isActive: false }
  );

  const vouchers = await Voucher.find({
    _id: { $in: user.vouchers || [] },
    isActive: true,
    expiryDate: { $gte: new Date() },
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  // Thêm log debug: Check voucher sau filter
  console.log('[VoucherController] getSavedVouchers → Filtered vouchers:', vouchers.map(v => ({
    id: v._id.toString(),
    isActive: v.isActive,
    expiryDate: v.expiryDate.toISOString(),
    code: v.code
  })));

  const totalVouchers = await Voucher.countDocuments({
    _id: { $in: user.vouchers || [] },
    isActive: true,
    expiryDate: { $gte: new Date() },
  });

  console.log(`[VoucherController] getSavedVouchers → Found: ${vouchers.length}/${totalVouchers}`);

  res.status(200).json({
    message: 'Lấy danh sách voucher đã lưu thành công',
    vouchers,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: totalVouchers,
      totalPages: Math.ceil(totalVouchers / limitNum),
    },
  });
});

// ===== Seed dữ liệu voucher mẫu để test =====
export const seedVoucher: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const count = await Voucher.countDocuments();
  if (count > 0) {
    return res.status(400).json({ message: 'DB đã có voucher, không cần seed' });
  }

  const sampleVoucher = new Voucher({
    code: 'TEST2025',
    discountPercentage: 15,
    expiryDate: new Date('2025-12-31T23:59:59Z'), // Sửa: Thêm giờ để tránh hết hạn sớm
    conditions: 'Áp dụng cho mọi sản phẩm',
    isActive: true,
    minOrderAmount: 100000,
    maxDiscountAmount: 50000,
    usageLimit: 100,
  });

  await sampleVoucher.save();
  console.log('[VoucherController] Seed voucher thành công');

  res.status(201).json({ message: 'Seed voucher thành công', voucher: sampleVoucher });
});