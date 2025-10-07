import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuItem {
  _id: string;
  name: string;
  image: string;
  description: string;
  type: string;
  price: number;
}

interface ShipCreateProps {
  onShippingUpdate: () => void;
}

const ShipCreate: React.FC<ShipCreateProps> = ({ onShippingUpdate }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    address: '',
    phoneNumber: '',
    shippingTime: new Date().toISOString().slice(0, 16),
    items: [] as { item: string; quantity: number }[],
    totalAmount: 0,
  });
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Base URL của backend
  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await axios.get('/api/admin/order/menu', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
        const items = (response.data.items || []).map((item: MenuItem) => ({
          ...item,
          image: item.image ? `${BASE_URL}${item.image}` : '/images/placeholder.jpg',
        }));
        setMenuItems(items);
        console.log('Fetched menu items:', items);
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Lỗi khi tải danh sách món');
        console.error('Fetch menu error:', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
        });
      }
    };
    fetchMenu();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleItemChange = (itemId: string, quantity: number) => {
    const updatedItems = [...formData.items];
    const itemIndex = updatedItems.findIndex((i) => i.item === itemId);
    if (itemIndex >= 0) {
      updatedItems[itemIndex].quantity = quantity;
      if (quantity <= 0) updatedItems.splice(itemIndex, 1);
    } else if (quantity > 0) {
      updatedItems.push({ item: itemId, quantity });
    }
    const totalAmount = updatedItems.reduce((total, i) => {
      const menuItem = menuItems.find((m) => m._id === i.item);
      return total + (menuItem?.price || 0) * i.quantity;
    }, 0);
    setFormData({ ...formData, items: updatedItems, totalAmount });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.customerName ||
      !formData.items.length ||
      !formData.address ||
      !formData.phoneNumber ||
      !formData.shippingTime
    ) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (!/^\+?([0-9]{10,12})$/.test(formData.phoneNumber)) {
      toast.error('Số điện thoại không hợp lệ (10-12 số)');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Không tìm thấy token, vui lòng đăng nhập lại');
      return;
    }

    const invalidItems = formData.items.filter(
      (item) => !menuItems.find((m) => m._id === item.item) || item.quantity <= 0
    );
    if (invalidItems.length > 0) {
      toast.error('Danh sách món không hợp lệ');
      console.error('Invalid items:', invalidItems);
      return;
    }

    const payload = {
      customerName: formData.customerName,
      items: formData.items,
      totalAmount: formData.totalAmount,
      address: formData.address,
      phoneNumber: formData.phoneNumber,
      shippingTime: formData.shippingTime,
    };
    console.log('Sending payload to /api/admin/ship/ship/create:', payload);

    try {
      setLoading(true);
      const response = await axios.post(
        '/api/admin/ship/ship/create',
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      toast.success('Tạo đơn giao hàng thành công');
      setFormData({
        customerName: '',
        address: '',
        phoneNumber: '',
        shippingTime: new Date().toISOString().slice(0, 16),
        items: [],
        totalAmount: 0,
      });
      setIsModalOpen(false);
      onShippingUpdate();
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        JSON.stringify(err.response?.data, null, 2) ||
        err.message ||
        'Lỗi không xác định khi tạo đơn giao hàng';
      toast.error(`Lỗi: ${errorMessage}`);
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
        payloadSent: payload,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">📦 Tạo Đơn Giao Hàng Mới</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tên Khách Hàng *</label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập tên khách hàng"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Món Đã Chọn *</label>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-amber-100 hover:bg-amber-200 text-gray-700 font-medium"
          >
            {formData.items.length > 0
              ? `Đã chọn ${formData.items.length} món (Tổng: ${formData.totalAmount}đ)`
              : 'Chọn món'}
          </button>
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
            onClick={() =>
              setFormData({
                customerName: '',
                address: '',
                phoneNumber: '',
                shippingTime: new Date().toISOString().slice(0, 16),
                items: [],
                totalAmount: 0,
              })
            }
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-5 py-2 rounded-lg transition"
          >
            Hủy
          </button>
        </div>
      </form>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Chọn Món</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {menuItems.map((item) => (
                  <div key={item._id} className="flex items-center border p-2 rounded-lg">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded mr-2"
                      onError={(e) => {
                        console.error(`Failed to load image: ${item.image}`);
                        e.currentTarget.src = '/images/placeholder.jpg';
                      }}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.price}đ</p>
                    </div>
                    <input
                      type="number"
                      min="0"
                      value={formData.items.find((i) => i.item === item._id)?.quantity || 0}
                      onChange={(e) => handleItemChange(item._id, parseInt(e.target.value) || 0)}
                      className="w-16 px-2 py-1 border border-gray-300 rounded-lg"
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2 rounded-lg"
                >
                  Xác Nhận
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-4 py-2 rounded-lg"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShipCreate;