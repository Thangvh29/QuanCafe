import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Comment from '../../models/Comment';
import { body, param, validationResult, query } from 'express-validator';
import mongoose from 'mongoose';

interface AuthRequest extends Request {
  user?: any;
  body: {
    content?: string;
    tableId?: string;
    rating?: number;
    parentId?: string;
    action?: 'like' | 'dislike';
  };
}

/* =========================
   CREATE COMMENT
========================= */
// Validation cho tạo comment (tableId optional)
export const createCommentValidation = [
  body('content')
    .notEmpty()
    .withMessage('Nội dung bình luận không được để trống')
    .trim(),
  body('tableId')
    .optional()
    .isMongoId()
    .withMessage('ID bàn không hợp lệ'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Điểm đánh giá phải từ 1 đến 5 sao'),
];

// Tạo comment mới
export const createComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { content, tableId, rating } = req.body;

  const comment = new Comment({
    content,
    user: req.user._id,
    tableId: tableId || null,
    rating,
    status: 'active',
    likes: [],
    dislikes: [],
  });

  const savedComment = await comment.save();
  res.status(201).json({ message: 'Bình luận đã được tạo', comment: savedComment });
});

/* =========================
   RATE TABLE
========================= */
export const rateTableValidation = [
  body('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Điểm đánh giá phải từ 1 đến 5 sao'),
];

export const rateTable: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { tableId, rating } = req.body;

  const existingRating = await Comment.findOne({
    user: req.user._id,
    tableId,
    status: 'active',
    parentId: { $exists: false },
  });

  if (existingRating) {
    return res.status(400).json({ message: 'Bạn đã đánh giá bàn này trước đó' });
  }

  const ratingComment = new Comment({
    content: '',
    user: req.user._id,
    tableId,
    rating,
    status: 'active',
    likes: [],
    dislikes: [],
  });

  const savedRating = await ratingComment.save();
  res.status(201).json({ message: 'Đánh giá sao thành công', rating: savedRating });
});

/* =========================
   REPLY COMMENT
========================= */
export const replyCommentValidation = [
  body('content').notEmpty().withMessage('Nội dung trả lời không được để trống').trim(),
  body('parentId').isMongoId().withMessage('ID bình luận cha phải là ObjectId hợp lệ'),
];

export const replyComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { content, parentId } = req.body;

  const parentComment = await Comment.findById(parentId);
  if (!parentComment) {
    return res.status(404).json({ message: 'Bình luận cha không tồn tại' });
  }

  const reply = new Comment({
    content,
    user: req.user._id,
    tableId: parentComment.tableId || null,
    rating: parentComment.rating || 0,
    parentId,
    status: 'active',
    likes: [],
    dislikes: [],
  });

  const savedReply = await reply.save();
  res.status(201).json({ message: 'Trả lời bình luận thành công', comment: savedReply });
});

/* =========================
   LIKE / DISLIKE COMMENT
========================= */
export const likeDislikeCommentValidation = [
  param('id').isMongoId().withMessage('ID bình luận phải là ObjectId hợp lệ'),
  body('action').isIn(['like', 'dislike']).withMessage('Hành động phải là "like" hoặc "dislike"'),
];

export const likeDislikeComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { id } = req.params;
  const { action } = req.body;

  const comment = await Comment.findById(id);
  if (!comment) {
    return res.status(404).json({ message: 'Bình luận không tồn tại' });
  }

  if (comment.status !== 'active') {
    return res.status(400).json({ message: 'Không thể tương tác với bình luận đã bị lưu trữ' });
  }

  const userId = req.user._id.toString();
  const likes = comment.likes.map((id: mongoose.Schema.Types.ObjectId) => id.toString());
  const dislikes = comment.dislikes.map((id: mongoose.Schema.Types.ObjectId) => id.toString());

  if (action === 'like') {
    if (likes.includes(userId)) {
      comment.likes = comment.likes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    } else {
      comment.likes.push(req.user._id);
      comment.dislikes = comment.dislikes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    }
  } else if (action === 'dislike') {
    if (dislikes.includes(userId)) {
      comment.dislikes = comment.dislikes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    } else {
      comment.dislikes.push(req.user._id);
      comment.likes = comment.likes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    }
  }

  const updatedComment = await comment.save();
  res.status(200).json({ message: `${action === 'like' ? 'Like' : 'Dislike'} thành công`, comment: updatedComment });
});

/* =========================
   DELETE COMMENT
========================= */
export const deleteCommentValidation = [
  param('id').isMongoId().withMessage('ID bình luận phải là ObjectId hợp lệ'),
];

export const deleteComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { id } = req.params;

  const comment = await Comment.findById(id);
  if (!comment) {
    return res.status(404).json({ message: 'Bình luận không tồn tại' });
  }

  if (comment.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này' });
  }

  comment.status = 'archived';
  const updatedComment = await comment.save();

  await Comment.updateMany(
    { parentId: id, status: 'active' },
    { status: 'archived' }
  );

  res.status(200).json({ message: 'Xóa bình luận thành công', comment: updatedComment });
});

/* =========================
   GET COMMENTS (ALL or BY TABLE)
========================= */
export const getCommentsValidation = [
  query('tableId').optional().isMongoId().withMessage('ID bàn không hợp lệ'),
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

export const getComments: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { tableId, page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  const filter: any = {
    status: 'active',
    parentId: { $exists: false },
  };
  if (tableId) {
    filter.tableId = tableId;
  }

  const comments = await Comment.find(filter)
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum)
    .lean();

  const commentIds = comments.map((comment) => comment._id);
  const replies = await Comment.find({
    parentId: { $in: commentIds },
    status: 'active',
  })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();

  const commentsWithReplies = comments.map((comment) => ({
    ...comment,
    replies: replies.filter((reply) => reply.parentId.toString() === comment._id.toString()),
  }));

  const totalComments = await Comment.countDocuments(filter);

  res.status(200).json({
    message: 'Lấy danh sách bình luận thành công',
    comments: commentsWithReplies,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: totalComments,
      totalPages: Math.ceil(totalComments / limitNum),
    },
  });
});
