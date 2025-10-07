import mongoose, {Document,Schema} from "mongoose";

interface IAttendance {
    date: Date;
    status: 'present' | 'absent' | 'late';
}

interface IPersonnel extends Document {
    name: string;
    position: string;
    department: string;
    email: string;
    phone?: string;
    attendance: IAttendance[];
}