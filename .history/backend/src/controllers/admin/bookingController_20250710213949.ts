import { RequestHandler } from "express";
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import { schedule } from 'node-cron';
import { Request, Response } from 'express';
import multer, { StorageEngine } from 'multer';
import path from 'path';

// Đảm bảo thư mục uploads tồn tại
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
console.log('Upload directory:', path.resolve(uploadDir));

const storage: StorageEngine = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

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
    const bookings = await Booking.find(query)
      .populate('tableId')
      .sort({ bookingDateTime: -1 })
      .lean();
    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy danh sách booking', error: (error as Error).message });
  }
};

// Lấy lịch sử booking trong 7 ngày qua
export const getHistoryBookings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const bookings = await Booking.find({ bookingDateTime: { $lte: sevenDaysAgo } })
      .populate('tableId')
      .sort({ bookingDateTime: -1 })
      .lean();
    res.status(200).json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy lịch sử booking', error: (error as Error).message });
  }
};

export const confirmBooking: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndUpdate(id, {
      status: 'confirmed',
      arrivalTime: new Date(),
    }, { new: true, runValidators: true });
    if (!booking) {
      res.status(404).json({ message: 'Booking không tìm thấy' });
      return;
    }
    res.status(200).json({ message: 'Đã duyệt booking', booking });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi duyệt booking', error: (error as Error).message });
  }
};

export const cancelBooking: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true, runValidators: true });
    if (!booking) {
      res.status(404).json({ message: 'Booking không tìm thấy' });
      return;
    }
    res.status(200).json({ message: 'Đã hủy booking', booking });
  } catch (error) {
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

schedule('0 0 * * *', autoDeleteOldBookings);

export const createTable: RequestHandler = async (req: Request, res: Response, next: any) => {
  try {
    upload.single('image')(req, res, async (err: any) => {
      if (err) {
        console.error('Upload error:', err);
        return res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      }
      console.log('Uploaded file:', req.file);
      console.log('Request body:', req.body);

      const { tableNumber, seatCount, description, position } = req.body;

      // Kiểm tra file upload
      if (!req.file) {
        return res.status(400).json({
          message: 'Ảnh bàn là bắt buộc',
          details: 'Không có file ảnh được gửi',
          received: {
            hasFile: !!req.file,
            bodyKeys: Object.keys(req.body || {}),
            contentType: req.headers['content-type']
          }
        });
      }

      // Validate các trường bắt buộc
      const missingFields = [];
      if (!tableNumber) missingFields.push('tableNumber');
      if (!seatCount) missingFields.push('seatCount');
      if (!description) missingFields.push('description');
      if (!position) missingFields.push('position');

      if (missingFields.length > 0) {
        return res.status(400).json({
          message: 'Thiếu các trường bắt buộc',
          details: `Các trường thiếu: ${missingFields.join(', ')}`,
          received: req.body
        });
      }

      // Validate số nguyên
      const tableNum = parseInt(tableNumber);
      const seatCnt = parseInt(seatCount);

      if (isNaN(tableNum) || tableNum <= 0) {
        return res.status(400).json({
          message: 'Số bàn không hợp lệ',
          details: 'tableNumber phải là số nguyên dương',
          received: { tableNumber, parsed: tableNum }
        });
      }

      if (isNaN(seatCnt) || seatCnt <= 0) {
        return res.status(400).json({
          message: 'Số chỗ ngồi không hợp lệ',
          details: 'seatCount phải là số nguyên dương',
          received: { seatCount, parsed: seatCnt }
        });
      }

      // Validate chuỗi không rỗng
      if (!description.trim()) {
        return res.status(400).json({
          message: 'Mô tả không được để trống',
          details: 'description phải có nội dung'
        });
      }

      if (!position.trim()) {
        return res.status(400).json({
          message: 'Vị trí không được để trống',
          details: 'position phải có nội dung'
        });
      }

      // Kiểm tra trùng lặp
      const existingTable = await Table.findOne({ tableNumber: tableNum });
      if (existingTable) {
        return res.status(400).json({
          message: 'Số bàn đã tồn tại',
          details: `Bàn số ${tableNum} đã được đăng ký`
        });
      }

      // Tạo đường dẫn ảnh
      const image = `/uploads/${req.file.filename}`;

      // Tạo bàn mới
      const newTable = new Table({
        tableNumber: tableNum,
        seatCount: seatCnt,
        image,
        description: description.trim(),
        position: position.trim(),
        status: 'available',
      });

      const savedTable = await newTable.save();

      console.log('✅ Table created successfully:', savedTable);
      res.status(201).json({
        message: 'Thêm bàn thành công',
        table: savedTable
      });
    });
  } catch (error: any) {
    console.error('❌ Error in createTable:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: 'Dữ liệu không hợp lệ',
        details: error.errors
      });
    }
    if (error.code === 11000) {
      return res.status(400).json({
        message: 'Dữ liệu trùng lặp',
        details: 'Số bàn đã tồn tại'
      });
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

export const updateTable: RequestHandler = async (req: Request, res: Response, next: any): Promise<void> => {
  try {
    upload.single('image')(req, res, async (err: any) => {
      if (err) {
        console.error('Upload error:', err);
        return res.status(400).json({ message: 'Lỗi upload ảnh', error: err.message });
      }
      console.log('Uploaded file:', req.file);
      console.log('Request body:', req.body);

      const { tableNumber, seatCount, description, position, status } = req.body;

      // Validate các trường bắt buộc
      if (!tableNumber || !seatCount || !description || !position) {
        return res.status(400).json({ message: 'Tất cả các trường là bắt buộc ngoại trừ ảnh' });
      }

      // Validate số nguyên
      const tableNum = parseInt(tableNumber);
      const seatCnt = parseInt(seatCount);

      if (isNaN(tableNum) || tableNum <= 0) {
        return res.status(400).json({ message: 'Số bàn không hợp lệ' });
      }

      if (isNaN(seatCnt) || seatCnt <= 0) {
        return res.status(400).json({ message: 'Số chỗ ngồi không hợp lệ' });
      }

      // Tạo object cập nhật
      const updateData: any = {
        tableNumber: tableNum,
        seatCount: seatCnt,
        description: description.trim(),
        position: position.trim(),
        status
      };

      // Cập nhật ảnh nếu có
      if (req.file) {
        updateData.image = `/uploads/${req.file.filename}`;
      }

      const updated = await Table.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!updated) {
        return res.status(404).json({ message: 'Không tìm thấy bàn để cập nhật' });
      }

      res.status(200).json({ message: 'Cập nhật bàn thành công', table: updated });
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật bàn', error: (error as Error).message });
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