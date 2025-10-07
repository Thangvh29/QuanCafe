import { RequestHandler } from "express";
import { schedule } from 'node-cron';
import { Request, response } from "express";
import Ship,{ShipStatus} from '../../models/Ship';
import Order from '../../models/Order';
import MenuItem  from "../../models/MenuItem";

//lấy danh sách tất cá các đơn giao hàng hoặc đơn hôm nay
export const getShippings: RequestHandler = async (req: Request, res: Response): Promise<void> => {
    try {
        const ships = await Ship.find();
        res.status(200).json(ships);
    } catch (error) {
        res.status(500).json({ message: "Lỗi khi lấy danh sách đơn giao hàng" });
    }
};