import mongoose, { Document, Schema } from 'mongoose';

interface IMenuItem extends Document {
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
  price: number;
  subtype: string; // Added subtype to match usage
}

const menuItemSchema = new Schema<IMenuItem>({
  name: { type: String, required: true },
  image: { type: String, required: false, default: '' },
  description: { type: String, required: true },
  type: { type: String, enum: ['beverage', 'topping', 'food'], required: true },
  price: { type: Number, required: true, min: 0 },
  subtype: { type: String, required: true }, // Added to match frontend/backend
});

export default mongoose.model<IMenuItem>('MenuItem', menuItemSchema);