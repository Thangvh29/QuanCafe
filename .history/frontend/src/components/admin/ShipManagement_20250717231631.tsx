import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import axios from 'axios';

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
  tableNumber?: number;
  items: { item: MenuItem; quantity: number }[];
}

interface Shipping {
  _id: string;
  shippingTime: string;
  address: string;
  phoneNumber: string;
  status: 'accepted' | 'assigned' | 'in_progress' | 'delivering' | 'success' | 'failed';
  orderId: Order;
}

interface ShipManagementProps {
  isHistory?: boolean;
  onAction: () => void;
  shippings: Shipping[];
}

const ShipManagement: React.FC<ShipManagementProps> = ({ isHistory = false, onAction, shippings }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Log shippings để debug
  console.log('Shippings data:', shippings);

  const filteredShippings = shippings.filter(
    (shipping) =>
      (shipping.orderId.customerName.toLowerCase().includes(search.toLowerCase()) ||
        (shipping.orderId.tableNumber?.toString().includes(search) ?? false)) &&
      (statusFilter ? shipping.status === statusFilter : true)
  );

  const paginatedShippings = filteredShippings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleStatusChange = async (shipId: string, status: Shipping['status']) => {
    try {
      console.log('handleStatusChange:', { shipId, status, token: localStorage.getItem('token') });
      await axios.put(
        `/api/admin/ship/ship/${shipId}`,
        { status },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success(`Cập nhật trạng thái đơn hàng thành ${status}`);
      onAction();
    } catch (error: any) {
      console.error('Error updating ship status:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    }
  };

  // Hình ảnh mặc định
  const fallbackImage = '/images/placeholder.jpg';

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">
        {isHistory ? 'Lịch sử đơn giao hàng' : 'Quản lý đơn giao hàng'}
      </h2>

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
          <option value="failed">Đã hủy</option>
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
              <th className="p-3 border-b">Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedShippings.length > 0 ? (
              paginatedShippings.map((shipping) => (
                <tr key={shipping._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{shipping.orderId.tableNumber ?? 'N/A'}</td>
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
                          src={item.item.image || fallbackImage}
                          alt={item.item.name}
                          className="w-8 h-8 object-cover rounded mr-2"
                          onError={(e) => {
                            console.error(`Failed to load image: ${item.item.image}`);
                            e.currentTarget.src = fallbackImage;
                          }}
                        />
                        <span>{item.item.name} (x{item.quantity})</span>
                      </div>
                    ))}
                  </td>
                  <td className="p-3 border-b capitalize">{shipping.status}</td>
                  <td className="p-3 border-b">
                    <select
                      value={shipping.status}
                      onChange={(e) => handleStatusChange(shipping._id, e.target.value as Shipping['status'])}
                      className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      disabled={shipping.status === 'success' || shipping.status === 'failed'}
                    >
                      <option value="accepted">Đã nhận</option>
                      <option value="assigned">Đã duyệt</option>
                      <option value="in_progress">Đang làm</option>
                      <option value="delivering">Đang giao</option>
                      <option value="success">Thành công</option>
                      <option value="failed">Đã hủy</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="p-3 text-center text-gray-500 border-b">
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

export default ShipManagement;