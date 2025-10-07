import React from "react";
import { useNavigate } from "react-router-dom";
import "../../assets/style/pages/notfound/NotFound.css"; // CSS riêng

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="notfound-container">
      <div className="coffee-icon">☕</div>
      <h1 className="notfound-title">404 - Cà phê đổ mất rồi!</h1>
      <p className="notfound-subtitle">
        Có vẻ bạn đã pha sai công thức, trang này không tồn tại.
      </p>
      <button onClick={() => navigate("/")} className="notfound-button">
        Quay về Trang chủ
      </button>
    </div>
  );
};

export default NotFound;
