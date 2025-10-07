import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  description?: string;
  type?: string;
}

interface ItemQuantity {
  itemId: string;
  quantity: string;
}

interface ShipCreateProps {
  onOrderUpdate: () => void;
  onShippingUpdate: () => void;
}

const ShipCreate: React.FC<ShipCreateProps> = ({ onOrderUpdate, onShippingUpdate }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    address: '',
    phoneNumber: '',
    shippingTime: '',
    totalAmount: 0,
  });
  const [itemQuantities, setItemQuantities] = useState<ItemQuantity[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);

  // Fetch menu items on mount
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        console.log('Fetching menu items from /api/admin/menu');
        const response = await axios.get('/api/admin/menu', {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        console.log('Menu items response:', response.data);
        const items = response.data.menuItems || response.data;
        if (!Array.isArray(items)) {
          throw new Error('Invalid menu items format');
        }
        setMenuItems(items);
        setItemQuantities(items.map((item: MenuItem) => ({ itemId: item._id, quantity: '' })));
        setMenuError(null);
      } catch (error: any) {
        console.error('Error fetching menu items:', error);
        setMenuError(`Lỗi khi lấy danh sách món: ${error.response?.data?.message || error.message}`);
        toast.error(`Lỗi khi lấy danh sách món: ${error.response?.data?.message || error.message}`);
      }
    };
    fetchMenuItems();
  }, []);

  // Update totalAmount when quantities change
  useEffect(() => {
    const total = itemQuantities.reduce((sum, item) => {
      const menuItem = menuItems.find((m) => m._id === item.itemId);
      const quantity = parseInt(item.quantity) || 0;
      return sum + (menuItem ? menuItem.price * quantity : 0);
    }, 0);
    setFormData((prev) => ({ ...prev, totalAmount }));
  }, [itemQuantities, menuItems]);

  const handleQuantityChange = (itemId: string, quantity: string) => {
    setItemQuantities((prev) =>
      prev.map((item) =>
        item.itemId === itemId ? { ...item, quantity: quantity.replace(/[^0-9]/g, '') } : item
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Validate required fields
      if (!formData.customerName || !formData.address || !formData.phoneNumber || !formData.shippingTime) {
        toast.error('Vui lòng điền đầy đủ các trường bắt buộc');
        return;
      }
      if (!/^\+?([0-9]{10,12})$/.test(formData.phoneNumber)) {
        toast.error('Số điện thoại không hợp lệ (10-12 số)');
        return;
      }
      if (formData.totalAmount <= 0) {
        toast.error('Vui lòng chọn ít nhất một món với số lượng lớn hơn 0');
        return;
      }

      // Filter items with quantity > 0
      const items = itemQuantities
        .filter((item) => parseInt(item.quantity) > 0)
        .map((item) => ({
          item: item.itemId,
          quantity: parseInt(item.quantity),
        }));

      if (items.length === 0) {
        toast.error('Vui lòng chọn ít nhất một món');
        return;
      }

      console.log('Submitting to /api/admin/ship/ordership with payload:', {
        customerName: formData.customerName,
        items,
        totalAmount: formData.totalAmount,
        address: formData.address,
        phoneNumber: formData.phoneNumber,
        shippingTime: formData.shippingTime,
      });

      const response = await axios.post(
        '/api/admin/ship/ordership',
        {
          customerName: formData.customerName,
          items,
          totalAmount: formData.totalAmount,
          address: formData.address,
          phoneNumber: formData.phoneNumber,
          shippingTime: formData.shippingTime,
        },
        {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        }
      );

      console.log('Response from /api/admin/ship/ordership:', response.data);
      toast.success('Tạo đơn giao hàng thành công');
      setFormData({
        customerName: '',
        address: '',
        phoneNumber: '',
        shippingTime: '',
        totalAmount: 0,
      });
      setItemQuantities(menuItems.map((item: MenuItem) => ({ itemId: item._id, quantity: '' })));
      onOrderUpdate();
      onShippingUpdate();
    } catch (error: any) {
      console.error('Error creating ship order:', error);
      toast.error(`Lỗi khi tạo đơn giao hàng: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">📦 Tạo Đơn Giao Hàng</h2>
      {menuError && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {menuError}
        </div>
      )}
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
            disabled={loading}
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
            disabled={loading}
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
            disabled={loading}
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
            disabled={loading}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Món ăn *</label>
          {menuItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] table-auto border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-left">
                    <th className="p-3 border-b">Tên món</th>
                    <th className="p-3 border-b">Giá (đ)</th>
                    <th className="p-3 border-b">Số lượng</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map((menuItem) => {
                    const itemQuantity = itemQuantities.find((q) => q.itemId === menuItem._id);
                    return (
                      <tr key={menuItem._id} className="hover:bg-gray-50">
                        <td className="p-3 border-b">{menuItem.name}</td>
                        <td className="p-3 border-b">{menuItem.price.toLocaleString()}</td>
                        <td className="p-3 border-b">
                          <input
                            type="number"
                            value={itemQuantity?.quantity || ''}
                            onChange={(e) => handleQuantityChange(menuItem._id, e.target.value)}
                            className="w-24 px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:outline-none"
                            placeholder="0"
                            min="0"
                            disabled={loading}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-3 text-center text-gray-500 border-b">
              Không có món ăn nào để hiển thị. Vui lòng kiểm tra kết nối hoặc thêm món ăn.
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tổng số tiền *</label>
          <input
            type="text"
            value={formData.totalAmount.toLocaleString()}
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
            disabled={loading || !!menuError}
          >
            {loading ? 'Đang xử lý...' : 'Tạo Đơn Giao Hàng'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormData({
                customerName: '',
                address: '',
                phoneNumber: '',
                shippingTime: '',
                totalAmount: 0,
              });
              setItemQuantities(menuItems.map((item: MenuItem) => ({ itemId: item._id, quantity: '' })));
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