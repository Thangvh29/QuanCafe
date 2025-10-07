import mongoose, { Document, Schema } from 'mongoose';

interface IMenuItem extends Document {
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
  price: number;
}

const menuItemSchema = new Schema<IMenuItem>({
  name: { type: String, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['beverage', 'topping', 'food'], required: true },
  price: { type: Number, required: true, min: 0 },
});

export default mongoose.model<IMenuItem>('MenuItem', menuItemSchema);