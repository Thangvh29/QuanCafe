import { Schema, model, Document, Types } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  googleId?: string;
  facebookId?: string;
  role: 'admin' | 'user' | 'guest';
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdBy?: string;
  avatar?: string;
  address?: string;
  vouchers?: Types.ObjectId[]; // thêm đây
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, unique: true, sparse: true },
    password: { type: String },
    googleId: { type: String },
    facebookId: { type: String },
    role: { type: String, enum: ['admin', 'user', 'guest'], default: 'user' },
    passwordResetToken: { type: String },
    passwordResetExpires: { type: Date },
    createdBy: { type: String, ref: 'User' },
    avatar: { type: String, default: '' },
    address: { type: String, default: '' },
    
    // Mảng voucher đã lưu
    vouchers: [
      { type: Schema.Types.ObjectId, ref: 'Voucher' }
    ],
  },
  { timestamps: true }
);

export default model<IUser>('User', UserSchema);
