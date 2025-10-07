```ts
import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string; // Thêm trường phone
  password?: string;
  googleId?: string;
  facebookId?: string;
  role: 'admin' | 'user' | 'guest';
  passwordResetToken?: string;
  passwordResetExpires?: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, unique: true, sparse: true }, // sparse: true để cho phép nhiều null
  password: { type: String },
  googleId: { type: String },
  facebookId: { type: String },
  role: { type: String, enum: ['admin', 'user', 'guest'], default: 'user' },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date }
}, { timestamps: true });

export default model<IUser>('User', UserSchema);
```