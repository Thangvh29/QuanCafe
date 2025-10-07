
import { RequestHandler } from 'express';
import { Request, Response } from 'express';
import MenuItem from '../../models/MenuItem';

export const getMenuItems: RequestHandler = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('Fetching menu items from /api/admin/menu');
    const menuItems = await MenuItem.find()
      .select('_id name price description type')
      .sort({ name: 1 })
      .lean();
    console.log(`Found ${menuItems.length} menu items`);
    res.status(200).json({ menuItems });
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách món ăn', error: (error as Error).message });
  }
};