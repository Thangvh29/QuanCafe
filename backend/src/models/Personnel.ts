import mongoose, { Document, Schema } from 'mongoose';

interface INote {
  date: Date;
  type: 'error' | 'reward';
  description: string;
}

interface IAttendance {
  date: Date;
  status: 'present' | 'absent' | 'late';
}

interface IPersonnel extends Document {
  name: string;
  hireDate: Date;
  attendance: IAttendance[];
  shift: string;
  resignationDate?: Date;
  role: string;
  isActive: boolean;
  salary?: number;
  notes: INote[];
}

const noteSchema = new Schema<INote>({
  date: { type: Date, required: true, default: Date.now },
  type: { type: String, enum: ['error', 'reward'], required: true },
  description: { type: String, required: true }
}, { _id: false });

const attendanceSchema = new Schema<IAttendance>({
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late'], required: true }
}, { _id: false });

const personnelSchema = new Schema<IPersonnel>({
  name: { type: String, required: true },
  hireDate: { type: Date, required: true },
  attendance: [attendanceSchema],
  shift: { type: String, enum: ['morning', 'afternoon', 'night'], default: 'morning' },
  resignationDate: { type: Date },
  role: { type: String, enum: ['waiter', 'chef', 'manager'], default: 'waiter' },
  isActive: { type: Boolean, default: true },
  salary: { type: Number, min: 0 },
  notes: [noteSchema]
}, { timestamps: true });

export default mongoose.model<IPersonnel>('Personnel', personnelSchema);