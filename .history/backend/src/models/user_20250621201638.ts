import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  address?: string;
  avatar?: string;
  googleId?: string;
  facebookId?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String },
  phone: { type: String, match: /^[0-9]{10}$/ },
  address: { type: String },
  avatar: { type: String },
  googleId: { type: String },
  facebookId: { type: String },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date }
}, {
  timestamps: true
});

export default model<IUser>('User', UserSchema);
