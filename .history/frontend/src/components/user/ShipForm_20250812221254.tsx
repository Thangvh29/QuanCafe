import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthProvider";
import { useNavigate } from "react-router-dom"; // Added for navigation
import { Trash2 } from 'lucide-react'; // Added for delete icon
import type { MenuItem } from "../../types/types"; // type chung

const ShipForm: React.FC = () => {
  const { user, role, token } = useAuth();
  const navigate = useNavigate(); // Added for navigation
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
        // Sửa lỗi: Controller trả về { menuItems }, nên dùng res.data.menuItems thay vì res.data.items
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

  const handleDeleteItem = (id: string) => {
    handleQuantityChange(id, 0);
  };

  const handleApplyVoucher = () => {
    // Redirect to voucher page instead of prompt
    navigate('/vouchers'); // Assume the route is /vouchers; adjust if different
  };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (selectedItems.length === 0) return toast.error("Vui lòng chọn món");

  setLoading(true);
  try {
    // Tạo đơn hàng
    const createRes = await axios.post(`${BASE_URL}/api/user/ship`, {}, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const { order, ship } = createRes.data;
    const orderId = order._id;
    const shipId = ship._id; // Lấy shipId từ response

    // Thêm items
    for (const selected of selectedItems) {
      await axios.post(`${BASE_URL}/api/user/ship/item/add`, { orderId, menuItemId: selected.item, quantity: selected.quantity }, {
        headers: { Authorization: `Bearer ${token}` },
      });
    }

    // Cập nhật info
    await axios.put(`${BASE_URL}/api/user/ship/update`, { orderId, ...formData }, {
      headers: { Authorization: `Bearer ${token}` },
    });

    toast.success(`Đặt hàng thành công! Mã đơn: ${shipId.slice(-6).toUpperCase()}. Bạn có thể theo dõi trạng thái.`);
    
    // Lưu shipId vào localStorage để dùng ở các tab khác
    localStorage.setItem('latestShipId', shipId);
    
    // Redirect sang tab status (bạn cần props onSuccess từ SliderbarShip hoặc dùng navigate)
    navigate('/ship?tab=status'); // Giả sử route có query param, hoặc dùng context/state

    // Reset form
    setSelectedItems([]);
    setTotalAmount(0);
  } catch (err: any) {
    toast.error(err.response?.data?.message || "Đặt hàng thất bại");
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

      {/* Nút chọn đồ */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="w-full bg-amber-500 text-white py-3 rounded-lg font-semibold hover:bg-amber-600 transition mb-4"
      >
        Chọn Đồ
      </button>

      {/* Tổng tiền */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-lg font-semibold text-amber-800">Tổng tiền:</span>
        <span className="text-xl font-bold text-amber-600">{totalAmount.toLocaleString("vi-VN")} đ</span>
      </div>

      {/* Voucher (redirect to voucher page) */}
      <button
        onClick={handleApplyVoucher}
        disabled={loading}
        className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition mb-6"
      >
        Sử dụng Voucher
      </button>

      {/* Nút xác nhận */}
      <button
        onClick={handleSubmit}
        disabled={loading || totalAmount === 0}
        className="w-full bg-amber-600 text-white py-3 rounded-lg font-bold hover:bg-amber-700 transition disabled:opacity-50"
      >
        {loading ? "Đang xử lý..." : "Xác Nhận Đặt Hàng"}
      </button>

      {/* Modal chọn đồ */}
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
                        onFocus={(e) => e.target.select()} // Added to select all on focus for easy editing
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