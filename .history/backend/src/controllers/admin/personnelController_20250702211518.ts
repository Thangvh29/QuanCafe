import { RequestHandler } from 'express';
import Personnel from '../../models/Personnel';

// Lấy danh sách tất cả nhân viên
export const getAllPersonnels: RequestHandler = async (req, res) => {
  try {
    const personnels = await Personnel.find().select('-__v');
    console.log('Personnels fetched:', personnels);
    res.status(200).json({ personnels });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách nhân viên', error: (error as Error).message });
  }
};

// Lấy thông tin chi tiết của một nhân viên
export const getPersonnelById: RequestHandler = async (req, res) => {
  try {
    const personnel = await Personnel.findById(req.params.id).select('-__v');
    if (!personnel) {
      res.status(404).json({ message: 'Nhân viên không tồn tại' });
      return;
    }
    res.status(200).json({ personnel });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy thông tin nhân viên', error: (error as Error).message });
  }
};

// Thêm nhân viên mới
export const createPersonnel: RequestHandler = async (req, res) => {
  try {
    const { name, hireDate, shift, role, salary } = req.body;

    // Kiểm tra các trường bắt buộc
    if (!name || !hireDate) {
      res.status(400).json({ message: 'Tên và ngày tuyển dụng là bắt buộc' });
      return;
    }

    const newPersonnel = new Personnel({
      name,
      hireDate,
      shift: shift || 'morning',
      role: role || 'waiter',
      salary,
      isActive: true,
      attendance: [],
      notes: []
    });

    const savedPersonnel = await newPersonnel.save();
    res.status(201).json({ personnel: savedPersonnel });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo nhân viên', error: (error as Error).message });
  }
};

// Cập nhật thông tin nhân viên
export const updatePersonnel: RequestHandler = async (req, res) => {
  try {
    const { name, hireDate, shift, role, salary, resignationDate, isActive } = req.body;
    const personnel = await Personnel.findByIdAndUpdate(
      req.params.id,
      { name, hireDate, shift, role, salary, resignationDate, isActive },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!personnel) {
      res.status(404).json({ message: 'Nhân viên không tồn tại' });
      return;
    }
    res.status(200).json({ personnel });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi cập nhật thông tin nhân viên', error: (error as Error).message });
  }
};

// Xóa nhân viên (đánh dấu isActive: false)
export const deletePersonnel: RequestHandler = async (req, res) => {
  try {
    const personnel = await Personnel.findByIdAndUpdate(
      req.params.id,
      { isActive: false, resignationDate: new Date() },
      { new: true }
    ).select('-__v');
    if (!personnel) {
      res.status(404).json({ message: 'Nhân viên không tồn tại' });
      return;
    }
    res.status(200).json({ message: 'Nhân viên đã được đánh dấu không hoạt động', personnel });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa nhân viên', error: (error as Error).message });
  }
};

// Chấm công cho nhân viên
export const addAttendance: RequestHandler = async (req, res) => {
  try {
    const { date, status } = req.body;
    if (!date || !status || !['present', 'absent', 'late'].includes(status)) {
      res.status(400).json({ message: 'Ngày và trạng thái chấm công là bắt buộc và phải hợp lệ' });
      return;
    }

    const personnel = await Personnel.findById(req.params.id);
    if (!personnel) {
      res.status(404).json({ message: 'Nhân viên không tồn tại' });
      return;
    }

    // Kiểm tra xem đã chấm công cho ngày này chưa
    const existingAttendance = personnel.attendance.find(
      (att) => att.date.toISOString().split('T')[0] === new Date(date).toISOString().split('T')[0]
    );
    if (existingAttendance) {
      res.status(400).json({ message: 'Đã chấm công cho ngày này' });
      return;
    }

    personnel.attendance.push({ date: new Date(date), status });
    const updatedPersonnel = await personnel.save();
    res.status(200).json({ personnel: updatedPersonnel });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi chấm công', error: (error as Error).message });
  }
};

// Thêm ghi chú (lỗi hoặc khen thưởng) cho nhân viên
export const addNote: RequestHandler = async (req, res) => {
  try {
    const { type, description } = req.body;
    if (!type || !['error', 'reward'].includes(type) || !description) {
      res.status(400).json({ message: 'Loại ghi chú và mô tả là bắt buộc' });
      return;
    }

    const personnel = await Personnel.findById(req.params.id);
    if (!personnel) {
      res.status(404).json({ message: 'Nhân viên không tồn tại' });
      return;
    }

    personnel.notes.push({ date: new Date(), type, description });
    const updatedPersonnel = await personnel.save();
    res.status(200).json({ personnel: updatedPersonnel });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi thêm ghi chú', error: (error as Error).message });
  }
};

// Lấy lịch sử chấm công và ngày chưa chấm công
export const getAttendanceHistory: RequestHandler = async (req, res) => {
  try {
    const personnel = await Personnel.findById(req.params.id).select('-__v');
    if (!personnel) {
      res.status(404).json({ message: 'Nhân viên không tồn tại' });
      return;
    }

    const attendanceDates = personnel.attendance.map(att => new Date(att.date).toISOString().split('T')[0]);
    const startDate = new Date(personnel.hireDate);
    const today = new Date();
    const missingDates: string[] = [];

    for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      if (!attendanceDates.includes(dateStr)) {
        missingDates.push(dateStr);
      }
    }

    res.status(200).json({
      attendance: personnel.attendance,
      missingDates,
      notes: personnel.notes
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy lịch sử chấm công', error: (error as Error).message });
  }
};