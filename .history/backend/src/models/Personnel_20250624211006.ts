import mongoose, {Document,Schema} from "mongoose";

interface IAttendance {
    date: Date;
    status: 'present' | 'absent' | 'late';
}

interface IPersonnel extends Document {
    name: string;
    hireDate: Date;
    attendance: IAttendance[];
    shift: string;
    role: string;
    resignationDate: Date;
    isActive: boolean;
    salary?: number;
}