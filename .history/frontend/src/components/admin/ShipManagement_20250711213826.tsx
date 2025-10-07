import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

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
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Lấy danh sách đơn giao hàng và đơn hàng
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [shippingsResponse, ordersResponse] = await Promise.all([
          axios.get('/api/admin/shipping/today', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            withCredentials: true,
          }),
          axios.get('/api/admin/order', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            withCredentials: true,
          }),
        ]);
        setShippings(shippingsResponse.data.shippings);
        setOrders(ordersResponse.data.orders);
        setLoading(false);
      } catch (err) {
        setError('Lỗi khi tải dữ liệu');
        setLoading(false);
        toast.error('Lỗi khi tải dữ liệu');
      }
    };
    fetchData();
  }, []);

  // Xử lý thay đổi input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Xử lý gửi form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.orderId || !formData.address || !formData.phoneNumber) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }
    if (!/^\+?([0-9]{10,12})$/.test(formData.phoneNumber)) {
      toast.error('Số điện thoại không hợp lệ');
      return;
    }
    try {
      await axios.post('/api/admin/shipping', formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Thêm đơn giao hàng thành công');
      setFormData({ orderId: '', address: '', phoneNumber: '' });
      const response = await axios.get('/api/admin/shipping/today', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi thêm đơn giao hàng');
    }
  };

  // Duyệt đơn giao hàng
  const handleAssign = async (id: string) => {
    try {
      await axios.put(`/api/admin/shipping/${id}/assign`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã duyệt đơn giao hàng');
      const response = await axios.get('/api/admin/shipping/today', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi duyệt đơn');
    }
  };

  // Hủy đơn giao hàng
  const handleCancel = async (id: string) => {
    try {
      await axios.put(`/api/admin/shipping/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã hủy đơn giao hàng');
      const response = await axios.get('/api/admin/shipping/today', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi hủy đơn');
    }
  };

  // Cập nhật trạng thái
  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await axios.put(`/api/admin/shipping/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Cập nhật trạng thái thành công');
      const response = await axios.get('/api/admin/shipping/today', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      setShippings(response.data.shippings);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi cập nhật trạng thái');
    }
  };

  if (loading) return <div className="text-center mt-10">Đang tải...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Quản lý đơn giao hàng</h2>

      {/* Form thêm đơn giao hàng */}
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
            <label className="block text-sm font-medium text-gray-700">Địa chỉ</label>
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
        </div>
        <button
          type="submit"
          className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
        >
          Thêm đơn giao hàng
        </button>
      </form>

      {/* Danh sách đơn giao hàng */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shippings.map((shipping) => (
          <div key={shipping._id} className="border rounded-lg p-4 shadow-md">
            <h3 className="text-lg font-semibold">Đơn giao hàng {shipping._id}</h3>
            <p><strong>Khách hàng:</strong> {shipping.orderId.customerName}</p>
            <p><strong>SĐT:</strong> {shipping.phoneNumber}</p>
            <p><strong>Địa chỉ:</strong> {shipping.address}</p>
            <p><strong>Trạng thái:</strong> {shipping.status}</p>
            <div>
              <h4 className="font-medium">Món ăn:</h4>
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
                    className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                  >
                    Duyệt
                  </button>
                  <button
                    onClick={() => handleCancel(shipping._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                  >
                    Hủy
                  </button>
                </>
              )}
              {['accepted', 'assigned', 'in_progress'].includes(shipping.status) && (
                <select
                  onChange={(e) => handleStatusUpdate(shipping._id, e.target.value)}
                  className="border-gray-300 rounded-md shadow-sm"
                >
                  <option value="">Cập nhật trạng thái</option>
                  <option value="in_progress">Đang làm</option>
                  <option value="delivering">Đang giao</option>
                  <option value="success">Thành công</option>
                </select>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipManagement;