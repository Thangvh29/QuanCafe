import { useState, useEffect } from "react";
import "./App.css";
import LoginRegister from "./pages/auth/LoginRegister"; // Điều chỉnh đường dẫn nếu cần

function App() {
  const [count, setCount] = useState(0); // Bộ đếm lượt truy cập

  // Tăng bộ đếm khi component mount
  useEffect(() => {
    setCount((prevCount) => prevCount + 1);
  }, []);

  return (
    <>
      {/* Thanh điều hướng */}
      

      {/* Nội dung chính */}
      <div className="container mx-auto p-4 min-h-[calc(100vh-64px)]  items-center justify-center">
        <LoginRegister />
      </div>
    </>
  );
}

export default App;