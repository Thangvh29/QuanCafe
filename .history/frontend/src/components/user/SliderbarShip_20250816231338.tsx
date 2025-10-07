import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ShipForm from "./ShipForm";
import ShipStatus from "./ShipStatus";
import ShipHistory from "./ShipHistory";

const SliderbarShip: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"form" | "status" | "history">("form");
  const [shipId, setShipId] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const storedShipId = localStorage.getItem("lastShipId");
    if (storedShipId) {
      setShipId(storedShipId);
    }
  }, []);

  const tabs = [
    { id: "form", label: "Đặt hàng", icon: "🛵" },
    { id: "status", label: "Trạng thái", icon: "📦" },
    { id: "history", label: "Lịch sử", icon: "📜" },
  ];

  const handleTabChange = (tabId: "form" | "status" | "history") => {
    setActiveTab(tabId);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] pt-16 bg-gray-100 relative">
      {/* Nút mở sidebar trên mobile */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed z-50 bottom-4 left-4 bg-amber-600 text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md md:hidden"
        title="Mở menu"
      >
        {isSidebarOpen ? "✖" : "☰"}
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 h-[calc(100vh-64px)] w-64 bg-white shadow-md z-40 transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:static md:translate-x-0 md:block`}
      >
        <nav className="py-6 space-y-2 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as any)}
              className={`block w-full text-left px-4 py-2 rounded-lg transition-all font-medium text-sm ${
                activeTab === tab.id
                  ? "bg-amber-100 text-amber-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {tab.icon} <span className="ml-2">{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Nội dung chính */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto w-full">
        <AnimatePresence mode="wait">
          {activeTab === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <ShipForm />
            </motion.div>
          )}

          {activeTab === "status" && (
            <motion.div
              key="status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <input
                type="text"
                placeholder="Nhập mã đơn (shipId)"
                value={shipId}
                onChange={(e) => setShipId(e.target.value)}
                className="mb-4 p-2 border rounded w-full"
              />
              <ShipStatus shipId={shipId} />
            </motion.div>
          )}

          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <ShipHistory />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default SliderbarShip;
