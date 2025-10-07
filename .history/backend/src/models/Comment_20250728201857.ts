import { Schema, model, Document } from 'mongoose';

export interface IComment extends Document {
  userId: string;
  content: string;
  rating?: number;
  targetId?: string;
  targetType?: 'order' | 'menuItem' | 'general';
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    targetId: { type: Schema.Types.ObjectId, refPath: 'targetType' },
    targetType: { type: String, enum: ['order', 'menuItem', 'general'] },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index để tối ưu tìm kiếm bình luận hôm nay và lịch sử
CommentSchema.index({ createdAt: -1 });
CommentSchema.index({ userId: 1, createdAt: -1 });
CommentSchema.index({ targetId: 1, targetType: 1, isDeleted: 1 });

export default model<IComment>('Comment', CommentSchema);