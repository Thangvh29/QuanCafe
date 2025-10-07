import { RequestHandler } from 'express';
import Voucher from '../../models/Voucher';

// Thêm voucher mới
export const addVoucher: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { discountPercentage, expiryDate, conditions, code, maxDiscountAmount, minOrderAmount, usageLimit } = req.body;
    console.log('addVoucher:', { body: req.body });

    // Validate các trường bắt buộc
    if (!discountPercentage || !expiryDate || !conditions || !code) {
      console.log('Validation failed:', { discountPercentage, expiryDate, conditions, code });
      res.status(400).json({ message: 'Thiếu các trường bắt buộc: discountPercentage, expiryDate, conditions, code' });
      return;
    }

    // Validate định dạng code và các giá trị số
    if (!/^[A-Z0-9]{6,10}$/.test(code)) {
      console.log('Invalid code format:', code);
      res.status(400).json({ message: 'Mã voucher phải từ 6-10 ký tự chữ hoa hoặc số' });
      return;
    }
    if (discountPercentage < 0 || discountPercentage > 100) {
      console.log('Invalid discountPercentage:', discountPercentage);
      res.status(400).json({ message: 'Phần trăm giảm giá phải từ 0 đến 100' });
      return;
    }
    if (maxDiscountAmount && maxDiscountAmount < 0) {
      console.log('Invalid maxDiscountAmount:', maxDiscountAmount);
      res.status(400).json({ message: 'Số tiền giảm tối đa phải không âm' });
      return;
    }
    if (minOrderAmount && minOrderAmount < 0) {
      console.log('Invalid minOrderAmount:', minOrderAmount);
      res.status(400).json({ message: 'Số tiền đơn hàng tối thiểu phải không âm' });
      return;
    }
    if (usageLimit && usageLimit < 1) {
      console.log('Invalid usageLimit:', usageLimit);
      res.status(400).json({ message: 'Giới hạn sử dụng phải lớn hơn 0' });
      return;
    }

    // Kiểm tra mã voucher đã tồn tại
    const existingVoucher = await Voucher.findOne({ code });
    if (existingVoucher) {
      console.log('Voucher code exists:', code);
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
    console.log('Voucher saved:', savedVoucher._id);
    res.status(201).json({ message: 'Thêm voucher thành công', voucher: savedVoucher });
  } catch (error) {
    console.error('Error in addVoucher:', error);
    res.status(500).json({ message: 'Lỗi khi thêm voucher', error: (error as Error).message });
  }
};

// Cập nhật voucher
export const updateVoucher: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const { discountPercentage, expiryDate, conditions, code, maxDiscountAmount, minOrderAmount, usageLimit, isActive } = req.body;
    console.log('updateVoucher:', { id, body: req.body, token: req.headers.authorization });

    // Validate các trường bắt buộc
    if (!discountPercentage || !expiryDate || !conditions || !code) {
      console.log('Validation failed:', { discountPercentage, expiryDate, conditions, code });
      res.status(400).json({ message: 'Thiếu các trường bắt buộc: discountPercentage, expiryDate, conditions, code' });
      return;
    }

    // Validate định dạng code và các giá trị số
    if (!/^[A-Z0-9]{6,10}$/.test(code)) {
      console.log('Invalid code format:', code);
      res.status(400).json({ message: 'Mã voucher phải từ 6-10 ký tự chữ hoa hoặc số' });
      return;
    }
    if (discountPercentage < 0 || discountPercentage > 100) {
      console.log('Invalid discountPercentage:', discountPercentage);
      res.status(400).json({ message: 'Phần trăm giảm giá phải từ 0 đến 100' });
      return;
    }
    if (maxDiscountAmount && maxDiscountAmount < 0) {
      console.log('Invalid maxDiscountAmount:', maxDiscountAmount);
      res.status(400).json({ message: 'Số tiền giảm tối đa phải không âm' });
      return;
    }
    if (minOrderAmount && minOrderAmount < 0) {
      console.log('Invalid minOrderAmount:', minOrderAmount);
      res.status(400).json({ message: 'Số tiền đơn hàng tối thiểu phải không âm' });
      return;
    }
    if (usageLimit && usageLimit < 1) {
      console.log('Invalid usageLimit:', usageLimit);
      res.status(400).json({ message: 'Giới hạn sử dụng phải lớn hơn 0' });
      return;
    }

    // Kiểm tra mã voucher đã tồn tại (trừ voucher hiện tại)
    const existingVoucher = await Voucher.findOne({ code, _id: { $ne: id } });
    if (existingVoucher) {
      console.log('Voucher code exists:', code);
      res.status(400).json({ message: 'Mã voucher đã tồn tại' });
      return;
    }

    const voucher = await Voucher.findByIdAndUpdate(
      id,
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
      console.log('Voucher not found:', id);
      res.status(404).json({ message: 'Voucher không tồn tại' });
      return;
    }

    res.status(200).json({ message: 'Cập nhật voucher thành công', voucher });
  } catch (error) {
    console.error('Error in updateVoucher:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật voucher', error: (error as Error).message });
  }
};

// Cập nhật trạng thái isActive của voucher
export const toggleVoucherActive: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    console.log('toggleVoucherActive:', { id, isActive, token: req.headers.authorization });

    if (typeof isActive !== 'boolean') {
      console.log('Invalid isActive:', isActive);
      res.status(400).json({ message: 'Trạng thái isActive phải là boolean' });
      return;
    }

    const voucher = await Voucher.findByIdAndUpdate(
      id,
      { isActive },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!voucher) {
      console.log('Voucher not found:', id);
      res.status(404).json({ message: 'Voucher không tồn tại' });
      return;
    }

    res.status(200).json({ message: 'Cập nhật trạng thái voucher thành công', voucher });
  } catch (error) {
    console.error('Error in toggleVoucherActive:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật trạng thái voucher', error: (error as Error).message });
  }
};

// Xóa voucher
export const deleteVoucher: RequestHandler = async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    console.log('deleteVoucher:', { id, token: req.headers.authorization });

    const voucher = await Voucher.findByIdAndDelete(id).select('-__v');
    if (!voucher) {
      console.log('Voucher not found:', id);
      res.status(404).json({ message: 'Voucher không tồn tại' });
      return;
    }

    res.status(200).json({ message: 'Xóa voucher thành công' });
  } catch (error) {
    console.error('Error in deleteVoucher:', error);
    res.status(500).json({ message: 'Lỗi khi xóa voucher', error: (error as Error).message });
  }
};

// Lấy danh sách voucher
export const getVouchers: RequestHandler = async (req, res): Promise<void> => {
  try {
    console.log('getVouchers:', { token: req.headers.authorization, status: req.query.status });
    const query = req.query.status ? { isActive: req.query.status === 'active' } : {};
    const vouchers = await Voucher.find(query).select('-__v');
    console.log('Vouchers found:', vouchers.length);
    res.status(200).json({ vouchers });
  } catch (error) {
    console.error('Error in getVouchers:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách voucher', error: (error as Error).message });
  }
};