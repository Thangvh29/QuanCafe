import { Router } from 'express';
import { createOrderForTable, createBooking, createShipOrder } from '../../controllers/guest/guestController'; // Giả định controller

const router = Router();

// Routes cho guest (không yêu cầu đăng nhập)
router.post('/order/:tableNumber', createOrderForTable); // Đặt món theo số bàn (QR)
router.post('/book', createBooking); // Đặt bàn
router.post('/ship', createShipOrder); // Gọi ship

export default router;