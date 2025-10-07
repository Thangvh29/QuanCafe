import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import type { ShipOrder } from "../../types/types";

const ShipStatus: React.FC = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<ShipOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/api/user/ship/current`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Dữ liệu đơn hàng hiện tại:", res.data.orders); // Log để kiểm tra
      setOrders(res.data.orders || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không tải được trạng thái đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      await axios.post(
        `${BASE_URL}/api/user/ship/cancel`,
        { orderId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Đã hủy đơn hàng");
      fetchOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể hủy đơn hàng");
    }
  };

  const canCancel = (order: ShipOrder) => {
    const createdTime = new Date(order.createdAt).getTime();
    const now = Date.now();
    const diffMinutes = (now - createdTime) / 1000 / 60;
    return (
      diffMinutes <= 10 &&
      (order.status === "accepted" || order.status === "assigned")
    );
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📦 Trạng thái đơn hàng</h2>
      {loading && <p>Đang tải...</p>}
      {!loading && orders.length === 0 && (
        <p>Không có đơn hàng nào đang giao.</p>
      )}
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="border rounded-lg p-4 shadow bg-white flex flex-col gap-2"
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold">
                Mã đơn: {order._id.slice(-6).toUpperCase()}
              </span>
              <span
                className={`px-2 py-1 rounded text-white ${
                  order.status === "success"
                    ? "bg-green-500"
                    : order.status === "failed"
                    ? "bg-red-500"
                    : "bg-blue-500"
                }`}
              >
                {order.status}
              </span>
            </div>
            <p>Địa chỉ: {order.address || "Không có địa chỉ"}</p>
            <p>SĐT: {order.phoneNumber || "Không có số điện thoại"}</p>
            <p>
              Thời gian đặt:{" "}
              {new Date(order.createdAt).toLocaleString("vi-VN")}
            </p>
            {order.estimatedDeliveryTime && (
              <p>
                Dự kiến giao:{" "}
                {new Date(order.estimatedDeliveryTime).toLocaleString("vi-VN")}
              </p>
            )}
            {order.orderId && (
              <p className="font-semibold">
                Tổng tiền: {(order.orderId.totalAmount ?? 0).toLocaleString("vi-VN")} đ
              </p>
            )}
            {order.orderId && Array.isArray(order.orderId.items) && order.orderId.items.length > 0 ? (
              <div>
                <p className="font-medium">Món đã đặt:</p>
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {order.orderId.items.map((i, idx) => (
                    <li key={idx}>
                      {i.item.name} × {i.quantity} (
                      {(i.item.price ?? 0).toLocaleString("vi-VN")} đ)
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-gray-700">Không có món nào</p>
            )}
            {canCancel(order) && (
              <button
                onClick={() => cancelOrder(order._id)}
                className="bg-red-500 text-white px-3 py-1 rounded mt-2"
              >
                Hủy đơn
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipStatus;