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
