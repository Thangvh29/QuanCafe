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

// Validation cho tạo comment
export const createCommentValidation = [
  body('content').notEmpty().withMessage('Nội dung bình luận không được để trống').trim(),
  body('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Điểm đánh giá phải từ 1 đến 5 sao'),
];

// Tạo comment mới
export const createComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('createComment - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { content, tableId, rating } = req.body;

  const comment = new Comment({
    content,
    user: req.user._id,
    tableId,
    rating,
    status: 'active',
    likes: [],
    dislikes: [],
  });

  const savedComment = await comment.save();
  console.log('createComment - Saved comment:', savedComment);

  res.status(201).json({ message: 'Bình luận đã được tạo', comment: savedComment });
});

// Validation cho đánh giá sao
export const rateTableValidation = [
  body('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Điểm đánh giá phải từ 1 đến 5 sao'),
];

// Đánh giá sao cho bàn
export const rateTable: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('rateTable - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { tableId, rating } = req.body;

  // Kiểm tra xem người dùng đã đánh giá bàn này chưa
  const existingRating = await Comment.findOne({
    user: req.user._id,
    tableId,
    status: 'active',
    parentId: { $exists: false }, // Chỉ kiểm tra comment gốc, không phải reply
  });

  if (existingRating) {
    res.status(400).json({ message: 'Bạn đã đánh giá bàn này trước đó' });
    return;
  }

  const ratingComment = new Comment({
    content: '', // Nội dung trống cho đánh giá sao
    user: req.user._id,
    tableId,
    rating,
    status: 'active',
    likes: [],
    dislikes: [],
  });

  const savedRating = await ratingComment.save();
  console.log('rateTable - Saved rating:', savedRating);

  res.status(201).json({ message: 'Đánh giá sao thành công', rating: savedRating });
});

// Validation cho trả lời comment
export const replyCommentValidation = [
  body('content').notEmpty().withMessage('Nội dung trả lời không được để trống').trim(),
  body('parentId').isMongoId().withMessage('ID bình luận cha phải là ObjectId hợp lệ'),
];

// Trả lời comment
export const replyComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('replyComment - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { content, parentId } = req.body;

  const parentComment = await Comment.findById(parentId);
  if (!parentComment) {
    res.status(404).json({ message: 'Bình luận cha không tồn tại' });
    return;
  }

  const reply = new Comment({
    content,
    user: req.user._id,
    tableId: parentComment.tableId,
    rating: parentComment.rating,
    parentId,
    status: 'active',
    likes: [],
    dislikes: [],
  });

  const savedReply = await reply.save();
  console.log('replyComment - Saved reply:', savedReply);

  res.status(201).json({ message: 'Trả lời bình luận thành công', comment: savedReply });
});

// Validation cho like/dislike comment
export const likeDislikeCommentValidation = [
  param('id').isMongoId().withMessage('ID bình luận phải là ObjectId hợp lệ'),
  body('action').isIn(['like', 'dislike']).withMessage('Hành động phải là "like" hoặc "dislike"'),
];

// Like hoặc dislike comment
export const likeDislikeComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('likeDislikeComment - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { id } = req.params;
  const { action } = req.body;

  const comment = await Comment.findById(id);
  if (!comment) {
    res.status(404).json({ message: 'Bình luận không tồn tại' });
    return;
  }

  if (comment.status !== 'active') {
    res.status(400).json({ message: 'Không thể tương tác với bình luận đã bị lưu trữ' });
    return;
  }

  const userId = req.user._id.toString();
  const likes = comment.likes.map((id: mongoose.Schema.Types.ObjectId) => id.toString());
  const dislikes = comment.dislikes.map((id: mongoose.Schema.Types.ObjectId) => id.toString());

  if (action === 'like') {
    if (likes.includes(userId)) {
      // Xóa like nếu đã like trước đó
      comment.likes = comment.likes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    } else {
      // Thêm like và xóa dislike nếu có
      comment.likes.push(req.user._id);
      comment.dislikes = comment.dislikes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    }
  } else if (action === 'dislike') {
    if (dislikes.includes(userId)) {
      // Xóa dislike nếu đã dislike trước đó
      comment.dislikes = comment.dislikes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    } else {
      // Thêm dislike và xóa like nếu có
      comment.dislikes.push(req.user._id);
      comment.likes = comment.likes.filter((id: mongoose.Schema.Types.ObjectId) => id.toString() !== userId);
    }
  }

  const updatedComment = await comment.save();
  console.log('likeDislikeComment - Updated comment:', updatedComment);

  res.status(200).json({ message: `${action === 'like' ? 'Like' : 'Dislike'} thành công`, comment: updatedComment });
});

// Validation cho xóa comment
export const deleteCommentValidation = [
  param('id').isMongoId().withMessage('ID bình luận phải là ObjectId hợp lệ'),
];

// Xóa comment của bản thân
export const deleteComment: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('deleteComment - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { id } = req.params;

  const comment = await Comment.findById(id);
  if (!comment) {
    res.status(404).json({ message: 'Bình luận không tồn tại' });
    return;
  }

  if (comment.user.toString() !== req.user._id.toString()) {
    res.status(403).json({ message: 'Bạn không có quyền xóa bình luận này' });
    return;
  }

  // Đánh dấu comment là archived thay vì xóa vật lý
  comment.status = 'archived';
  const updatedComment = await comment.save();
  console.log('deleteComment - Archived comment:', updatedComment);

  // Cập nhật trạng thái của các comment con (nếu có)
  await Comment.updateMany(
    { parentId: id, status: 'active' },
    { status: 'archived' }
  );

  res.status(200).json({ message: 'Xóa bình luận thành công', comment: updatedComment });
});

// Validation cho lấy danh sách bình luận theo bàn
export const getCommentsByTableValidation = [
  query('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  query('page').optional().isInt({ min: 1 }).withMessage('Trang phải là số nguyên dương'),
  query('limit').optional().isInt({ min: 1 }).withMessage('Giới hạn phải là số nguyên dương'),
];

// Lấy tất cả bình luận theo bàn
export const getCommentsByTable: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { tableId, page = '1', limit = '10' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  // Lấy các bình luận gốc (không có parentId) và populate thông tin user
  const comments = await Comment.find({
    tableId,
    status: 'active',
    parentId: { $exists: false },
  })
    .populate('user', 'name avatar') // Populate tên và ảnh đại diện của người dùng
    .sort({ createdAt: -1 }) // Sắp xếp theo thời gian tạo, mới nhất trước
    .skip(skip)
    .limit(limitNum)
    .lean();

  // Lấy các phản hồi cho từng bình luận gốc
  const commentIds = comments.map((comment) => comment._id);
  const replies = await Comment.find({
    parentId: { $in: commentIds },
    status: 'active',
  })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();

  // Gộp phản hồi vào bình luận gốc
  const commentsWithReplies = comments.map((comment) => ({
    ...comment,
    replies: replies.filter((reply) => reply.parentId.toString() === comment._id.toString()),
  }));

  // Đếm tổng số bình luận gốc để tính phân trang
  const totalComments = await Comment.countDocuments({
    tableId,
    status: 'active',
    parentId: { $exists: false },
  });

  console.log(`getCommentsByTable - Fetched ${commentsWithReplies.length} comments for table ${tableId}`);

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