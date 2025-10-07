import React, { useState, useEffect } from "react";
import axios from "axios";

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  image?: string;
  subtype?: string;
}

interface OrderItem {
  item: MenuItem;
  quantity: number;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
}

const GuestOrderMenu: React.FC = () => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Lấy danh sách menu
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await axios.get("/api/guest/order/menu", {
          withCredentials: true,
        });
        setMenuItems(res.data.menuItems || []);
      } catch (err: any) {
        console.error("Lỗi tải menu:", err.response?.data || err.message);
      }
    };

    const fetchOrder = async () => {
      try {
        const res = await axios.get("/api/guest/order/current", {
          withCredentials: true,
        });
        setOrder(res.data.order);
      } catch (err: any) {
        console.error("Lỗi tải đơn hàng:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
    fetchOrder();
  }, []);

  // Thêm món
  const handleAddItem = async (itemId: string) => {
    try {
      const res = await axios.post(
        "/api/guest/order/add-item",
        { itemId, quantity: 1 },
        { withCredentials: true }
      );
      setOrder(res.data.order);
    } catch (err: any) {
      console.error("Lỗi thêm món:", err.response?.data || err.message);
    }
  };

  // Cập nhật số lượng
  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      const res = await axios.put(
        "/api/guest/order/update-quantity",
        { itemId, quantity },
        { withCredentials: true }
      );
      setOrder(res.data.order);
    } catch (err: any) {
      console.error("Lỗi cập nhật số lượng:", err.response?.data || err.message);
    }
  };

  // Xóa món
  const handleRemoveItem = async (itemId: string) => {
    try {
      const res = await axios.delete(`/api/guest/order/remove-item/${itemId}`, {
        withCredentials: true,
      });
      setOrder(res.data.order);
    } catch (err: any) {
      console.error("Lỗi xóa món:", err.response?.data || err.message);
    }
  };

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Menu */}
      <div className="col-span-2 bg-white p-4 rounded shadow">
        <h2 className="text-xl font-bold mb-4">Thực đơn</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuItems.map((item) => (
            <div
              key={item._id}
              className="p-4 border rounded flex flex-col items-center"
            >
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-32 object-cover rounded mb-2"
                />
              )}
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-gray-600">{item.price.toLocaleString()} đ</p>
              <button
                onClick={() => handleAddItem(item._id)}
                className="mt-2 bg-amber-600 text-white px-3 py-1 rounded hover:bg-amber-700"
              >
                Thêm món
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Giỏ hàng */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-xl font-bold mb-4">Giỏ hàng</h2>
        {order && order.items.length > 0 ? (
          <div className="space-y-3">
            {order.items.map((oi) => (
              <div
                key={oi.item._id}
                className="flex justify-between items-center border-b pb-2"
              >
                <div>
                  <p className="font-medium">{oi.item.name}</p>
                  <p className="text-sm text-gray-500">
                    {oi.item.price.toLocaleString()} đ
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleUpdateQuantity(oi.item._id, oi.quantity - 1)
                    }
                    disabled={oi.quantity <= 1}
                    className="px-2 py-1 bg-gray-200 rounded"
                  >
                    -
                  </button>
                  <span>{oi.quantity}</span>
                  <button
                    onClick={() =>
                      handleUpdateQuantity(oi.item._id, oi.quantity + 1)
                    }
                    className="px-2 py-1 bg-gray-200 rounded"
                  >
                    +
                  </button>
                  <button
                    onClick={() => handleRemoveItem(oi.item._id)}
                    className="ml-2 text-red-600"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
            <div className="pt-3 font-bold">
              Tổng cộng: {order.totalAmount.toLocaleString()} đ
            </div>
          </div>
        ) : (
          <p>Chưa có món nào.</p>
        )}
      </div>
    </div>
  );
};

export default GuestOrderMenu;
