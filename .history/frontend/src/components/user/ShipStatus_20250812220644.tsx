import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthProvider";
import type { ShipOrder } from "../../types/types";

interface ShipStatusProps {
  shipId: string;
}

const ShipStatus: React.FC<ShipStatusProps> = ({ shipId }) => {
  const { token } = useAuth();
  const [status, setStatus] = useState<string>("loading");
  const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    if (!shipId) {
      setStatus("error");
      return;
    }

    const fetchStatus = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/api/user/ship/${shipId}/status`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('Frontend - ShipStatus response:', res.data); // Debug
        setStatus(res.data.status || "not-found");
      } catch (err: any) {
        console.error("Frontend - ShipStatus error:", err.response?.data || err.message);
        setStatus("error");
      }
    };

    fetchStatus();
  }, [shipId, token]);

  const statusTranslations: { [key: string]: string } = {
    accepted: "Đã chấp nhận",
    assigned: "Đã giao cho shipper",
    in_progress: "Đang xử lý",
    delivering: "Đang giao",
    success: "Thành công",
    failed: "Thất bại",
    "not-found": "Không tìm thấy đơn hàng",
    error: "Không lấy được trạng thái",
  };

  return (
    <div>
      <h2>🚚 Trạng thái đơn hàng</h2>
      <p>{statusTranslations[status] || status}</p>
    </div>
  );
};

export default ShipStatus;