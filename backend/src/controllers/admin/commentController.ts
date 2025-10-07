import { RequestHandler, Request, Response } from 'express';
import { schedule } from 'node-cron';
import Comment from '../../models/Comment';
import { AuthRequest } from '../../types/types';

// Tạo bình luận mới
export const createComment: RequestHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content, rating } = req.body;

    // Kiểm tra nội dung bình luận và số sao
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      res.status(400).json({ message: 'Nội dung bình luận là bắt buộc và không được để trống' });
      return;
    }
    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      res.status(400).json({ message: 'Số sao phải là số từ 1 đến 5' });
      return;
    }

    // Lấy user từ req.user (được thiết lập bởi middleware protect)
    if (!req.user) {
      res.status(401).json({ message: 'Không tìm thấy thông tin người dùng' });
      return;
    }

    const newComment = new Comment({
      content: content.trim(),
      user: req.user._id,
      rating,
      status: 'active',
    });

    const savedComment = await newComment.save();

    // Populate thông tin user để trả về
    const populatedComment = await Comment.findById(savedComment._id)
      .populate('user', 'name email')
      .select('-__v');

    res.status(201).json({ message: 'Tạo bình luận thành công', comment: populatedComment });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo bình luận', error: (error as Error).message });
  }
};

// Lấy danh sách bình luận hôm nay
export const getTodayComments: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const comments = await Comment.find({ 
      createdAt: { $gte: today },
      status: 'active'
    })
      .populate('user', 'name email')
      .select('-__v');
    res.status(200).json({ comments });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy bình luận hôm nay', error: (error as Error).message });
  }
};

// Lấy lịch sử bình luận
export const getHistoryComments: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const comments = await Comment.find({ 
      $or: [
        { createdAt: { $lt: today } },
        { status: 'archived' }
      ]
    })
      .populate('user', 'name email')
      .select('-__v');
    res.status(200).json({ comments });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy lịch sử bình luận', error: (error as Error).message });
  }
};

// Xóa bình luận
export const deleteComment: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id).select('-__v');
    if (!comment) {
      res.status(404).json({ message: 'Bình luận không tồn tại' });
      return;
    }
    res.status(200).json({ message: 'Bình luận đã được xóa' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi xóa bình luận', error: (error as Error).message });
  }
};

// Tự động chuyển bình luận sang trạng thái archived vào cuối ngày
const autoArchiveComments = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await Comment.updateMany(
      { createdAt: { $lt: today }, status: 'active' },
      { $set: { status: 'archived' } }
    );
    console.log('Old comments archived successfully');
  } catch (error) {
    console.error('Error auto-archiving comments:', error);
  }
};

// Lên lịch chạy lúc 00:00 hàng ngày
schedule('0 0 * * *', autoArchiveComments);