import { Request, Response } from 'express';
import Comment, { IComment } from '../../models/Comment';
import { Types } from 'mongoose';

// Lấy bình luận hôm nay
export const getTodayComments = async (req: Request, res: Response): Promise<void> => {
  try {
    // Kiểm tra quyền admin (được xử lý bởi middleware adminOnly)
    const startOfDay = new Date().setHours(0, 0, 0, 0);
    const endOfDay = new Date().setHours(23, 59, 59, 999);

    const comments = await Comment.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      isDeleted: false,
    })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ comments });
  } catch (error: any) {
    res.status(500).json({ message: 'Lỗi server: ' + error.message });
  }
};

// Lấy lịch sử bình luận
export const getAllComments = async (req: Request, res: Response): Promise<void> => {
  try {
    // Kiểm tra quyền admin (được xử lý bởi middleware adminOnly)
    const { userId, targetId, targetType } = req.query;
    const filter: any = { isDeleted: false };

    if (userId && Types.ObjectId.isValid(userId as string)) {
      filter.userId = userId;
    }
    if (targetId && Types.ObjectId.isValid(targetId as string) && targetType) {
      filter.targetId = targetId;
      filter.targetType = targetType;
    }

    const comments = await Comment.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ comments });
  } catch (error: any) {
    res.status(500).json({ message: 'Lỗi server: ' + error.message });
  }
};

// Xóa bình luận (soft delete)
export const deleteComment = async (req: Request, res: Response): Promise<void> => {
  try {
    // Kiểm tra quyền admin (được xử lý bởi middleware adminOnly)
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: 'ID bình luận không hợp lệ' });
      return;
    }

    const comment = await Comment.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );

    if (!comment) {
      res.status(404).json({ message: 'Không tìm thấy bình luận' });
      return;
    }

    res.status(200).json({ message: 'Bình luận đã được xóa' });
  } catch (error: any) {
    res.status(500).json({ message: 'Lỗi server: ' + error.message });
  }
};

// Thêm bình luận
export const createComment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { content, rating, targetId, targetType } = req.body;

    // Kiểm tra nội dung bắt buộc
    if (!content) {
      res.status(400).json({ message: 'Nội dung bình luận là bắt buộc' });
      return;
    }

    // Kiểm tra rating (nếu có)
    if (rating && (rating < 1 || rating > 5)) {
      res.status(400).json({ message: 'Đánh giá phải từ 1 đến 5 sao' });
      return;
    }

    // Kiểm tra targetId (nếu có)
    if (targetId && !Types.ObjectId.isValid(targetId)) {
      res.status(400).json({ message: 'ID mục tiêu không hợp lệ' });
      return;
    }

    // Kiểm tra targetType (nếu có)
    if (targetId && !['order', 'menuItem', 'general'].includes(targetType)) {
      res.status(400).json({ message: 'Loại mục tiêu không hợp lệ' });
      return;
    }

    const comment = new Comment({
      userId: req.user._id, // Từ middleware protect
      content,
      rating,
      targetId,
      targetType: targetType || 'general',
      isDeleted: false,
    });

    await comment.save();
    const populatedComment = await Comment.findById(comment._id).populate('userId', 'name email');
    res.status(201).json({ comment: populatedComment });
  } catch (error: any) {
    res.status(500).json({ message: 'Lỗi server: ' + error.message });
  }
};