import mongoose, { Document, Schema } from 'mongoose';

interface IComment extends Document {
  content: string;
  user: Schema.Types.ObjectId;
  tableId: Schema.Types.ObjectId;
  rating: number;
  createdAt: Date;
  status: 'active' | 'archived';
  parentId?: Schema.Types.ObjectId;
  likes: Schema.Types.ObjectId[];
  dislikes: Schema.Types.ObjectId[];
}

const commentSchema = new Schema<IComment>({
  content: { type: String, required: true, trim: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tableId: { type: Schema.Types.ObjectId, ref: 'Table', required: false, default: null },

  rating: { type: Number, required: true, min: 1, max: 5 },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
  parentId: { type: Schema.Types.ObjectId, ref: 'Comment' },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User', default: [] }],
  dislikes: [{ type: Schema.Types.ObjectId, ref: 'User', default: [] }],
}, { timestamps: true });

export default mongoose.model<IComment>('Comment', commentSchema);