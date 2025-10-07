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
    if (!shipId) return;

    const fetchStatus = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/api/user/ship/${shipId}/status`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setStatus(res.data.status);
      } catch (err) {
        setStatus("error");
      }
    };

    fetchStatus();
  }, [shipId]);

  return (
    <div>
      <h2>🚚 Trạng thái đơn hàng</h2>
      <p>
        {status === "loading"
          ? "Đang tải..."
          : status === "error"
          ? "Không lấy được trạng thái"
          : status}
      </p>
    </div>
  );
};

export default ShipStatus;
