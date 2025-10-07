import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface MenuItem {
  _id: string;
  name: string;
  image: string;
  description: string;
  type: string;
}

interface Order {
  _id: string;
  customerName: string;
  tableNumber: number;
  items: { item: MenuItem; quantity: number }[];
}

interface Shipping {
  _id: string;
  shippingTime: string;
  address: string;
  phoneNumber: string;
  status: string;
  orderId: Order;
}

interface ShipHistoryProps {
  isHistory?: boolean;
  onAction: () => void;
}

const ShipHistory: React.FC<ShipHistoryProps> = ({ isHistory = true, onAction }) => {
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axios.get(`/api/admin/ship/history?page=${currentPage}&limit=${itemsPerPage}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
        setShippings(response.data.shippings || []);
        setLoading(false);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Lỗi khi tải lịch sử đơn giao hàng');
        setLoading(false);
      }
    };
    fetchHistory();
  }, [currentPage]);

  const filteredShippings = shippings.filter(
    (shipping) =>
      (shipping.orderId.customerName.toLowerCase().includes(search.toLowerCase()) ||
        shipping.orderId.tableNumber.toString().includes(search)) &&
      (statusFilter ? shipping.status === statusFilter : true)
  );

  const paginatedShippings = filteredShippings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mx-auto"></div>
        <p className="mt-2 text-gray-700">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Lịch sử đơn giao hàng</h2>

      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên khách hoặc số bàn"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="accepted">Đã nhận</option>
          <option value="assigned">Đã duyệt</option>
          <option value="in_progress">Đang làm</option>
          <option value="delivering">Đang giao</option>
          <option value="success">Thành công</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Số Bàn</th>
              <th className="p-3 border-b">Tên Khách</th>
              <th className="p-3 border-b">SĐT</th>
              <th className="p-3 border-b">Địa chỉ</th>
              <th className="p-3 border-b">Thời Gian Giao</th>
              <th className="p-3 border-b">Món Ăn</th>
              <th className="p-3 border-b">Trạng Thái</th>
            </tr>
          </thead>
          <tbody>
            {paginatedShippings.length > 0 ? (
              paginatedShippings.map((shipping) => (
                <tr key={shipping._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{shipping.orderId.tableNumber}</td>
                  <td className="p-3 border-b">{shipping.orderId.customerName}</td>
                  <td className="p-3 border-b">{shipping.phoneNumber}</td>
                  <td className="p-3 border-b">{shipping.address}</td>
                  <td className="p-3 border-b">
                    {format(new Date(shipping.shippingTime), 'dd/MM/yyyy HH:mm', { locale: vi })}
                  </td>
                  <td className="p-3 border-b">
                    {shipping.orderId.items.map((item, index) => (
                      <div key={index} className="flex items-center">
                        <img
                          src={item.item.image}
                          alt={item.item.name}
                          className="w-8 h-8 object-cover rounded mr-2"
                          onError={(e) => console.error(`Failed to load image: ${item.item.image}`)}
                        />
                        <span>{item.item.name} (x{item.quantity})</span>
                      </div>
                    ))}
                  </td>
                  <td className="p-3 border-b capitalize">{shipping.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-3 text-center text-gray-500 border-b">
                  Không có đơn giao hàng để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center gap-2 mt-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Trước
        </button>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage * itemsPerPage >= filteredShippings.length}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export default ShipHistory;