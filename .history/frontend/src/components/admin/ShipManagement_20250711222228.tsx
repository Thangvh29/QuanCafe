import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import ShippingActions from './ShippingActions';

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
  status: 'accepted' | 'assigned' | 'in_progress' | 'delivering' | 'success' | 'cancelled';
  orderId: Order;
}

interface OrderOption {
  _id: string;
  customerName: string;
  tableNumber: number;
}

interface ShipManagementProps {
  isHistory?: boolean;
  onAction: () => void;
}

const ShipManagement: React.FC<ShipManagementProps> = ({ isHistory = false, onAction }) => {
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [formData, setFormData] = useState({
    orderId: '',
    address: '',
    phoneNumber: '',
    shippingTime: new Date().toISOString().slice(0, 16),
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const endpoint = isHistory ? '/api/admin/ship/history' : '/api/admin/ship/today';
        const [shippingsResponse, ordersResponse] = await Promise.all([
          axios.get(`${endpoint}?page=${currentPage}&limit=${itemsPerPage}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            withCredentials: true,
          }),
          axios.get('/api/admin/order', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            withCredentials: true,
          }),
        ]);
        setShippings(shippingsResponse.data.shippings || []);
        setOrders(ordersResponse.data.orders || []);
        setLoading(false);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Lỗi khi tải dữ liệu');
        setLoading(false);
      }
    };
    fetchData();
  }, [isHistory, currentPage]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.orderId || !formData.address || !formData.phoneNumber || !formData.shippingTime) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }
    if (!/^\+?([0-9]{10,12})$/.test(formData.phoneNumber)) {
      toast.error('Số điện thoại không hợp lệ (10-12 số)');
      return;
    }
    try {
      await axios.post('/api/admin/ship', { ...formData, shippingTime: new Date(formData.shippingTime) }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Thêm đơn giao hàng thành công');
      setFormData({ orderId: '', address: '', phoneNumber: '', shippingTime: new Date().toISOString().slice(0, 16) });
      onAction();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi thêm đơn giao hàng');
    }
  };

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
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Quản lý đơn giao hàng</h2>

      {!isHistory && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-white rounded-lg shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Chọn đơn hàng</label>
              <select
                name="orderId"
                value={formData.orderId}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
              >
                <option value="">Chọn đơn hàng</option>
                {orders.map((order) => (
                  <option key={order._id} value={order._id}>
                    Bàn {order.tableNumber} - {order.customerName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Địa chỉ giao hàng</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                placeholder="Nhập địa chỉ giao hàng"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
              <input
                type="text"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
                placeholder="Nhập số điện thoại (+84...)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Thời gian giao hàng</label>
              <input
                type="datetime-local"
                name="shippingTime"
                value={formData.shippingTime}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 bg-amber-600 text-white px-4 py-2 rounded-md hover:bg-amber-700 transition-colors"
          >
            Thêm đơn giao hàng
          </button>
        </form>
      )}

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
              <th className="p-3 border-b">Hành Động</th>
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
                  <td className="p-3 border-b">
                    <ShippingActions
                      shippingId={shipping._id}
                      status={shipping.status}
                      onAction={onAction}
                    />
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