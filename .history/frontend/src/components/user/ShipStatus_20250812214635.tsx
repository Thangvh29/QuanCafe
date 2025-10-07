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

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/api/user/ship/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders || []);
    } catch {
      toast.error("Không tải được trạng thái đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000); // cập nhật 15s/lần
    return () => clearInterval(interval);
  }, []);

  const getStatusText = (status: string) => {
    switch (status) {
      case "accepted": return "Đã chấp nhận";
      case "assigned": return "Đã giao cho nhân viên";
      case "in_progress": return "Đang chuẩn bị";
      case "delivering": return "Đang giao hàng";
      case "success": return "Giao thành công";
      case "failed": return "Giao thất bại";
      default: return status;
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">📦 Trạng thái đơn hàng</h2>
      {loading && <p>Đang tải...</p>}
      {!loading && orders.length === 0 && <p>Không có đơn hàng nào.</p>}
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="border rounded-lg p-4 shadow bg-white">
            <div className="flex justify-between">
              <span>Mã đơn: {order._id.slice(-6).toUpperCase()}</span>
              <span className="px-2 py-1 bg-blue-500 text-white rounded">
                {getStatusText(order.status)}
              </span>
            </div>
            <p>Địa chỉ: {order.address}</p>
            <p>SĐT: {order.phoneNumber}</p>
            <p>Thời gian đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ShipStatus;
