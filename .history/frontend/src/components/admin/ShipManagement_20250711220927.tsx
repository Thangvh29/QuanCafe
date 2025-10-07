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
  status: 'accepted' | 'assigned' | 'in_progress' | 'delivering' | 'success' | 'cancelled';
  orderId: Order;
}

interface OrderOption {
  _id: string;
  customerName: string;
  tableNumber: number;
}

const ShipManagement: React.FC = () => {
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [formData, setFormData] = useState({
    orderId: '',
    address: '',
    phoneNumber: '',
    shippingTime: new Date().toISOString().slice(0, 16),
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [shippingsResponse, ordersResponse] = await Promise.all([
          axios.get(`/api/admin/ship/today?page=${page}&limit=${itemsPerPage}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            withCredentials: true,
          }),
          axios.get('/api/admin/order', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            withCredentials: true,
          }),
        ]);
        setShippings(shippingsResponse.data.shippings);
        setTotalPages(Math.ceil(shippingsResponse.data.total / itemsPerPage));
        setOrders(ordersResponse.data.orders);
        setLoading(false);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Lỗi khi tải dữ liệu');
        setLoading(false);
        toast.error(err.response?.data?.message || 'Lỗi khi tải dữ liệu');
      }
    };
    fetchData();
  }, [page]);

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
      const response = await axios.get(`/api/admin/ship/today?page=${page}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
      setTotalPages(Math.ceil(response.data.total / itemsPerPage));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi thêm đơn giao hàng');
    }
  };

  const handleAssign = async (id: string) => {
    try {
      await axios.put(`/api/admin/ship/${id}/assign`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã duyệt đơn giao hàng');
      const response = await axios.get(`/api/admin/ship/today?page=${page}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi duyệt đơn');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await axios.put(`/api/admin/ship/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã hủy đơn giao hàng');
      const response = await axios.get(`/api/admin/ship/today?page=${page}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi hủy đơn');
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await axios.put(`/api/admin/ship/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Cập nhật trạng thái thành công');
      const response = await axios.get(`/api/admin/ship/today?page=${page}&limit=${itemsPerPage}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-10">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
        <p className="mt-2">Đang tải...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center mt-10 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Quản lý đơn giao hàng</h2>
      <form onSubmit={handleSubmit} className="mb-8 p-6 bg-white rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Chọn đơn hàng</label>
            <select
              name="orderId"
              value={formData.orderId}
              onChange={handleInputChange}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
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
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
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
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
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
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Thêm đơn giao hàng
        </button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shippings.length === 0 ? (
          <p className="text-center col-span-full text-gray-500">Không có đơn giao hàng hôm nay</p>
        ) : (
          shippings.map((shipping) => (
            <div key={shipping._id} className="border rounded-lg p-4 shadow-md bg-white">
              <h3 className="text-lg font-semibold text-gray-800">Đơn giao hàng {shipping._id}</h3>
              <p><strong>Khách hàng:</strong> {shipping.orderId.customerName}</p>
              <p><strong>SĐT:</strong> {shipping.phoneNumber}</p>
              <p><strong>Địa chỉ:</strong> {shipping.address}</p>
              <p><strong>Thời gian:</strong> {format(new Date(shipping.shippingTime), 'dd/MM/yyyy HH:mm', { locale: vi })}</p>
              <p><strong>Trạng thái:</strong> {shipping.status}</p>
              <div>
                <h4 className="font-medium mt-2">Món ăn:</h4>
                {shipping.orderId.items.map((orderItem, index) => (
                  <div key={index} className="flex items-center mt-2">
                    <img
                      src={orderItem.item.image}
                      alt={orderItem.item.name}
                      className="w-16 h-16 object-cover rounded mr-2"
                      onError={(e) => console.error(`Failed to load image: ${orderItem.item.image}`)}
                    />
                    <div>
                      <p>{orderItem.item.name} (x{orderItem.quantity})</p>
                      <p className="text-sm text-gray-600">{orderItem.item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex space-x-2">
                {shipping.status === 'accepted' && (
                  <>
                    <button
                      onClick={() => handleAssign(shipping._id)}
                      className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                    >
                      Duyệt
                    </button>
                    <button
                      onClick={() => handleCancel(shipping._id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    >
                      Hủy
                    </button>
                  </>
                )}
                {['accepted', 'assigned', 'in_progress'].includes(shipping.status) && (
                  <select
                    onChange={(e) => handleStatusUpdate(shipping._id, e.target.value)}
                    className="border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Cập nhật trạng thái</option>
                    <option value="in_progress">Đang làm</option>
                    <option value="delivering">Đang giao</option>
                    <option value="success">Thành công</option>
                  </select>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      {shippings.length > 0 && (
        <div className="mt-6 flex justify-center space-x-2">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
          >
            Trước
          </button>
          <span className="px-4 py-2">Trang {page} / {totalPages}</span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
          >
            Sau
          </button>
        </div>
      )}
    </div>
  );
};

export default ShipManagement;