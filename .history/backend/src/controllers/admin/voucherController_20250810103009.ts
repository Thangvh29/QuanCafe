// voucherUserController.ts (Fixed version)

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
// GET ALL VOUCHERS (với thông tin isSaved cho user)
// ====================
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

  // Nếu user đã đăng nhập, kiểm tra voucher nào đã được lưu
  if (req.user) {
    const user = await User.findById(req.user._id).select('vouchers').lean() as any;
    const savedVoucherIds = (user?.vouchers || []).map((id: any) => id.toString());
    
    result = vouchers.map(voucher => ({
      ...voucher,
      isSaved: savedVoucherIds.includes(voucher._id.toString())
    }));
  } else {
    result = vouchers.map(voucher => ({ 
      ...voucher, 
      isSaved: false 
    }));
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

  // Kiểm tra voucher tồn tại và hợp lệ
  const voucher = await Voucher.findById(voucherId);
  if (!voucher || !voucher.isActive || voucher.expiryDate < new Date()) {
    res.status(404).json({ message: 'Voucher không tồn tại hoặc đã hết hạn' });
    return;
  }

  // Tìm user và kiểm tra
  const user = await User.findById(req.user._id) as any;
  if (!user) {
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  // Kiểm tra user đã lưu voucher này chưa
  const userVoucherIds = (user.vouchers || []).map((id: any) => id.toString());
  if (userVoucherIds.includes(voucherId)) {
    res.status(400).json({ message: 'Bạn đã lưu voucher này rồi' });
    return;
  }

  // Lưu voucher vào user
  user.vouchers = [...(user.vouchers || []), new mongoose.Types.ObjectId(voucherId)];
  await user.save();

  res.status(200).json({ 
    message: 'Lưu voucher thành công', 
    voucher: {
      ...voucher.toObject(),
      isSaved: true
    }
  });
});

// ====================
// REMOVE SAVED VOUCHER (Thêm endpoint mới để xóa voucher đã lưu)
// ====================
export const removeSavedVoucherValidation = [
  body('voucherId').isMongoId().withMessage('ID voucher phải là ObjectId hợp lệ'),
];

export const removeSavedVoucher: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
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

  const user = await User.findById(req.user._id) as any;
  if (!user) {
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
  }

  // Xóa voucher khỏi danh sách đã lưu
  user.vouchers = (user.vouchers || []).filter((id: any) => id.toString() !== voucherId);
  await user.save();

  res.status(200).json({ message: 'Xóa voucher khỏi danh sách đã lưu thành công' });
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

  // Kiểm tra user có voucher này trong danh sách đã lưu không
  const user = await User.findById(req.user._id).select('vouchers') as any;
  const userVoucherIds = (user?.vouchers || []).map((id: any) => id.toString());
  if (!userVoucherIds.includes(voucher._id.toString())) {
    res.status(400).json({ message: 'Bạn chưa lưu voucher này' });
    return;
  }

  if (voucher.minOrderAmount && orderAmount < voucher.minOrderAmount) {
    res.status(400).json({ message: `Đơn hàng phải tối thiểu ${voucher.minOrderAmount.toLocaleString()} VND` });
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

  // Cập nhật usage limit nếu có
  if (voucher.usageLimit !== null && voucher.usageLimit !== undefined) {
    voucher.usageLimit -= 1;
    if (voucher.usageLimit <= 0) {
      voucher.isActive = false;
    }
    await voucher.save();
  }

  // Tùy chọn: Xóa voucher khỏi danh sách đã lưu của user sau khi sử dụng
  // user.vouchers = user.vouchers.filter((id: any) => id.toString() !== voucher._id.toString());
  // await user.save();

  res.status(200).json({
    message: 'Áp dụng voucher thành công',
    discount,
    finalAmount: orderAmount - discount,
    voucher: {
      ...voucher.toObject(),
      isSaved: true
    },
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

  const voucherIds = user.vouchers || [];

  // Lấy voucher còn hạn và active
  const vouchers = await Voucher.find({
    _id: { $in: voucherIds },
    isActive: true,
    expiryDate: { $gte: new Date() },
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  // Thêm thuộc tính isSaved = true cho tất cả voucher đã lưu
  const result = vouchers.map(voucher => ({
    ...voucher,
    isSaved: true
  }));

  const totalVouchers = await Voucher.countDocuments({
    _id: { $in: voucherIds },
    isActive: true,
    expiryDate: { $gte: new Date() },
  });

  res.status(200).json({
    message: 'Lấy danh sách voucher đã lưu thành công',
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
// SEED SAMPLE VOUCHER
// ====================
export const seedVoucher: RequestHandler = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const count = await Voucher.countDocuments();
  if (count > 0) {
    res.status(400).json({ message: 'DB đã có voucher, không cần seed' });
    return;
  }

  const sampleVouchers = [
    {
      code: 'WELCOME2025',
      discountPercentage: 15,
      expiryDate: new Date('2025-12-31'),
      conditions: 'Áp dụng cho đơn hàng đầu tiên',
      isActive: true,
      minOrderAmount: 100000,
      maxDiscountAmount: 50000,
      usageLimit: 100,
    },
    {
      code: 'SAVE20',
      discountPercentage: 20,
      expiryDate: new Date('2025-11-30'),
      conditions: 'Áp dụng cho mọi sản phẩm',
      isActive: true,
      minOrderAmount: 200000,
      maxDiscountAmount: 100000,
      usageLimit: 50,
    },
    {
      code: 'FLASH10',
      discountPercentage: 10,
      expiryDate: new Date('2025-09-15'),
      conditions: 'Voucher flash sale',
      isActive: true,
      minOrderAmount: 50000,
      maxDiscountAmount: 25000,
      usageLimit: 200,
    }
  ];

  const createdVouchers = await Voucher.insertMany(sampleVouchers);

  res.status(201).json({ 
    message: 'Seed voucher thành công', 
    vouchers: createdVouchers,
    count: createdVouchers.length
  });
});