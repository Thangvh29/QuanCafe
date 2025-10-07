import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import { body, query, param, validationResult } from 'express-validator';
import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';

interface AuthRequest extends Request {
  user?: any;
  body: {
    tableId?: string;
    numberOfPeople?: number;
    bookingDateTime?: string;
    customerName?: string;
    phoneNumber?: string;
    tableNumber?: number;
    seatCount?: number;
    image?: string;
    description?: string;
    position?: string;
  };
}

// Validation cho tạo bàn (admin)
export const createTableValidation = [
  body('tableNumber').isInt({ min: 1 }).withMessage('Số bàn phải là số nguyên dương'),
  body('seatCount').isInt({ min: 1, max: 100 }).withMessage('Số chỗ ngồi phải từ 1 đến 100'),
  body('image').matches(/^\/Uploads\/.*\.(jpg|jpeg|png|gif|webp)$/).withMessage('Đường dẫn ảnh không hợp lệ'),
  body('description').notEmpty().withMessage('Mô tả không được để trống'),
  body('position').notEmpty().withMessage('Vị trí không được để trống'),
];

// Tạo bàn mới (admin)
export const createTable: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ message: 'Chỉ admin mới có quyền thêm bàn' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { tableNumber, seatCount, image, description, position } = req.body;

  const existingTable = await Table.findOne({ tableNumber });
  if (existingTable) {
    res.status(400).json({ message: 'Bàn với số này đã tồn tại' });
    return;
  }

  const tableUrl = `http://localhost:3000/table/${tableNumber}`;
  const qrCodePath = path.join(__dirname, '../../Uploads/qrcodes', `table_${tableNumber}.png`);
  const qrCodeDir = path.dirname(qrCodePath);

  if (!fs.existsSync(qrCodeDir)) {
    fs.mkdirSync(qrCodeDir, { recursive: true });
  }

  try {
    await QRCode.toFile(qrCodePath, tableUrl);
    console.log('QR Code created:', qrCodePath);
  } catch (err) {
    console.error('Error creating QR code:', err);
    res.status(500).json({ message: 'Không thể tạo QR code' });
    return;
  }

  const table = new Table({
    tableNumber,
    seatCount,
    image,
    description,
    position,
    status: 'available',
    qrCode: `/Uploads/qrcodes/table_${tableNumber}.png`,
  });

  const savedTable = await table.save();
  console.log('createTable - Saved table:', savedTable);

  res.status(201).json({ message: 'Thêm bàn thành công', table: savedTable });
});

// Validation cho lấy bàn khả dụng
export const getAvailableTablesValidation = [
  query('numberOfPeople').optional().isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
];

// Lấy danh sách bàn khả dụng
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('getAvailableTables - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  if (req.user.role !== 'user') {
    console.log('getAvailableTables - User role is not user:', req.user.role);
    res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { numberOfPeople } = req.query;
  let query: any = { status: 'available' };
  if (numberOfPeople) {
    query.seatCount = { $gte: Number(numberOfPeople) };
  }

  const tables = await Table.find(query).select('tableNumber seatCount position description image qrCode');
  console.log('getAvailableTables - Returning tables:', tables);
  res.json({ tables });
});

// Validation cho lấy thời gian khả dụng
export const getAvailableTimesValidation = [
  param('id').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
];

// Lấy thời gian khả dụng cho bàn
export const getAvailableTimes: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('getAvailableTimes - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  if (req.user.role !== 'user') {
    console.log('getAvailableTimes - User role is not user:', req.user.role);
    res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) {
    res.status(404).json({ message: 'Bàn không tồn tại' });
    return;
  }

  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999); // Cuối tháng

  const bookings = await Booking.find({
    tableId: id,
    status: { $in: ['pending', 'confirmed'] },
    bookingDateTime: { $gte: now, $lte: endOfMonth },
  });

  const bookedTimes: { start: Date; end: Date }[] = bookings.map((booking) => ({
    start: new Date(booking.bookingDateTime),
    end: new Date(new Date(booking.bookingDateTime).getTime() + 2 * 60 * 60 * 1000),
  }));

  const availableTimes: string[] = [];
  let currentTime = new Date(now);
  // Bắt đầu từ giờ hiện tại, làm tròn lên 30 phút tiếp theo
  const minutes = currentTime.getMinutes();
  if (minutes % 30 !== 0) {
    currentTime.setMinutes(minutes + (30 - (minutes % 30)));
    currentTime.setSeconds(0);
    currentTime.setMilliseconds(0);
  }

  while (currentTime <= endOfMonth) {
    const endTime = new Date(currentTime.getTime() + 2 * 60 * 60 * 1000);
    const isBooked = bookedTimes.some((bt) => currentTime < bt.end && endTime > bt.start);
    if (!isBooked) {
      availableTimes.push(currentTime.toISOString());
    }
    currentTime = new Date(currentTime.getTime() + 30 * 60 * 1000); // Tăng 30 phút
  }

  res.json({ availableTimes });
});

// Validation cho tạo booking
export const createBookingValidation = [
  body('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  body('numberOfPeople').isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
  body('bookingDateTime').isISO8601().withMessage('Thời gian đặt phải là định dạng ISO'),
  body('endBookingDateTime').isISO8601().withMessage('Thời gian về phải là định dạng ISO'), // mới thêm
  body('customerName').notEmpty().withMessage('Tên khách hàng không được để trống'),
  body('phoneNumber').matches(/^(\+?[0-9]{1,4})?[0-9]{9,12}$/).withMessage('Số điện thoại không hợp lệ'),
];

// Tạo booking mới
// Tạo booking mới - phần được sửa
export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  try {
    console.log('createBooking - Request body:', req.body);
    console.log('createBooking - User:', req.user);

    if (!req.user) {
      console.log('createBooking - No user found');
      return res.status(401).json({ message: 'Không được phép truy cập' });
    }

    if (req.user.role !== 'user') {
      console.log('createBooking - User role is not user:', req.user.role);
      return res.status(403).json({ message: 'Chỉ người dùng mới có quyền đặt bàn' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('createBooking - Validation errors:', errors.array());
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    }

    const { tableId, numberOfPeople, bookingDateTime, customerName, phoneNumber } = req.body;

    // Kiểm tra bàn tồn tại
    const table = await Table.findById(tableId);
    if (!table) {
      console.log('createBooking - Table not found:', tableId);
      return res.status(404).json({ message: 'Bàn không tồn tại' });
    }

    // Kiểm tra số người
    if (table.seatCount < numberOfPeople) {
      console.log('createBooking - Too many people:', numberOfPeople, 'vs', table.seatCount);
      return res.status(400).json({ message: 'Số người vượt quá số chỗ ngồi của bàn' });
    }

    // Kiểm tra thời gian hợp lệ
    const startTime = new Date(bookingDateTime);
    if (isNaN(startTime.getTime())) {
      console.log('createBooking - Invalid booking time:', bookingDateTime);
      return res.status(400).json({ message: 'Thời gian đặt không hợp lệ' });
    }

    const now = new Date();
    if (startTime <= now) {
      console.log('createBooking - Past time:', startTime, 'vs', now);
      return res.status(400).json({ message: 'Không thể đặt bàn cho thời gian trong quá khứ' });
    }

    // Kiểm tra xung đột thời gian
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // 2 giờ
    const conflictBooking = await Booking.findOne({
      tableId,
      status: { $in: ['pending', 'confirmed'] },
      $or: [
        {
          bookingDateTime: { $gte: startTime, $lt: endTime }
        },
        {
          $expr: {
            $and: [
              { $lte: ['$bookingDateTime', startTime] },
              { $gt: [{ $add: ['$bookingDateTime', 2 * 60 * 60 * 1000] }, startTime] }
            ]
          }
        }
      ]
    });

    if (conflictBooking) {
      console.log('createBooking - Time conflict found:', conflictBooking);
      return res.status(400).json({ 
        message: 'Thời gian này đã có người đặt. Vui lòng chọn thời gian khác.' 
      });
    }

    // Tạo booking mới
    const newBooking = new Booking({
      userId: req.user._id,
      tableId,
      seatCount: table.seatCount,
      numberOfPeople,
      bookingDateTime: startTime,
      customerName,
      phoneNumber,
      status: 'pending'
    });

    const savedBooking = await newBooking.save();
    console.log('createBooking - Saved booking:', savedBooking);

    // Populate thông tin table để trả về
    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('tableId', 'tableNumber seatCount position description image qrCode')
      .populate('userId', 'name email phone');

    console.log('createBooking - Success');
    res.status(201).json({ 
      message: 'Đặt bàn thành công', 
      booking: populatedBooking 
    });

  } catch (err: any) {
    console.error('createBooking - Error:', err);
    res.status(500).json({ 
      message: 'Lỗi server khi tạo booking',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Lấy lịch sử booking của user
export const getUserBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('getUserBookings - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const bookings = await Booking.find({ userId: req.user._id })
    .populate('tableId', 'tableNumber seatCount position description image qrCode')
    .sort({ bookingDateTime: -1 })
    .select('-__v');

  console.log('getUserBookings - Returning bookings:', bookings);

  res.status(200).json({ bookings });
});

// Validation cho hủy booking
export const cancelBookingValidation = [
  param('id').isMongoId().withMessage('ID đặt bàn phải là ObjectId hợp lệ'),
];

// Hủy booking
export const cancelBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('cancelBooking - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { id } = req.params;

  const booking = await Booking.findById(id);
  if (!booking) {
    res.status(404).json({ message: 'Đặt bàn không tồn tại' });
    return;
  }

  if (booking.userId.toString() !== req.user._id.toString()) {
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

// Lấy danh sách bàn cho admin
export const getAllTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ message: 'Chỉ admin mới có quyền truy cập' });
    return;
  }

  const tables = await Table.find().select('tableNumber seatCount position description image qrCode status');
  console.log('getAllTables - Returning tables:', tables);
  res.json({ tables });
});