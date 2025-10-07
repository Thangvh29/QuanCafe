import { RequestHandler } from 'express';
import { Request, Response } from 'express';
import Order from '../../models/Order';
import Ship from '../../models/Ship';
import Booking from '../../models/Booking';
import Voucher from '../../models/Voucher';
import User from '../../models/User';

export const getSummary: RequestHandler = async (req: Request, res: Response) => {
  try {
    // Đếm tổng số đơn hàng, đơn giao hàng, đặt bàn, voucher
    const totalOrders = await Order.countDocuments();
    const totalShippings = await Ship.countDocuments();
    const totalBookings = await Booking.countDocuments();
    const totalVouchers = await Voucher.countDocuments();

    // Tính tổng thu nhập từ đơn hàng (tổng totalAmount)
    const revenueResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
        },
      },
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Đếm tổng số người dùng
    const totalUsers = await User.countDocuments();

    // Lấy 5 đơn hàng gần nhất
    const recentOrders = await Order.find()
      .select('customerName totalAmount status')
      .sort({ orderTime: -1 })
      .limit(5)
      .lean();

    // Lấy 5 đơn giao hàng gần nhất
    const recentShippings = await Ship.find()
      .populate({
        path: 'orderId',
        select: 'customerName',
      })
      .select('status shippingTime')
      .sort({ shippingTime: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      totalOrders,
      totalShippings,
      totalBookings,
      totalVouchers,
      totalRevenue,
      totalUsers,
      recentOrders,
      recentShippings,
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi lấy dữ liệu tổng quan', error: (error as Error).message });
  }
};