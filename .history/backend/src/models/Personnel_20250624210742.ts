import mongoose, {Document,Schema} from "mongoose";

interface IAttendance {
    date: Date;
    status: 'present' | 'absent' | 'late';
}

