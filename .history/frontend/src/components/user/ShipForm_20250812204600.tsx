import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthProvider";
import type { MenuItem } from "../../types/types"; // type chung

const ShipForm: React.FC = () => {
  const { user, role, token } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<{ item: string; quantity: number }[]>([]);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    address: user?.address || "",
    phoneNumber: user?.phone || "",
  });
  const [totalAmount, setTotalAmount] = useState(0);
  const [voucherCode, setVoucherCode] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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
        const items = res.data.items.map((item: MenuItem) => ({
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

      // Calculate new total
      const newTotal = newItems.reduce((sum, i) => {
        const menuItem = menuItems.find((m) => m._id === i.item);
        return sum + (menuItem?.price || 0) * i.quantity;
      }, 0);
      setTotalAmount(newTotal);

      return newItems;
    });
  };

  const getQuantity = (id: string) => {
    return selectedItems.find((i) => i.item === id)?.quantity || 0;
  };

  const handleApplyVoucher = async () => {
    if (!voucherCode) return toast.error("Vui lòng nhập mã voucher");
    try {
      setLoading(true);
      // Assume API call to apply voucher
      const res = await axios.post(
        `${BASE_URL}/api/user/ship/apply-voucher`,
        { voucherCode, items: selectedItems },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTotalAmount(res.data.newTotal || totalAmount); // Assume response has new total
      toast.success("Áp dụng voucher thành công");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể áp dụng voucher");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedItems.length) return toast.error("Vui lòng chọn món");
    if (!formData.address || !formData.phoneNumber) return toast.error("Vui lòng nhập thông tin giao hàng");

    try {
      setLoading(true);
      // Assume submit API
      await axios.post(
        `${BASE_URL}/api/user/ship/create`,
        { ...formData, items: selectedItems, totalAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Đặt hàng thành công");
      // Reset form
      setSelectedItems([]);
      setTotalAmount(0);
      setVoucherCode("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể đặt hàng");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl shadow-lg max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-amber-800 mb-6 text-center">Đặt Hàng Giao Tận Nơi</h2>

      {/* Thông tin người dùng */}
      <div className="space-y-4 mb-6">
        <input
          type="text"
          name="name"
          placeholder="Tên người nhận"
          value={formData.name}
          onChange={handleInputChange}
          className="w-full p-3 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
        />
        <input
          type="text"
          name="address"
          placeholder="Địa chỉ giao hàng"
          value={formData.address}
          onChange={handleInputChange}
          className="w-full p-3 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
        />
        <input
          type="text"
          name="phoneNumber"
          placeholder="Số điện thoại"
          value={formData.phoneNumber}
          onChange={handleInputChange}
          className="w-full p-3 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
        />
      </div>

      {/* Nút chọn món */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="w-full bg-amber-500 text-white py-3 rounded-lg font-semibold hover:bg-amber-600 transition mb-4"
      >
        Chọn Món Ăn
      </button>

      {/* Tổng tiền */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-lg font-semibold text-amber-800">Tổng tiền:</span>
        <span className="text-xl font-bold text-amber-600">{totalAmount.toLocaleString("vi-VN")} đ</span>
      </div>

      {/* Voucher */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Mã voucher"
          value={voucherCode}
          onChange={(e) => setVoucherCode(e.target.value)}
          className="flex-1 p-3 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
        />
        <button
          onClick={handleApplyVoucher}
          disabled={loading}
          className="bg-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition"
        >
          Áp dụng
        </button>
      </div>

      {/* Nút xác nhận */}
      <button
        onClick={handleSubmit}
        disabled={loading || totalAmount === 0}
        className="w-full bg-amber-600 text-white py-3 rounded-lg font-bold hover:bg-amber-700 transition disabled:opacity-50"
      >
        {loading ? "Đang xử lý..." : "Xác Nhận Đặt Hàng"}
      </button>

      {/* Modal chọn món */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[80vh] overflow-y-auto m-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-amber-800 mb-4">Chọn Món Ngon</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {menuItems.map((item) => (
                  <motion.div
                    key={item._id}
                    className="bg-amber-50 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition"
                    whileHover={{ scale: 1.02 }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-4">
                      <p className="font-semibold text-amber-800">{item.name}</p>
                      <p className="text-sm text-gray-600">{item.price.toLocaleString("vi-VN")} đ</p>
                      <div className="flex items-center justify-center mt-2 gap-2">
                        <button
                          onClick={() => handleQuantityChange(item._id, getQuantity(item._id) - 1)}
                          className="px-3 py-1 bg-gray-200 rounded-full hover:bg-gray-300 transition"
                        >
                          −
                        </button>
                        <span className="text-lg font-medium">{getQuantity(item._id)}</span>
                        <button
                          onClick={() => handleQuantityChange(item._id, getQuantity(item._id) + 1)}
                          className="px-3 py-1 bg-amber-500 text-white rounded-full hover:bg-amber-600 transition"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </motion.div>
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