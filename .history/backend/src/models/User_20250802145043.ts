import { Schema, model, Document } from 'mongoose';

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
  createdAt: Date; // Thêm trường createdAt
  updatedAt: Date; // Thêm trường updatedAt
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
  },
  { timestamps: true }
);

export default model<IUser>('User', UserSchema);