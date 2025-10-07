import express from 'express';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';
import {
 
} from '../../controllers/admin/bookingController';

const router = express.Router();



export default router;