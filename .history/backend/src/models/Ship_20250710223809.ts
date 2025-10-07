import mongoose, { Document, Schema } from 'mongoose';

export enum ShipStatus {
  ACCEPTED = 'accepted',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  DELIVERING = 'delivering',
  SUCCESS = 'success',
  FAILED = 'failed'
}

interface IShip extends Document {
  shippingTime: Date;
  address: string;
  phoneNumber: string;
  status: ShipStatus; 
  orderId: Schema.Types.ObjectId;
  deliveryPerson?: Schema.Types.ObjectId;
  estimatedDeliveryTime?: Date;
}

const shipSchema = new Schema<IShip>({
  shippingTime: { type: Date, required: true, default: Date.now },
  address: { type: String, required: true },
  phoneNumber: { type: String, required: true, match: /^\+?([0-9]{10,12})$/ },
  status: { type: String, enum: Object.values(ShipStatus), default: ShipStatus.ACCEPTED },
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  deliveryPerson: { type: Schema.Types.ObjectId, ref: 'Personnel' },
  estimatedDeliveryTime: { type: Date }
}, { timestamps: true });

export default mongoose.model<IShip>('Ship', shipSchema);