import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface OrderOption {
  _id: string;
  customerName: string;
  tableNumber: number;
}

interface ShipCreateProps {
  orders: OrderOption[];
  onOrderUpdate: () => void;
  onShippingUpdate: () => void;
}

const ShipCreate: React.FC<ShipCreateProps> = ({ orders, onOrderUpdate, onShippingUpdate }) => {
  const [formData, setFormData] = useState({
    orderId: '',
    address: '',
    phoneNumber: '',
    shippingTime: new Date().toISOString().slice(0, 16),
  });
  const [loading, setLoading] = useState(false);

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
      setLoading(true);
      await axios.post('/api/admin/ship', { ...formData, shippingTime: new Date(formData.shippingTime) }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Thêm đơn giao hàng thành công');
      setFormData({ orderId: '', address: '', phoneNumber: '', shippingTime: new Date().toISOString().slice(0, 16) });
      onShippingUpdate();
      onOrderUpdate();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi thêm đơn giao hàng');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Tạo đơn giao hàng</h2>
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
          disabled={loading}
        >
          {loading ? 'Đang xử lý...' : 'Thêm đơn giao hàng'}
        </button>
      </form>
    </div>
  );
};

export default ShipCreate;