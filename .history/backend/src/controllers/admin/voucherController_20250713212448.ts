import { RequestHandler } from 'express';
import Voucher from '../../models/Voucher';

// Thêm voucher mới
export const addVoucher: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { discountPercentage, expiryDate, conditions, code, maxDiscountAmount, minOrderAmount, usageLimit } = req.body;

    // Validate các trường bắt buộc
    if (!discountPercentage || !expiryDate || !conditions || !code) {
      res.status(400).json({ message: 'Thiếu các trường bắt buộc: discountPercentage, expiryDate, conditions, code' });
      return;
    }

    // Validate định dạng code và các giá trị số
    if (!/^[A-Z0-9]{6,10}$/.test(code)) {
      res.status(400).json({ message: 'Mã voucher phải từ 6-10 ký tự chữ hoa hoặc số' });
      return;
    }
    if (discountPercentage < 0 || discountPercentage > 100) {
      res.status(400).json({ message: 'Phần trăm giảm giá phải từ 0 đến 100' });
      return;
    }
    if (maxDiscountAmount && maxDiscountAmount < 0) {
      res.status(400).json({ message: 'Số tiền giảm tối đa phải không âm' });
      return;
    }
    if (minOrderAmount && minOrderAmount < 0) {
      res.status(400).json({ message: 'Số tiền đơn hàng tối thiểu phải không âm' });
      return;
    }
    if (usageLimit && usageLimit < 1) {
      res.status(400).json({ message: 'Giới hạn sử dụng phải lớn hơn 0' });
      return;
    }

    // Kiểm tra mã voucher đã tồn tại
    const existingVoucher = await Voucher.findOne({ code });
    if (existingVoucher) {
      res.status(400).json({ message: 'Mã voucher đã tồn tại' });
      return;
    }

    const newVoucher = new Voucher({
      discountPercentage,
      expiryDate: new Date(expiryDate),
      conditions,
      code,
      maxDiscountAmount,
      minOrderAmount,
      usageLimit,
      isActive: true,
    });

    const savedVoucher = await newVoucher.save();
    res.status(201).json({ message: 'Thêm voucher thành công', voucher: savedVoucher });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi thêm voucher', error: (error as Error).message });
  }
};

// Sửa voucher
export const updateVoucher: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { discountPercentage, expiryDate, conditions, code, maxDiscountAmount, minOrderAmount, usageLimit, isActive } = req.body;

    // Validate các trường bắt buộc
    if (!discountPercentage || !expiryDate || !conditions || !code) {
      res.status(400).json({ message: 'Thiếu các trường bắt buộc: discountPercentage, expiryDate, conditions, code' });
      return;
    }

    // Validate định dạng code và các giá trị số
    if (!/^[A-Z0-9]{6,10}$/.test(code)) {
      res.status(400).json({ message: 'Mã voucher phải từ 6-10 ký tự chữ hoa hoặc số' });
      return;
    }
    if (discountPercentage < 0 || discountPercentage > 100) {
      res.status(400).json({ message: 'Phần trăm giảm giá phải từ 0 đến 100' });
      return;
    }
    if (maxDiscountAmount && maxDiscountAmount < 0) {
      res.status(400).json({ message: 'Số tiền giảm tối đa phải không âm' });
      return;
    }
    if (minOrderAmount && minOrderAmount < 0) {
      res.status(400).json({ message: 'Số tiền đơn hàng tối thiểu phải không âm' });
      return;
    }
    if (usageLimit && usageLimit < 1) {
      res.status(400).json({ message: 'Giới hạn sử dụng phải lớn hơn 0' });
      return;
    }

    // Kiểm tra mã voucher đã tồn tại (trừ voucher hiện tại)
    const existingVoucher = await Voucher.findOne({ code, _id: { $ne: req.params.id } });
    if (existingVoucher) {
      res.status(400).json({ message: 'Mã voucher đã tồn tại' });
      return;
    }

    const voucher = await Voucher.findByIdAndUpdate(
      req.params.id,
      {
        discountPercentage,
        expiryDate: new Date(expiryDate),
        conditions,
        code,
        maxDiscountAmount,
        minOrderAmount,
        usageLimit,
        isActive: isActive !== undefined ? isActive : true,
      },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!voucher) {
      res.status(404).json({ message: 'Voucher không tồn tại' });
      return;
    }

    res.status(200).json({ message: 'Cập nhật voucher thành công', voucher });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi cập nhật voucher', error: (error as Error).message });
  }
};

// Xóa voucher
export const deleteVoucher: RequestHandler = async (req, res): Promise<void> => {
  try {
    const voucher = await Voucher.findByIdAndDelete(req.params.id).select('-__v');
    if (!voucher) {
      res.status(404).json({ message: 'Voucher không tồn tại' });
      return;
    }
    res.status(200).json({ message: 'Xóa voucher thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi xóa voucher', error: (error as Error).message });
  }
};

// Lấy danh sách voucher
export const getVouchers: RequestHandler = async (req, res): Promise<void> => {
  try {
    const vouchers = await Voucher.find().select('-__v');
    res.status(200).json({ vouchers });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách voucher', error: (error as Error).message });
  }
};