import express from 'express';
import {adminOnly} from '../../middlewares/adminOnly';
import {protect} from '../../middlewares/protect';
import { getMenu, addMenuItem, updateMenuItem, deleteMenuItem, getOrders, updateOrderStatus, updateOrder } from '../../controllers/admin/orderController';

const router = express.Router();