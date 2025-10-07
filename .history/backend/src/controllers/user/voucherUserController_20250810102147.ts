// voucherUserController.ts (bản fix loại voucher đã lưu khỏi "Tất cả voucher" cho user)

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
    orderAmount?: number | string;
    code?: string;
  };
}

// ====================
// VALIDATIONS
// ====================
export const getVouchersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

// ====================
// GET ALL VOUCHERS (loại bỏ voucher đã lưu nếu user đăng nhập)
// ====================
// Trong voucherUserController.ts
export const getVouchers: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  // Disable voucher hết hạn
  await Voucher.updateMany(
    { expiryDate: { $lt: new Date() }, isActive: true },
    { isActive: false }
  );

  const baseQuery = {
    isActive: true,
    expiryDate: { $gte: new Date() },
  };

  const vouchers = await Voucher.find(baseQuery)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  let result = vouchers;

  if (req.user) {
    const user = await User.findById(req.user._id).select('vouchers') as any;
    const savedSet = new Set((user?.vouchers || []).map((v: any) => v.toString()));
    result = vouchers.map(v => ({
      ...v,
      isSaved: savedSet.has(v._id.toString())
    }));
  } else {
    result = vouchers.map(v => ({ ...v, isSaved: false }));
  }

  const totalVouchers = await Voucher.countDocuments(baseQuery);

  res.status(200).json({
    message: 'Lấy danh sách voucher thành công',
    vouchers: result,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: totalVouchers,
      totalPages: Math.ceil(totalVouchers / limitNum),
    },
  });
});


// ====================
// SAVE VOUCHER
// ====================
export const saveVoucherValidation = [
  body('voucherId').isMongoId().withMessage('ID voucher phải là ObjectId hợp lệ'),
];

export const saveVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { voucherId } = req.body;
  const voucher = await Voucher.findById(voucherId);
  if (!voucher || !voucher.isActive || voucher.expiryDate < new Date()) {
    res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
    return;
  }

  const user = await User.findById(req.user._id) as any;
  if (!user) {
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  const has = (user.vouchers || []).map((id: any) => id.toString()).includes(voucherId);
  if (has) {
    res.status(400).json({ message: 'Bạn đã lưu voucher này rồi' });
    return;
  }

  user.vouchers = [...(user.vouchers || []), voucherId];
  await user.save();

  res.status(200).json({ message: 'Lưu voucher thành công', voucher });
});

// ====================
// USE VOUCHER
// ====================
export const useVoucherValidation = [
  body('code').notEmpty().withMessage('Mã voucher không được để trống').trim(),
  body('orderAmount').isFloat({ min: 0 }).withMessage('Số tiền đơn hàng phải >= 0'),
];

export const useVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const code = String(req.body.code || '');
  const orderAmount = Number(req.body.orderAmount);
  if (Number.isNaN(orderAmount)) {
    res.status(400).json({ message: 'Số tiền đơn hàng không hợp lệ' });
    return;
  }

  const voucher = await Voucher.findOne({
    code,
    isActive: true,
    expiryDate: { $gte: new Date() },
  });

  if (!voucher) {
    res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
    return;
  }

  if (voucher.minOrderAmount && orderAmount < voucher.minOrderAmount) {
    res.status(400).json({ message: `Đơn hàng phải tối thiểu ${voucher.minOrderAmount} VND` });
    return;
  }

  if (voucher.usageLimit && voucher.usageLimit <= 0) {
    res.status(400).json({ message: 'Voucher đã hết lượt sử dụng' });
    return;
  }

  let discount = (orderAmount * (voucher.discountPercentage ?? 0)) / 100;
  if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
    discount = voucher.maxDiscountAmount;
  }

  if (voucher.usageLimit) {
    voucher.usageLimit -= 1;
    if (voucher.usageLimit <= 0) voucher.isActive = false;
    await voucher.save();
  }

  res.status(200).json({
    message: 'Áp dụng voucher thành công',
    discount,
    voucher,
  });
});

// ====================
// GET SAVED VOUCHERS
// ====================
export const getSavedVouchersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

export const getSavedVouchers: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const user = await User.findById(req.user._id).select('vouchers') as any;
  if (!user) {
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  const vouchers = await Voucher.find({
    _id: { $in: user.vouchers || [] },
    isActive: true,
    expiryDate: { $gte: new Date() },
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const totalVouchers = await Voucher.countDocuments({
    _id: { $in: user.vouchers || [] },
    isActive: true,
    expiryDate: { $gte: new Date() },
  });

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

// ====================
// SEED SAMPLE VOUCHER
// ====================
export const seedVoucher: RequestHandler = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const count = await Voucher.countDocuments();
  if (count > 0) {
    res.status(400).json({ message: 'DB đã có voucher, không cần seed' });
    return;
  }

  const sampleVoucher = new Voucher({
    code: 'TEST2025',
    discountPercentage: 15,
    expiryDate: new Date('2025-12-31'),
    conditions: 'Áp dụng cho mọi sản phẩm',
    isActive: true,
    minOrderAmount: 100000,
    maxDiscountAmount: 50000,
    usageLimit: 100,
  });

  await sampleVoucher.save();

  res.status(201).json({ message: 'Seed voucher thành công', voucher: sampleVoucher });
});
