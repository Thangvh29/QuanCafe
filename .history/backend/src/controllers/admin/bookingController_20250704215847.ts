import { RequestHandler } from "express";
import Booking from '../../models/Booking';
import Table from '../../models/Table'; // Import model Table để kiểm tra
import { schedule } from 'node-cron';
import { Request, Response } from 'express';

// Lấy danh sách tất cả booking
export const getBookings: RequestHandler = async (req: Request, res: Response) => {
  try {
    const bookings = await Booking.find()
      .sort({ bookingDateTime: -1 }) // Sắp xếp theo thời gian đặt giảm dần
      .lean(); // Chuyển sang plain object để tối ưu
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách booking', error: (error as Error).message });
  }
};

// Lấy lịch sử booking trong 7 ngày qua
export const getHistoryBookings: RequestHandler = async (req: Request, res: Response) => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const bookings = await Booking.find({ bookingDateTime: { $lte: sevenDaysAgo } })
      .sort({ bookingDateTime: -1 })
      .lean();
    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy lịch sử booking', error: (error as Error).message });
  }
};

// Duyệt (confirm) một booking
export const confirmBooking: RequestHandler = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndUpdate(id, {
      status: 'confirmed',
      arrivalTime: new Date(), // Cập nhật thời gian đến khi duyệt
    }, { new: true, runValidators: true });
    if (!booking) return res.status(404).json({ message: 'Booking không tìm thấy' });
    res.status(200).json({ message: 'Đã duyệt booking', booking });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi duyệt booking', error: (error as Error).message });
  }
};

// Hủy (cancel) một booking
export const cancelBooking: RequestHandler = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true, runValidators: true });
    if (!booking) return res.status(404).json({ message: 'Booking không tìm thấy' });
    res.status(200).json({ message: 'Đã hủy booking', booking });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi hủy booking', error: (error as Error).message });
  }
};

// Thêm mới booking (hỗ trợ admin thêm thủ công)
export const createBooking: RequestHandler = async (req: Request, res: Response) => {
  try {
    const { tableNumber, seatCount, numberOfPeople, bookingDateTime, customerName, phoneNumber } = req.body;
    if (!tableNumber || !seatCount || !numberOfPeople || !bookingDateTime || !customerName || !phoneNumber) {
      return res.status(400).json({ message: 'Tất cả các trường là bắt buộc' });
    }

    // Kiểm tra tableNumber có tồn tại và seatCount khớp
    const table = await Table.findOne({ tableNumber });
    if (!table) return res.status(400).json({ message: 'Bàn không tồn tại' });
    if (seatCount !== table.seatCount) return res.status(400).json({ message: 'Số ghế không khớp với bàn' });
    if (numberOfPeople > seatCount) return res.status(400).json({ message: 'Số người vượt quá số ghế' });

    const newBooking = new Booking({
      tableNumber,
      seatCount,
      numberOfPeople,
      bookingDateTime: new Date(bookingDateTime),
      customerName,
      phoneNumber,
    });
    const savedBooking = await newBooking.save();
    res.status(201).json({ message: 'Thêm booking thành công', booking: savedBooking });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi thêm booking', error: (error as Error).message });
  }
};

// Tự động xóa booking cũ sau 7 ngày (cho status completed hoặc cancelled)
const autoDeleteOldBookings = async () => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const result = await Booking.deleteMany({
      bookingDateTime: { $lt: sevenDaysAgo },
      status: { $in: ['completed', 'cancelled'] }
    });
    if (result.deletedCount > 0) {
      console.log(`Đã xóa ${result.deletedCount} booking cũ thành công vào ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`);
    }
  } catch (error) {
    console.error('Lỗi khi xóa booking cũ:', error);
  }
};

// Lập lịch chạy tự động lúc 00:00 hàng ngày
schedule('0 0 * * *', autoDeleteOldBookings);