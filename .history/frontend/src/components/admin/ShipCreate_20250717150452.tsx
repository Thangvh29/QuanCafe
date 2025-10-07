import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Order {
  _id: string;
  customerName: string;
  tableNumber: number | null;
  items: { item: { _id: string; name: string }; quantity: number }[];
  totalAmount: number;
}

interface MenuItem {
  _id: string;
  name: string;
  price: number;
}

interface ShipCreateProps {
  orders: Order[];
  onOrderUpdate: () => void;
  onShippingUpdate: () => void;
}

const ShipCreate: React.FC<ShipCreateProps> = ({ onOrderUpdate, onShippingUpdate }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    items: [{ itemId: '', quantity: '' }],
    totalAmount: '',
    address: '',
    phoneNumber: '',
    shippingTime: '',
  });
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch menu items for the item selection dropdown
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const response = await axios.get('/api/admin/menu', {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setMenuItems(response.data.menuItems || response.data);
      } catch (error) {
        console.error('Error fetching menu items:', error);
        toast.error(`Lỗi khi lấy danh sách món: ${(error as Error).message}`);
      }
    };
    fetchMenuItems();
  }, []);

  const handleItemChange = (index: number, field: 'itemId' | 'quantity', value: string) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });

    // Recalculate totalAmount
    const total = formData.items.reduce((sum, item, idx) => {
      if (idx === index && field === 'quantity') {
        const menuItem = menuItems.find((m) => m._id === item.itemId);
        return sum + (menuItem ? menuItem.price * parseInt(value || '0') : 0);
      }
      const menuItem = menuItems.find((m) => m._id === item.itemId);
      return sum + (menuItem && item.quantity ? menuItem.price * parseInt(item.quantity) : 0);
    }, 0);
    setFormData((prev) => ({ ...prev, totalAmount: total.toString() }));
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { itemId: '', quantity: '' }] });
  };

  const removeItem = (index: number) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e: React.FormFormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Validate required fields
      if (
        !formData.customerName ||
        !formData.address ||
        !formData.phoneNumber ||
        !formData.shippingTime ||
        formData.items.length === 0 ||
        formData.items.some((item) => !item.itemId || !item.quantity)
      ) {
        toast.error('Vui lòng điền đầy đủ các trường bắt buộc');
        return;
      }
      if (!/^\+?([0-9]{10,12})$/.test(formData.phoneNumber)) {
        toast.error('Số điện thoại không hợp lệ (10-12 số)');
        return;
      }
      const totalAmount = parseFloat(formData.totalAmount);
      if (isNaN(totalAmount) || totalAmount <= 0) {
        toast.error('Tổng số tiền phải lớn hơn 0');
        return;
      }
      const items = formData.items.map((item) => ({
        item: item.itemId,
        quantity: parseInt(item.quantity),
      }));

      const response = await axios.post(
        '/api/admin/ship/ordership',
        {
          customerName: formData.customerName,
          items,
          totalAmount,
          address: formData.address,
          phoneNumber: formData.phoneNumber,
          shippingTime: formData.shippingTime,
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );
      toast.success('Tạo đơn giao hàng thành công');
      setFormData({
        customerName: '',
        items: [{ itemId: '', quantity: '' }],
        totalAmount: '',
        address: '',
        phoneNumber: '',
        shippingTime: '',
      });
      onOrderUpdate();
      onShippingUpdate();
    } catch (error: any) {
      console.error('Error creating ship order:', error);
      toast.error(`Lỗi khi tạo đơn giao hàng: ${error.response?.data?.message || (error as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">📦 Tạo Đơn Giao Hàng</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tên khách hàng *</label>
          <input
            type="text"
            value={formData.customerName}
            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập tên khách hàng"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ giao hàng *</label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập địa chỉ"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại *</label>
          <input
            type="text"
            value={formData.phoneNumber}
            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            placeholder="Nhập số điện thoại (10-12 số)"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thời gian giao hàng *</label>
          <input
            type="datetime-local"
            value={formData.shippingTime}
            onChange={(e) => setFormData({ ...formData, shippingTime: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
            required
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Món ăn *</label>
          {formData.items.map((item, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <select
                value={item.itemId}
                onChange={(e) => handleItemChange(index, 'itemId', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
                required
              >
                <option value="">Chọn món</option>
                {menuItems.map((menuItem) => (
                  <option key={menuItem._id} value={menuItem._id}>
                    {menuItem.name} ({menuItem.price}đ)
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={item.quantity}
                onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                className="w-24 px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
                placeholder="Số lượng"
                min="1"
                required
              />
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="bg-red-500 text-white px-3 py-1 rounded-lg"
                disabled={formData.items.length === 1}
              >
                Xóa
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="mt-2 bg-green-500 text-white px-4 py-2 rounded-lg"
          >
            Thêm món
          </button>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tổng số tiền *</label>
          <input
            type="number"
            value={formData.totalAmount}
            readOnly
            className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100"
            placeholder="Tổng số tiền (tự động tính)"
            required
          />
        </div>
        <div className="md:col-span-2 flex justify-end gap-3 mt-4">
          <button
            type="submit"
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-5 py-2 rounded-lg transition"
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : 'Tạo Đơn Giao Hàng'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormData({
                customerName: '',
                items: [{ itemId: '', quantity: '' }],
                totalAmount: '',
                address: '',
                phoneNumber: '',
                shippingTime: '',
              });
            }}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold px-5 py-2 rounded-lg transition"
            disabled={loading}
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default ShipCreate;