import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import type { ShipOrder } from "../../types/types";

const ShipHistory: React.FC = () => {
  const { token } = useAuth();
  const [history, setHistory] = useState<ShipOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/api/user/ship/history/list`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Dữ liệu lịch sử đơn hàng:", res.data.orders);
      setHistory(res.data.orders || []);
    } catch (err) {
      toast.error("Không tải được lịch sử đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📜 Lịch sử đơn hàng</h2>
      {loading && <p>Đang tải...</p>}
      {!loading && history.length === 0 && (
        <p>Chưa có đơn hàng nào trong lịch sử.</p>
      )}
      <div className="space-y-4">
        {history.map((order) => (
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
                    : "bg-gray-500"
                }`}
              >
                {order.status}
              </span>
            </div>
            <p>Địa chỉ: {order.address}</p>
            <p>SĐT: {order.phoneNumber}</p>
            <p>
              Thời gian đặt:{" "}
              {new Date(order.createdAt).toLocaleString("vi-VN")}
            </p>
            {order.deliveredAt && (
              <p>
                Thời gian giao:{" "}
                {new Date(order.deliveredAt).toLocaleString("vi-VN")}
              </p>
            )}
            {order.orderId ? (
              <p className="font-semibold">
                Tổng tiền: {(order.orderId.totalAmount ?? 0).toLocaleString("vi-VN")} đ
              </p>
            ) : (
              <p className="font-semibold">Tổng tiền: Không xác định</p>
            )}
            <div>
              <p className="font-medium">Món đã đặt:</p>
              {order.orderId && Array.isArray(order.orderId.items) && order.orderId.items.length > 0 ? (
                <ul className="list-disc list-inside text-sm text-gray-700">
                  {order.orderId.items.map((i, idx) => (
                    <li key={idx}>
                      {i.item.name} × {i.quantity} (
                      {(i.item.price ?? 0).toLocaleString("vi-VN")} đ)
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-700">Không có món nào</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipHistory;