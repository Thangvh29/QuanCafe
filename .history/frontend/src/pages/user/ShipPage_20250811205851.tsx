// src/pages/user/ShipPage.tsx
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SliderbarShip from "../../components/user/SliderbarShip";
import { useAuth } from "../../context/AuthProvider";

const ShipPage: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role !== "user") {
      navigate("/login");
    }
  }, [role, navigate]);

  return (
    <div className="container mx-auto min-h-[calc(100vh-4rem)]">
      <SliderbarShip />
    </div>
  );
};

export default ShipPage;
