import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/AuthProvider";
import { toast } from "react-toastify";
import type { ShipOrder } from "../../types/types";

interface ShipStatusProps {
  shipId: string;
}

const ShipStatus: React.FC<ShipStatusProps> = ({ shipId }) => {
  const { token } = useAuth();
  const [status, setStatus] = useState<string>("loading");
  const [createdAt, setCreatedAt] = useState<Date | null>(null);
  const [orderId, setOrderId] = useState<string>("");
  const [canCancel, setCanCancel] = useState(false);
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
        setCreatedAt(new Date(res.data.createdAt));
        setOrderId(res.data.orderId);

        // Check can cancel: <5 phút và status 'accepted'
        if (res.data.status === "accepted") {
          const diffMinutes = (Date.now() - new Date(res.data.createdAt).getTime()) / 60000;
          setCanCancel(diffMinutes <= 5);
        }
      } catch (err: any) {
        console.error("Frontend - ShipStatus error:", err.response?.data || err.message);
        setStatus("error");
      }
    };

    fetchStatus();
  }, [shipId, token]);

  const handleCancel = async () => {
    try {
      await axios.post(
        `${BASE_URL}/api/user/ship/cancel`,
        { orderId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Đã hủy đơn hàng");
      setStatus("failed"); // Update local status
      setCanCancel(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Hủy thất bại");
    }
  };

  const statusTranslations: { [key: string]: string } = {
    accepted: "Chờ xác nhận",
    assigned: "Đã giao shipper",
    in_progress: "Đang chuẩn bị",
    delivering: "Đang giao",
    success: "Hoàn tất",
    failed: "Đã hủy",
    "not-found": "Không tìm thấy đơn hàng",
    error: "Không lấy được trạng thái",
  };

  // Timeline steps giống Shopee
  const steps = [
    { status: "accepted", label: "Chờ xác nhận", icon: "🕒" },
    { status: "assigned", label: "Đã giao shipper", icon: "🚚" },
    { status: "in_progress", label: "Đang chuẩn bị", icon: "📦" },
    { status: "delivering", label: "Đang giao", icon: "🏍️" },
    { status: "success", label: "Hoàn tất", icon: "✅" },
  ];

  const currentIndex = steps.findIndex((s) => s.status === status);
  const isFailed = status === "failed";

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">🚚 Trạng thái đơn hàng</h2>
      {status === "loading" && <p>Đang tải...</p>}
      {status === "error" || status === "not-found" ? (
        <p className="text-red-500">{statusTranslations[status]}</p>
      ) : (
        <>
          {/* Timeline UI giống Shopee */}
          <div className="relative">
            {steps.map((step, index) => (
              <div key={step.status} className="flex items-center mb-6 last:mb-0">
                <div className="flex flex-col items-center mr-4">
                  <div
                    className={`w-10 h-10 flex items-center justify-center rounded-full text-xl ${
                      isFailed
                        ? "bg-red-200 text-red-600"
                        : index <= currentIndex
                        ? "bg-green-200 text-green-600"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {step.icon}
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-1 flex-1 ${
                        isFailed
                          ? "bg-red-200"
                          : index < currentIndex
                          ? "bg-green-200"
                          : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
                <div>
                  <p className="font-medium">{step.label}</p>
                  {index === currentIndex && createdAt && (
                    <p className="text-sm text-gray-500">
                      Thời gian: {new Date(createdAt).toLocaleString("vi-VN")}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {isFailed && (
              <div className="mt-4 text-red-500 font-medium">Đơn hàng đã bị hủy</div>
            )}
          </div>

          {/* Nút hủy nếu eligible */}
          {canCancel && (
            <button
              onClick={handleCancel}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Hủy đơn (trong 5 phút)
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default ShipStatus;