import { RequestHandler } from "express";
import { schedule } from 'node-cron';
import { Request, response } from "express";
import Ship,{ShipStatus} from '../../models/Ship';
import Order from '../../models/Order';
import MenuItem  from "../../models/MenuItem";

//lấy danh sách tất cá các đơn giao hàng hoặc đơn hôm nay
export const getShippings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    try {
        const isToday = req.path.includes('/today');
        const query = isToday ? {
            shippingTime: {
              $gte: new Date(new Date().setHours(0, 0, 0, 0)),
              $lt: new Date(new Date().setHours(24, 0, 0, 0)),
            },
          }
        : {};
        res.status(200).json(shippings);
    } catch (error) {
        
    }
};