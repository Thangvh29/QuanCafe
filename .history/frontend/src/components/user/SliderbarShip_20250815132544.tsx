import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import ShipForm from "./ShipForm";
import ShipStatus from "./ShipStatus";
import ShipHistory from "./ShipHistory";

const SliderbarShip: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"form" | "status" | "history">("form");
  const [shipId, setShipId] = useState(""); // Thêm state cho shipId

  useEffect(() => {
    // Lấy từ localStorage sau khi create từ ShipForm
    const storedShipId = localStorage.getItem('lastShipId');
    if (storedShipId) {
      setShipId(storedShipId);
    }
  }, []);

  const tabs = [
    { id: "form", label: "🛵 Đặt hàng" },
    { id: "status", label: "📦 Trạng thái" },
    { id: "history", label: "📜 Lịch sử" },
  ];

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col md:flex-row bg-gray-50">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-white shadow-md border-r">
        <nav className="flex md:flex-col justify-around md:justify-start">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full text-left px-4 py-3 border-b md:border-b-0 md:border-r-0 font-medium transition ${
                activeTab === tab.id
                  ? "bg-amber-500 text-white"
                  : "hover:bg-amber-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
        className="flex-1 p-4 overflow-y-auto"
      >
        {activeTab === "form" && <ShipForm />}
        {activeTab === "status" && (
          <div>
            {/* Thêm input để user nhập shipId nếu cần */}
            <input
              type="text"
              placeholder="Nhập mã đơn (shipId)"
              value={shipId}
              onChange={(e) => setShipId(e.target.value)}
              className="mb-4 p-2 border rounded w-full"
            />
            <ShipStatus shipId={shipId} /> {/* Pass prop */}
          </div>
        )}
        {activeTab === "history" && <ShipHistory />}
      </motion.div>
    </div>
  );
};

export default SliderbarShip;