import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Select, Button, Spinner } from '../CommonComponents';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
  subtype: string;
}

interface OrderItem {
  item: string;
  quantity: number;
}

interface Order {
  _id?: string;
  tableNumber: number | null;
  customerName: string;
  orderTime: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

interface OrderHistoryProps {
  menuItems: MenuItem[];
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ menuItems }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/api/admin/order/orders/history', {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        console.log('Fetching orders:', response.data);
        setOrders(response.data.orders || []);
      } catch (error) {
        console.error('Error fetching history orders:', error);
        toast.error('Lỗi khi lấy lịch sử đơn hàng. Vui lòng thử lại.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getItemNames = (items: OrderItem[]) =>
    items
      .map((i) => `${menuItems.find((m) => m._id === i.item)?.name || 'Unknown'} (x${i.quantity})`)
      .join(', ');

  const filteredOrders = orders.filter(
    (order) =>
      (order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        (order.tableNumber?.toString() || '').includes(search)) &&
      (statusFilter ? order.status === statusFilter : true)
  );

  console.log('Filtered orders:', filteredOrders);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Lịch sử đơn hàng</h2>
      {isLoading && <Spinner className="absolute inset-0 m-auto" />}
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <Input
          type="text"
          placeholder="Tìm kiếm theo tên khách hàng hoặc bàn số"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64"
          disabled={isLoading}
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64"
          disabled={isLoading}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Đang chờ</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Hủy</option>
        </Select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Bàn số</th>
              <th className="p-3 border-b">Khách hàng</th>
              <th className="p-3 border-b">Thời gian</th>
              <th className="p-3 border-b">Món</th>
              <th className="p-3 border-b">Tổng tiền</th>
              <th className="p-3 border-b">Trạng thái</th>
              <th className="p-3 border-b">Thanh toán</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders && paginatedOrders.length > 0 ? (
              paginatedOrders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{order.tableNumber ?? 'Không có'}</td>
                  <td className="p-3 border-b">{order.customerName}</td>
                  <td className="p-3 border-b">
                    {format(new Date(order.orderTime), 'dd/MM/yyyy HH:mm', { locale: vi })}
                  </td>
                  <td className="p-3 border-b">{getItemNames(order.items)}</td>
                  <td className="p-3 border-b text-red-600 font-semibold">
                    {order.totalAmount.toLocaleString()} VNĐ
                  </td>
                  <td className="p-3 border-b capitalize">{order.status}</td>
                  <td className="p-3 border-b capitalize">{order.paymentStatus}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-3 text-center text-gray-500 border-b">
                  Không có đơn hàng để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-center gap-2 mt-4">
        <Button
          variant="secondary"
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1 || isLoading}
        >
          Trước
        </Button>
        <Button
          variant="secondary"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage * itemsPerPage >= (filteredOrders?.length || 0) || isLoading}
        >
          Sau
        </Button>
      </div>
    </div>
  );
};

export default OrderHistory;