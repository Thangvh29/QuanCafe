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
        const orders = res.data.orders || [];
        if (orders.length > 0) {
          setStatus(orders[0].status); // Lấy trạng thái của đơn hàng đầu tiên
        } else {
          setStatus("not-found");
        }
      } catch (err) {
        console.error("Error fetching ship status:", err);
        setStatus("error");
      }
    };

    fetchStatus();
  }, [shipId, token]);

  return (
    <div>
      <h2>🚚 Trạng thái đơn hàng</h2>
      <p>
        {status === "loading"
          ? "Đang tải..."
          : status === "error"
          ? "Không lấy được trạng thái"
          : status === "not-found"
          ? "Không tìm thấy đơn hàng"
          : status}
      </p>
    </div>
  );
};

export default ShipStatus;