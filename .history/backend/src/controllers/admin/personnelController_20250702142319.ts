import { RequestHandler } from "express";
import Personnel from "../../models/Personnel";

// Lấy danh sách tất cả nhân viên
export const getAllPersonnel: RequestHandler = async (req, res) => {
  try {
    const personnel = await Personnel.find().select('-__v');
    console.log('Nhân sự dược tìm:', personnel);
    res.status(200).json(personnel);
  } catch (error) {
    console.error("Error fetching personnel:", error);
    res.status(500).json({ message: "Internal server error" });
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
      const { name, hireDate, shift, role, salary, resiganationDate, isActive} = req.body;
      const personel = await Personnel.findByIdAndUpdate( req.params.id,
        {name, hireDate, shift, role, salary, resiganationDate, isActive},
        {new: true, runValidators: true}
      ).select('-__v');
      
      if(!personel){
        res.status(404).json({ message: 'Nhân viên không tồn tại' });
      }
      res.status(200).json({personel});
    }catch(error){
        res.status(500).json({ message: 'Lỗi server khi cập nhật nhân viên', error: (error as Error).message });
    }
}

// Xóa nhân viên (đánh dấu isActive: false)
export const deletePersonnel: RequestHandler = async (req, res) => {
  try {
    const personel = await Personnel.findByIdAndUpdate(req.params.id,
        {isActive: false, resignationDate: new Date()},
        {new: true}
    ).select('-__v');
    if(!personel){
        res.status(404).json({ message: 'Nhân viên không tồn tại' });
        return;
    }
    res.status(200).json({massage:'Nhân viên đã được đánh dấu không hoạt động', personel})
  }catch (error){
    res.status(500).json({ message: 'Lỗi server khi xóa nhân viên', error: (error as Error).message });
  }
}