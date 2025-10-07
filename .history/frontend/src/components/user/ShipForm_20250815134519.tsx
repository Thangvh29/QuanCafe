import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthProvider";
import { useNavigate, useLocation } from "react-router-dom";
import { Trash2 } from 'lucide-react';
import type { MenuItem } from "../../types/types";

const ShipForm: React.FC = () => {
  const { user, role, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // Thêm để đọc query
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<{ item: string; quantity: number }[]>([]);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    address: user?.address || "",
    phoneNumber: user?.phone || "",
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [orderId, setOrderId] = useState("");

  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Đọc voucherCode từ URL query
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('voucherCode');
    if (code) {
      setVoucherCode(code);
    }
  }, [location]);

  useEffect(() => {
    if (role !== "user") {
      toast.error("Vui lòng đăng nhập để đặt hàng");
      return;
    }

    const fetchMenu = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/user/ship/menu`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        const items = res.data.menuItems.map((item: MenuItem) => ({
          ...item,
          image: item.image ? `${BASE_URL}${item.image}` : "/images/placeholder.jpg",
        }));
        setMenuItems(items);
      } catch {
        toast.error("Không tải được menu");
      }
    };

    fetchMenu();
  }, [role, token, user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleQuantityChange = (id: string, quantity: number) => {
    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.item === id);
      let newItems;
      if (exists) {
        if (quantity <= 0) {
          newItems = prev.filter((i) => i.item !== id);
        } else {
          newItems = prev.map((i) => (i.item === id ? { ...i, quantity } : i));
        }
      } else {
        if (quantity > 0) {
          newItems = [...prev, { item: id, quantity }];
        } else {
          newItems = prev;
        }
      }
      const newTotal = newItems.reduce((sum, si) => {
        const menuItem = menuItems.find((mi) => mi._id === si.item);
        return sum + (menuItem ? menuItem.price * si.quantity : 0);
      }, 0);
      setTotalAmount(newTotal);
      return newItems;
    });
  };

  const getQuantity = (id: string) => {
    return selectedItems.find((i) => i.item === id)?.quantity || 0;
  };

  const handleDeleteItem = (id: string) => {
    handleQuantityChange(id, 0);
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode || !orderId) {
      toast.error("Vui lòng nhập mã voucher và tạo đơn hàng trước");
      return;
    }
    try {
      const res = await axios.post(
        `${BASE_URL}/api/user/ship/apply-voucher`,
        { orderId, voucherCode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Áp dụng voucher thành công");
      setTotalAmount(res.data.order.totalAmount);
      setVoucherCode("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể áp dụng voucher");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!formData.name || !formData.address || !formData.phoneNumber || selectedItems.length === 0) {
      toast.error("Vui lòng nhập đầy đủ thông tin và chọn ít nhất một món");
      return;
    }

    setLoading(true);
    try {
      const createRes = await axios.post(
        `${BASE_URL}/api/user/ship/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { order, ship } = createRes.data;
      setOrderId(order._id);
      const shipId = ship._id;

      for (const si of selectedItems) {
        await axios.post(
          `${BASE_URL}/api/user/ship/item/add`,
          { orderId: order._id, menuItemId: si.item, quantity: si.quantity },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      await axios.put(
        `${BASE_URL}/api/user/ship/update`,
        { shipId, address: formData.address, phoneNumber: formData.phoneNumber, note: '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      localStorage.setItem('lastShipId', shipId);
      toast.success(`Đặt hàng thành công! Mã đơn: ${shipId.slice(-6).toUpperCase()}`);
      setSelectedItems([]);
      setTotalAmount(0);
      setOrderId("");
      // navigate('/user/ship?tab=history');
    } catch (err: any) {
      console.error('Submit error:', err);
      toast.error(err.response?.data?.message || "Đặt hàng thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-amber-800 mb-6">🛵 Đặt hàng giao tận nơi</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tên</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Địa chỉ</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Số điện thoại</label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500"
            required
          />
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="w-full bg-amber-100 text-amber-800 py-3 rounded-lg font-semibold hover:bg-amber-200 transition"
        >
          Chọn đồ (+)
        </button>
        {selectedItems.length > 0 && (
          <div className="mt-4">
            <h3 className="font-medium mb-2">Món đã chọn:</h3>
            <ul className="space-y-2">
              {selectedItems.map((si) => {
                const item = menuItems.find((mi) => mi._id === si.item);
                return (
                  <li key={si.item} className="flex justify-between items-center">
                    <span>{item?.name} x {si.quantity}</span>
                    <span>{(item ? item.price * si.quantity : 0).toLocaleString("vi-VN")} đ</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 font-bold">Tổng: {totalAmount.toLocaleString("vi-VN")} đ</p>
          </div>
        )}
        {selectedItems.length > 0 && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700">Mã Voucher</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                placeholder="Nhập mã voucher"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={handleApplyVoucher}
                disabled={!orderId || !voucherCode}
                className="bg-green-600 text-white px-4 py-2 rounded mt-1 hover:bg-green-700 transition disabled:opacity-50"
              >
                Sử dụng Voucher
              </button>
              <button
                type="button"
                onClick={() => navigate('/user/voucher')} // Link đến VoucherForm
                className="bg-amber-600 text-white px-4 py-2 rounded mt-1 hover:bg-amber-700 transition"
              >
                Chọn Voucher
              </button>
            </div>
          </div>
        )}
        <button
          type="submit"
          disabled={loading || selectedItems.length === 0}
          className="w-full bg-amber-500 text-white py-3 rounded-lg font-semibold hover:bg-amber-600 transition disabled:opacity-50"
        >
          {loading ? "Đang đặt..." : "Đặt hàng"}
        </button>
      </form>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[80vh] overflow-y-auto m-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-amber-800 mb-4">Chọn Đồ</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {menuItems.map((item) => (
                  <div key={item._id} className="flex items-center border p-2 rounded-lg bg-amber-50">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded mr-2"
                      onError={(e) => (e.currentTarget.src = "/images/placeholder.jpg")}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-amber-800">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.price.toLocaleString("vi-VN")} đ</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={getQuantity(item._id)}
                        onChange={(e) => handleQuantityChange(item._id, parseInt(e.target.value) || 0)}
                        onFocus={(e) => e.target.select()}
                        className="w-16 px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <button
                        onClick={() => handleDeleteItem(item._id)}
                        className="p-1 text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full mt-6 bg-amber-500 text-white py-3 rounded-lg font-semibold hover:bg-amber-600 transition"
              >
                Xong
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShipForm;