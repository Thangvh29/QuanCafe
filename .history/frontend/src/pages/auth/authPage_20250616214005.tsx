import { useState } from "react";
import "./auth.css"; // Đặt style bạn cung cấp vào đây

const AuthPage = () => {
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);

  return (
    <div className={`container ${isRightPanelActive ? "right-panel-active" : ""}`} id="container">
      {/* Đăng nhập */}
      <div className="form-container sign-in-container">
        <form>
          <h1>Đăng nhập</h1>
          <input type="email" placeholder="Email" />
          <input type="password" placeholder="Mật khẩu" />
          <button>Đăng nhập</button>
        </form>
      </div>

      {/* Đăng ký */}
      <div className="form-container sign-up-container">
        <form>
          <h1>Đăng ký</h1>
          <input type="text" placeholder="Tên" />
          <input type="email" placeholder="Email" />
          <input type="password" placeholder="Mật khẩu" />
          <button>Đăng ký</button>
        </form>
      </div>

      {/* Overlay chuyển đổi */}
      <div className="overlay-container">
        <div className="overlay">
          <div className="overlay-panel overlay-left">
            <h1>Chào mừng trở lại!</h1>
            <p>Đăng nhập để tiếp tục sử dụng</p>
            <button className="ghost" onClick={() => setIsRightPanelActive(false)}>Đăng nhập</button>
          </div>
          <div className="overlay-panel overlay-right">
            <h1>Xin chào bạn mới!</h1>
            <p>Điền thông tin và bắt đầu hành trình cà phê ngay nào</p>
            <button className="ghost" onClick={() => setIsRightPanelActive(true)}>Đăng ký</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
