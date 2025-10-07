import mongoose, { Document, Schema } from 'mongoose';

interface IComment extends Document {
  content: string;
  user?: Schema.Types.ObjectId;
  guestName?: string;
  guestEmail?: string;
  createdAt: Date;
  status: 'active' | 'archived';
}

const commentSchema = new Schema<IComment>({
  content: { type: String, required: true, trim: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  guestName: { type: String, required: false },
  guestEmail: { type: String, required: false },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'archived'], default: 'active' },
}, { timestamps: true });

// Validate: Phải có user hoặc guestName/guestEmail
commentSchema.pre('validate', function (next) {
  if (!this.user && !this.guestName && !this.guestEmail) {
    next(new Error('Phải cung cấp user hoặc guestName/guestEmail'));
  }
  next();
});

export default mongoose.model<IComment>('Comment', commentSchema);