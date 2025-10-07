import { RequestHandler } from 'express';
import Order from '../../models/Order';
import Ship from '../../models/Ship';
import Booking from '../../models/Booking';

// Đặt món theo số bàn (QR)
export const createOrderForTable: RequestHandler = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const { customerName, items, totalAmount } = req.body;
    if (!tableNumber || !customerName || !items || !totalAmount) {
      res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
      return;
    }

    const order = new Order({
      tableNumber: parseInt(tableNumber),
      customerName,
      orderTime: new Date(),
      items: items.map((item: any) => ({ item: item.id, quantity: item.quantity })),
      totalAmount,
      status: 'pending',
      paymentStatus: 'pending',
    });
    await order.save();

    res.status(201).json({ message: 'Đơn hàng đã được tạo', orderId: order._id });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo đơn hàng', error: (error as Error).message });
  }
};

// Đặt bàn
export const createBooking: RequestHandler = async (req, res) => {
  try {
    const { customerName, phoneNumber, tableNumber, numberOfPeople, bookingDateTime } = req.body;
    if (!customerName || !phoneNumber || !tableNumber || !numberOfPeople || !bookingDateTime) {
      res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
      return;
    }

    const booking = new Booking({
      customerName,
      phoneNumber,
      tableNumber,
      seatCount: numberOfPeople,
      numberOfPeople,
      bookingDateTime: new Date(bookingDateTime),
      status: 'pending',
    });
    await booking.save();

    res.status(201).json({ message: 'Đặt bàn thành công', bookingId: booking._id });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi đặt bàn', error: (error as Error).message });
  }
};

// Gọi ship
export const createShipOrder: RequestHandler = async (req, res) => {
  try {
    const { customerName, phoneNumber, address, shippingTime, items, totalAmount } = req.body;
    if (!customerName || !phoneNumber || !address || !items || !totalAmount || !shippingTime) {
      res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
      return;
    }

    const order = new Order({
      customerName,
      orderTime: new Date(),
      items: items.map((item: any) => ({ item: item.id, quantity: item.quantity })),
      totalAmount,
      status: 'pending',
      paymentStatus: 'pending',
    });
    await order.save();

    const ship = new Ship({
      shippingTime: new Date(shippingTime),
      address,
      phoneNumber,
      status: 'accepted',
      orderId: order._id,
    });
    await ship.save();

    res.status(201).json({ message: 'Đơn hàng và giao hàng đã được tạo', orderId: order._id });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo đơn hàng và giao hàng', error: (error as Error).message });
  }
};