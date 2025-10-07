import mongoose, { Document, Schema, Types } from 'mongoose';

interface IBooking extends Document {
  userId: Types.ObjectId;
  tableId: Types.ObjectId;
  seatCount: number;
  numberOfPeople: number;
  bookingDateTime: Date;
  endBookingDateTime: Date; // 🔹 Thêm giờ về
  arrivalTime: Date | null;
  customerName: string;
  phoneNumber: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}

const bookingSchema = new Schema<IBooking>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tableId: { type: Schema.Types.ObjectId, ref: 'Table', required: true },
    seatCount: { type: Number, required: true, min: 1 },
    numberOfPeople: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: function (v: number) {
          return v <= this.seatCount;
        },
        message: 'Number of people cannot exceed seat count',
      },
    },
    bookingDateTime: { type: Date, required: true },
    endBookingDateTime: { type: Date, required: true }, // 🔹 Bắt buộc
    arrivalTime: { type: Date },
    customerName: { type: String, required: true },
    phoneNumber: {
      type: String,
      required: true,
      match: /^(\+?[0-9]{1,4})?[0-9]{9,12}$/,
      message: 'Số điện thoại không hợp lệ',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.model<IBooking>('Booking', bookingSchema);
