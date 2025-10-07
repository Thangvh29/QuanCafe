import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface SummaryData {
  totalOrders: number;
  totalShippings: number;
  totalBookings: number;
  totalVouchers: number;
  totalRevenue: number;
  totalUsers: number;
  recentOrders: Array<{
    _id: string;
    customerName: string;
    totalAmount: number;
    status: string;
  }>;
  recentShippings: Array<{
    _id: string;
    orderId: { customerName: string };
    status: string;
    shippingTime: string;
  }>;
}

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<SummaryData>({
    totalOrders: 0,
    totalShippings: 0,
    totalBookings: 0,
    totalVouchers: 0,
    totalRevenue: 0,
    totalUsers: 0,
    recentOrders: [],
    recentShippings: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/admin/dashboard/summary', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
        setSummary(response.data);
      } catch (error) {
        toast.error('Lỗi khi tải dữ liệu tổng quan');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Tổng Quan</h1>

      {/* Thẻ thống kê */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-700">Tổng Đơn Hàng</h2>
          <p className="text-2xl font-bold text-amber-600">{loading ? 'Đang tải...' : summary.totalOrders}</p>
          <Link to="/order" className="text-amber-600 hover:underline">Xem chi tiết</Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-700">Tổng Đơn Giao Hàng</h2>
          <p className="text-2xl font-bold text-amber-600">{loading ? 'Đang tải...' : summary.totalShippings}</p>
          <Link to="/ship" className="text-amber-600 hover:underline">Xem chi tiết</Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-700">Tổng Đặt Bàn</h2>
          <p className="text-2xl font-bold text-amber-600">{loading ? 'Đang tải...' : summary.totalBookings}</p>
          <Link to="/booking" className="text-amber-600 hover:underline">Xem chi tiết</Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-700">Tổng Voucher</h2>
          <p className="text-2xl font-bold text-amber-600">{loading ? 'Đang tải...' : summary.totalVouchers}</p>
          <Link to="/voucher" className="text-amber-600 hover:underline">Xem chi tiết</Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-700">Tổng Thu Nhập</h2>
          <p className="text-2xl font-bold text-amber-600">{loading ? 'Đang tải...' : `${summary.totalRevenue.toLocaleString('vi-VN')}đ`}</p>
          <Link to="/order" className="text-amber-600 hover:underline">Xem chi tiết</Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
        >
          <h2 className="text-lg font-semibold text-gray-700">Số Người Sử Dụng Web</h2>
          <p className="text-2xl font-bold text-amber-600">{loading ? 'Đang tải...' : summary.totalUsers}</p>
          <Link to="/user" className="text-amber-600 hover:underline">Xem chi tiết</Link>
        </motion.div>
      </div>

      {/* Danh sách gần đây */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Đơn Hàng Gần Đây</h2>
          {loading ? (
            <p>Đang tải...</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-600">
                  <th className="p-2">Khách Hàng</th>
                  <th className="p-2">Tổng Tiền</th>
                  <th className="p-2">Trạng Thái</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentOrders.map((order) => (
                  <tr key={order._id} className="border-t">
                    <td className="p-2">{order.customerName}</td>
                    <td className="p-2">{order.totalAmount.toLocaleString('vi-VN')}đ</td>
                    <td className="p-2">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Đơn Giao Hàng Gần Đây</h2>
          {loading ? (
            <p>Đang tải...</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-600">
                  <th className="p-2">Khách Hàng</th>
                  <th className="p-2">Thời Gian</th>
                  <th className="p-2">Trạng Thái</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentShippings.map((ship) => (
                  <tr key={ship._id} className="border-t">
                    <td className="p-2">{ship.orderId.customerName}</td>
                    <td className="p-2">{new Date(ship.shippingTime).toLocaleString('vi-VN')}</td>
                    <td className="p-2">{ship.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;