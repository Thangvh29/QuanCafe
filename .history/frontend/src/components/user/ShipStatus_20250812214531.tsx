import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthProvider";
import type { ShipOrder } from "../../types/types";

const statusMap: Record<string, { label: string; color: string; step: number }> = {
  accepted: { label: "Đã đồng ý", color: "bg-yellow-500", step: 1 },
  assigned: { label: "Đang chuẩn bị", color: "bg-orange-500", step: 2 },
  in_progress: { label: "Đang làm", color: "bg-blue-500", step: 3 },
  delivering: { label: "Đang giao", color: "bg-purple-500", step: 4 },
  success: { label: "Giao thành công", color: "bg-green-500", step: 5 },
  failed: { label: "Giao thất bại", color: "bg-red-500", step: 5 },
};

const steps = ["Đã đồng ý", "Đang chuẩn bị", "Đang làm", "Đang giao", "Hoàn tất"];

const ShipStatus: React.FC = () => {
  const { token } = useAuth();
  const [currentOrders, setCurrentOrders] = useState<ShipOrder[]>([]);
  const [historyOrders, setHistoryOrders] = useState<ShipOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchCurrentOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/api/user/ship/current`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrders(res.data.orders || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không tải được trạng thái đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  const fetchHistoryOrders = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/user/ship/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Chỉ lấy đơn thành công hoặc thất bại
      const filtered = (res.data.orders || []).filter(
        (o: ShipOrder) => o.status === "success" || o.status === "failed"
      );
      setHistoryOrders(filtered);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không tải được lịch sử đơn hàng");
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
      fetchCurrentOrders();
      fetchHistoryOrders();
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
    fetchCurrentOrders();
    fetchHistoryOrders();
    const interval = setInterval(() => {
      fetchCurrentOrders();
      fetchHistoryOrders();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Đơn hàng hiện tại */}
      <div>
        <h2 className="text-xl font-bold mb-4">📦 Trạng thái đơn hàng</h2>
        {loading && <p>Đang tải...</p>}
        {!loading && currentOrders.length === 0 && (
          <p>Không có đơn hàng nào đang giao.</p>
        )}
        {currentOrders.map((order) => (
          <div
            key={order._id}
            className="border rounded-lg p-4 shadow bg-white flex flex-col gap-3"
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold">
                Mã đơn: {order._id.slice(-6).toUpperCase()}
              </span>
              <span
                className={`px-2 py-1 rounded text-white ${statusMap[order.status]?.color}`}
              >
                {statusMap[order.status]?.label || order.status}
              </span>
            </div>

            {/* Thanh tiến trình */}
            <div className="flex items-center space-x-2">
              {steps.map((step, idx) => {
                const stepNum = idx + 1;
                const currentStep = statusMap[order.status]?.step || 1;
                const isCompleted = stepNum <= currentStep;
                return (
                  <React.Fragment key={idx}>
                    <div
                      className={`w-8 h-8 flex items-center justify-center rounded-full text-white text-sm ${
                        isCompleted ? "bg-green-500" : "bg-gray-300"
                      }`}
                    >
                      {stepNum}
                    </div>
                    {idx < steps.length - 1 && (
                      <div
                        className={`flex-1 h-1 ${
                          stepNum < currentStep ? "bg-green-500" : "bg-gray-300"
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <p>Địa chỉ: {order.address || "Không có địa chỉ"}</p>
            <p>SĐT: {order.phoneNumber || "Không có số điện thoại"}</p>
            <p>
              Thời gian đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}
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

            {order.orderId?.items?.length > 0 && (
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

      {/* Lịch sử đơn hàng */}
      <div>
        <h2 className="text-xl font-bold mb-4">📜 Lịch sử đơn hàng</h2>
        {historyOrders.length === 0 && <p>Chưa có đơn hàng nào.</p>}
        {historyOrders.map((order) => (
          <div
            key={order._id}
            className="border rounded-lg p-4 shadow bg-gray-50 flex flex-col gap-2"
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold">
                Mã đơn: {order._id.slice(-6).toUpperCase()}
              </span>
              <span
                className={`px-2 py-1 rounded text-white ${statusMap[order.status]?.color}`}
              >
                {statusMap[order.status]?.label || order.status}
              </span>
            </div>
            <p>Địa chỉ: {order.address || "Không có địa chỉ"}</p>
            <p>Thời gian đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipStatus;
