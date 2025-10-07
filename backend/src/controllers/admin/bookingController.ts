import { RequestHandler } from "express";
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import { schedule } from 'node-cron';
import { Request, Response } from 'express';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import QRCode from 'qrcode';

// Đảm bảo thư mục uploads tồn tại
const uploadDir = path.join(__dirname, '..', '..', 'Uploads');
console.log('Upload directory:', path.resolve(uploadDir));

const storage: StorageEngine = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
export const upload = multer({ storage });

// Lấy thông tin bàn từ tableNumber
export const getTableByNumber: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tableNumber } = req.params;
    const table = await Table.findOne({ tableNumber: parseInt(tableNumber) }).lean();
    if (!table) {
      res.status(404).json({ message: 'Bàn không tìm thấy' });
      return;
    }
    res.status(200).json({ table });
  } catch (error) {
    console.error('Error in getTableByNumber:', error);
    res.status(500).json({ message: 'Lỗi khi lấy thông tin bàn', error: (error as Error).message });
  }
};

// Lấy danh sách tất cả booking hoặc booking hôm nay
export const getBookings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const isToday = req.path.includes('/today');
    const query = isToday
      ? {
          bookingDateTime: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            $lt: new Date(new Date().setHours(24, 0, 0, 0)),
          },
        }
      : {};
    console.log(`Fetching bookings with query: ${JSON.stringify(query)}`);
    const bookings = await Booking.find(query)
      .populate({
        path: 'tableId',
        select: 'tableNumber seatCount status'
      })
      .sort({ bookingDateTime: -1 })
      .lean();
    console.log(`Found ${bookings.length} bookings`);
    res.status(200).json({ bookings });
  } catch (error) {
    console.error('Error in getBookings:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách booking', error: (error as Error).message });
  }
};

// Lấy lịch sử booking trong 7 ngày qua
export const getHistoryBookings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    console.log(`Fetching history bookings before: ${sevenDaysAgo}`);
    const bookings = await Booking.find({ bookingDateTime: { $lte: sevenDaysAgo } })
      .populate({
        path: 'tableId',
        select: 'tableNumber seatCount status'
      })
      .sort({ bookingDateTime: -1 })
      .lean();
    console.log(`Found ${bookings.length} history bookings`);
    res.status(200).json({ bookings });
  } catch (error) {
    console.error('Error in getHistoryBookings:', error);
    res.status(500).json({ message: 'Lỗi khi lấy lịch sử booking', error: (error as Error).message });
  }
};

export const confirmBooking: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    console.log(`Confirming booking with ID: ${id}`);
    const booking = await Booking.findById(id);
    if (!booking) {
      console.log(`Booking not found: ${id}`);
      res.status(404).json({ message: 'Booking không tìm thấy' });
      return;
    }

    // Đặt arrivalTime bằng bookingDateTime nếu thời gian hiện tại nhỏ hơn
    const now = new Date();
    const arrivalTime = now >= booking.bookingDateTime ? now : booking.bookingDateTime;

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      {
        status: 'confirmed',
        arrivalTime,
      },
      { new: true, runValidators: true }
    );
    console.log(`Booking confirmed: ${id}`);
    res.status(200).json({ message: 'Đã duyệt booking', booking: updatedBooking });
  } catch (error) {
    console.error('Error confirming booking:', error);
    res.status(500).json({ message: 'Lỗi khi duyệt booking', error: (error as Error).message });
  }
};

export const cancelBooking: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    console.log(`Cancelling booking with ID: ${id}`);
    const booking = await Booking.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true, runValidators: true });
    if (!booking) {
      console.log(`Booking not found: ${id}`);
      res.status(404).json({ message: 'Booking không tìm thấy' });
      return;
    }
    console.log(`Booking cancelled: ${id}`);
    res.status(200).json({ message: 'Đã hủy booking', booking });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Lỗi khi hủy booking', error: (error as Error).message });
  }
};

export const createBooking: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tableId, seatCount, numberOfPeople, bookingDateTime, customerName, phoneNumber } = req.body;
    if (!tableId || !seatCount || !numberOfPeople || !bookingDateTime || !customerName || !phoneNumber) {
      res.status(400).json({ message: 'Tất cả các trường là bắt buộc' });
      return;
    }

    const table = await Table.findById(tableId);
    if (!table) {
      res.status(400).json({ message: 'Bàn không tồn tại' });
      return;
    }
    if (seatCount !== table.seatCount) {
      res.status(400).json({ message: 'Số ghế không khớp với bàn' });
      return;
    }
    if (numberOfPeople > seatCount) {
      res.status(400).json({ message: 'Số người vượt quá số ghế' });
      return;
    }

    const newBooking = new Booking({
      tableId,
      seatCount,
      numberOfPeople,
      bookingDateTime: new Date(bookingDateTime),
      customerName,
      phoneNumber,
      status: 'pending',
    });
    const savedBooking = await newBooking.save();
    res.status(201).json({ message: 'Thêm booking thành công', booking: savedBooking });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi thêm booking', error: (error as Error).message });
  }
};

const autoDeleteOldBookings = async () => {
  try {
    console.log(`Starting autoDeleteOldBookings at ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    console.log(`Querying bookings before: ${sevenDaysAgo}`);
    const bookingsToDelete = await Booking.find({
      bookingDateTime: { $lt: sevenDaysAgo },
      status: { $in: ['completed', 'cancelled'] }
    }).lean();
    console.log(`Found ${bookingsToDelete.length} bookings to delete`);
    const result = await Booking.deleteMany({
      bookingDateTime: { $lt: sevenDaysAgo },
      status: { $in: ['completed', 'cancelled'] }
    });
    console.log(`Deleted ${result.deletedCount} bookings at ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`);
  } catch (error) {
    console.error('Error in autoDeleteOldBookings:', error);
  }
};

schedule('0 0 * * *', autoDeleteOldBookings, {
  timezone: 'Asia/Ho_Chi_Minh'
});

export const createTable: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('=== CREATE TABLE DEBUG ===');
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    console.log('File:', req.file);
    console.log('========================');

    const { tableNumber, seatCount, description, position } = req.body;
    
    // Kiểm tra file upload
    if (!req.file) {
      res.status(400).json({ 
        message: 'Ảnh bàn là bắt buộc', 
        details: 'Không có file ảnh được gửi',
        received: {
          hasFile: !!req.file,
          bodyKeys: Object.keys(req.body || {}),
          contentType: req.headers['content-type']
        }
      });
      return;
    }

    // Validate các trường bắt buộc
    const missingFields = [];
    if (!tableNumber) missingFields.push('tableNumber');
    if (!seatCount) missingFields.push('seatCount');
    if (!description) missingFields.push('description');
    if (!position) missingFields.push('position');

    if (missingFields.length > 0) {
      res.status(400).json({ 
        message: 'Thiếu các trường bắt buộc', 
        details: `Các trường thiếu: ${missingFields.join(', ')}`,
        received: req.body
      });
      return;
    }

    // Validate số nguyên
    const tableNum = parseInt(tableNumber);
    const seatCnt = parseInt(seatCount);

    if (isNaN(tableNum) || tableNum <= 0) {
      res.status(400).json({ 
        message: 'Số bàn không hợp lệ', 
        details: 'tableNumber phải là số nguyên dương',
        received: { tableNumber, parsed: tableNum }
      });
      return;
    }

    if (isNaN(seatCnt) || seatCnt <= 0) {
      res.status(400).json({ 
        message: 'Số chỗ ngồi không hợp lệ', 
        details: 'seatCount phải là số nguyên dương',
        received: { seatCount, parsed: seatCnt }
      });
      return;
    }

    // Validate chuỗi không rỗng
    if (!description.trim()) {
      res.status(400).json({ 
        message: 'Mô tả không được để trống', 
        details: 'description phải có nội dung' 
      });
      return;
    }

    if (!position.trim()) {
      res.status(400).json({ 
        message: 'Vị trí không được để trống', 
        details: 'position phải có nội dung' 
      });
      return;
    }

    // Kiểm tra trùng lặp
    const existingTable = await Table.findOne({ tableNumber: tableNum });
    if (existingTable) {
      res.status(400).json({ 
        message: 'Số bàn đã tồn tại', 
        details: `Bàn số ${tableNum} đã được đăng ký` 
      });
      return;
    }

    // Tạo đường dẫn ảnh
    const image = `/Uploads/${req.file.filename}`;

    // Sinh mã QR
    const qrCodeUrl = `http://localhost:3000/order?tableNumber=${tableNum}`;
    const qrCodeFileName = `qr_table_${tableNum}_${Date.now()}.png`;
    const qrCodePath = path.join(uploadDir, qrCodeFileName);
    await QRCode.toFile(qrCodePath, qrCodeUrl, {
      width: 200,
      margin: 1,
    });
    const qrCode = `/Uploads/${qrCodeFileName}`;

    // Tạo bàn mới
    const newTable = new Table({
      tableNumber: tableNum,
      seatCount: seatCnt,
      image,
      description: description.trim(),
      position: position.trim(),
      status: 'available',
      qrCode,
    });

    const savedTable = await newTable.save();
    
    console.log('✅ Table created successfully:', savedTable);
    res.status(201).json({ 
      message: 'Thêm bàn thành công', 
      table: savedTable 
    });

  } catch (error: any) {
    console.error('❌ Error in createTable:', error);
    
    if (error.name === 'ValidationError') {
      res.status(400).json({ 
        message: 'Dữ liệu không hợp lệ', 
        details: error.errors 
      });
      return;
    }

    if (error.code === 11000) {
      res.status(400).json({ 
        message: 'Dữ liệu trùng lặp', 
        details: 'Số bàn đã tồn tại' 
      });
      return;
    }

    res.status(500).json({ 
      message: 'Lỗi server khi thêm bàn', 
      details: error.message 
    });
  }
};

export const deleteTable: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted = await Table.findByIdAndDelete(id);
    if (!deleted) {
      res.status(404).json({ message: 'Không tìm thấy bàn để xóa' });
      return;
    }
    res.status(200).json({ message: 'Xóa bàn thành công', table: deleted });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi xóa bàn', error: (error as Error).message });
  }
};

export const updateTable: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { tableNumber, seatCount, image, description, position, status } = req.body;
    const updated = await Table.findByIdAndUpdate(
      id,
      { tableNumber, seatCount, image, description, position, status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      res.status(404).json({ message: 'Không tìm thấy bàn để cập nhật' });
      return;
    }
    res.status(200).json({ message: 'Cập nhật bàn thành công', table: updated });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi cập nhật bàn', error: (error as Error).message });
  }
};

export const getAllTables: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.status(200).json({ tables });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách bàn', error: (error as Error).message });
  }
};