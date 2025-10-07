import mongoose, { Document, Schema } from 'mongoose';

interface IComment extends Document {
  content: string;
  user: Schema.Types.ObjectId;
  rating: number;
  createdAt: Date;
  status: 'active' | 'archived';
}

const commentSchema = new Schema<IComment>({
  content: { type: String, required: true, trim: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
}, { timestamps: true });

export default mongoose.model<IComment>('Comment', commentSchema);