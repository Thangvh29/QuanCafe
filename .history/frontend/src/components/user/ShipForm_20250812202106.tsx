import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthProvider";
import type { MenuItem } from "../../types/types"; // type chung

const ShipForm: React.FC = () => {
  const { user, role, token } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [items, setItems] = useState<{ item: string; quantity: number }[]>([]);
  const [address, setAddress] = useState(user?.address || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || "");
  const [loading, setLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    if (role !== "user") {
      toast.error("Vui lòng đăng nhập để đặt hàng");
      return;
    }

    axios.get(`${BASE_URL}/api/user/order/menu`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      })
      .then((res) => {
        const items = res.data.items.map((item: MenuItem) => ({
          ...item,
          image: item.image
            ? `${BASE_URL}${item.image}`
            : "/images/placeholder.jpg",
        }));
        setMenuItems(items);
      })
      .catch(() => toast.error("Không tải được menu"));

    if (user) {
      setAddress(user.address || "");
      setPhoneNumber(user.phone || "");
    }
  }, [role, token, user]);

  const handleQuantityChange = (id: string, change: number) => {
    setItems((prev) => {
      const exists = prev.find((i) => i.item === id);
      if (exists) {
        const newQty = exists.quantity + change;
        if (newQty <= 0) return prev.filter((i) => i.item !== id);
        return prev.map((i) =>
          i.item === id ? { ...i, quantity: newQty } : i
        );
      }
      return [...prev, { item: id, quantity: 1 }];
    });
  };

  const totalAmount = items.reduce((sum, i) => {
    const menuItem = menuItems.find((m) => m._id === i.item);
    return sum + (menuItem?.price || 0) * i.quantity;
  }, 0);

  const handleSubmit = async () => {
    if (!items.length) return toast.error("Bạn chưa chọn món");
    if (!address || !phoneNumber)
      return toast.error("Điền đủ thông tin giao hàng");
    if (!/^\+?([0-9]{10,12})$/.test(phoneNumber))
      return toast.error("SĐT không hợp lệ");

    try {
      setLoading(true);
      await axios.post(
        "/api/user/ship/create",
        {
          items,
          address,
          phoneNumber,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Đặt hàng thành công");
      setItems([]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi đặt hàng");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-20">
      <h2 className="text-xl font-bold mb-4">🛵 Đặt hàng giao tận nơi</h2>

      <div className="space-y-4 mb-6">
        <input
          type="text"
          placeholder="Địa chỉ giao hàng"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full border rounded-lg px-4 py-2"
        />
        <input
          type="text"
          placeholder="Số điện thoại"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full border rounded-lg px-4 py-2"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {menuItems.map((item) => {
          const qty = items.find((i) => i.item === item._id)?.quantity || 0;
          return (
            <motion.div
              key={item._id}
              className="bg-white shadow rounded-lg overflow-hidden"
              whileTap={{ scale: 0.97 }}
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-28 w-full object-cover"
              />
              <div className="p-2">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-gray-500">{item.price} đ</p>
                <div className="flex items-center mt-2 gap-2">
                  <button
                    onClick={() => handleQuantityChange(item._id, -1)}
                    className="px-2 py-1 bg-gray-200 rounded"
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    onClick={() => handleQuantityChange(item._id, 1)}
                    className="px-2 py-1 bg-amber-500 text-white rounded"
                  >
                    +
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-between items-center">
        <span className="font-semibold">Tổng: {totalAmount} đ</span>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-amber-600 text-white px-4 py-2 rounded-lg"
        >
          {loading ? "Đang đặt..." : "Đặt hàng"}
        </button>
      </div>
    </div>
  );
};

export default ShipForm;
