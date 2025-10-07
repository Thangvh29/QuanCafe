```typescript
import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import mongoose from 'mongoose';

interface AuthRequest extends Request {
  user?: any; // Từ middleware protect
  body: {
    tableId?: string;
    numberOfPeople?: number;
    bookingDateTime?: string;
    customerName?: string;
    phoneNumber?: string;
  };
}

// Lấy danh sách bàn khả dụng
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { numberOfPeople, bookingDateTime } = req.query;

  // Validate query params
  if (numberOfPeople && isNaN(Number(numberOfPeople))) {
    res.status(400).json({ message: 'Số người phải là số hợp lệ' });
    return;
  }
  const peopleCount = Number(numberOfPeople);

  let query: any = { status: 'available' };
  if (peopleCount) {
    query.seatCount = { $gte: peopleCount };
  }

  // Kiểm tra bàn không bị đặt trong khoảng thời gian yêu cầu
  if (bookingDateTime) {
    const requestedTime = new Date(bookingDateTime as string);
    if (isNaN(requestedTime.getTime())) {
      res.status(400).json({ message: 'Thời gian đặt không hợp lệ' });
      return;
    }

    // Khoảng thời gian ±2 giờ
    const startTime = new Date(requestedTime.getTime() - 2 * 60 * 60 * 1000);
    const endTime = new Date(requestedTime.getTime() + 2 * 60 * 60 * 1000);

    const bookedTableIds = await Booking.find({
      bookingDateTime: { $gte: startTime, $lte: endTime },
      status: { $in: ['pending', 'confirmed'] },
    }).distinct('tableId');

    query._id = { $nin: bookedTableIds };
  }

  const tables = await Table.find(query).select('tableNumber seatCount image description position');
  console.log('getAvailableTables - Returning tables:', tables);

  res.status(200).json({ tables });
});

// Tạo đặt bàn
export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const { tableId, numberOfPeople, bookingDateTime, customerName, phoneNumber } = req.body;

  // Validate dữ liệu đầu vào
  if (!tableId || !numberOfPeople || !bookingDateTime || !customerName || !phoneNumber) {
    res.status(400).json({ message: 'Thiếu các trường bắt buộc: tableId, numberOfPeople, bookingDateTime, customerName, phoneNumber' });
    return;
  }

  // Kiểm tra tableId
  if (!mongoose.Types.ObjectId.isValid(tableId)) {
    res.status(400).json({ message: 'tableId không hợp lệ' });
    return;
  }

  const table = await Table.findById(tableId);
  if (!table) {
    res.status(404).json({ message: 'Bàn không tồn tại' });
    return;
  }

  // Kiểm tra seatCount
  if (numberOfPeople > table.seatCount) {
    res.status(400).json({ message: 'Số người vượt quá số chỗ ngồi của bàn' });
    return;
  }

  // Kiểm tra thời gian đặt
  const requestedTime = new Date(bookingDateTime);
  if (isNaN(requestedTime.getTime())) {
    res.status(400).json({ message: 'Thời gian đặt không hợp lệ' });
    return;
  }

  const now = new Date();
  if (requestedTime < now) {
    res.status(400).json({ message: 'Không thể đặt bàn trong quá khứ' });
    return;
  }

  // Giới hạn đặt trong 7 ngày
  const maxBookingDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  if (requestedTime > maxBookingDate) {
    res.status(400).json({ message: 'Chỉ có thể đặt bàn trong vòng 7 ngày tới' });
    return;
  }

  // Kiểm tra giờ làm việc (8:00–22:00)
  const hours = requestedTime.getHours();
  if (hours < 8 || hours >= 22) {
    res.status(400).json({ message: 'Chỉ có thể đặt bàn từ 8:00 đến 22:00' });
    return;
  }

  // Kiểm tra trùng lịch
  const startTime = new Date(requestedTime.getTime() - 2 * 60 * 60 * 1000);
  const endTime = new Date(requestedTime.getTime() + 2 * 60 * 60 * 1000);

  const existingBooking = await Booking.findOne({
    tableId,
    bookingDateTime: { $gte: startTime, $lte: endTime },
    status: { $in: ['pending', 'confirmed'] },
  });

  if (existingBooking) {
    res.status(400).json({ message: 'Bàn đã được đặt trong khoảng thời gian này' });
    return;
  }

  // Tạo đặt bàn
  const newBooking = new Booking({
    tableId,
    seatCount: table.seatCount,
    numberOfPeople,
    bookingDateTime: requestedTime,
    customerName,
    phoneNumber,
    status: 'pending',
  });

  const savedBooking = await newBooking.save();
  console.log('createBooking - Created booking:', savedBooking);

  // Populate tableId
  const populatedBooking = await Booking.findById(savedBooking._id).populate('tableId', 'tableNumber seatCount');

  res.status(201).json({ message: 'Đặt bàn thành công', booking: populatedBooking });
});

// Xem lịch sử đặt bàn
export const getUserBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const bookings = await Booking.find({ customerName: req.user.name }) // Giả định customerName khớp với user.name
    .populate('tableId', 'tableNumber seatCount')
    .sort({ bookingDateTime: -1 })
    .select('-__v');

  console.log('getUserBookings - Returning bookings:', bookings);

  res.status(200).json({ bookings });
});

// Hủy đặt bàn
export const cancelBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ message: 'ID đặt bàn không hợp lệ' });
    return;
  }

  const booking = await Booking.findById(id);
  if (!booking) {
    res.status(404).json({ message: 'Đặt bàn không tồn tại' });
    return;
  }

  // Kiểm tra quyền hủy (giả định dựa trên customerName)
  if (booking.customerName !== req.user.name) {
    res.status(403).json({ message: 'Bạn không có quyền hủy đặt bàn này' });
    return;
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    res.status(400).json({ message: 'Chỉ có thể hủy đặt bàn ở trạng thái pending hoặc confirmed' });
    return;
  }

  booking.status = 'cancelled';
  const updatedBooking = await booking.save();
  console.log('cancelBooking - Cancelled booking:', updatedBooking);

  res.status(200).json({ message: 'Hủy đặt bàn thành công', booking: updatedBooking });
});
```