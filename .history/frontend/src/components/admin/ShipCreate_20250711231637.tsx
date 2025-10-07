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
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">📦 Tạo Đơn Giao Hàng Mới</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Chọn Đơn Hàng *</label>
          <select
            name="orderId"
            value={formData.orderId}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Địa Chỉ Giao Hàng *</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập địa chỉ giao hàng"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số Điện Thoại *</label>
          <input
            type="text"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập số điện thoại (+84...)"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thời Gian Giao Hàng *</label>
          <input
            type="datetime-local"
            name="shippingTime"
            value={formData.shippingTime}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2 rounded-lg transition"
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : 'Thêm Đơn Giao Hàng'}
          </button>
          <button
            type="button"
            onClick={() => setFormData({ orderId: '', address: '', phoneNumber: '', shippingTime: new Date().toISOString().slice(0, 16) })}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default ShipCreate;