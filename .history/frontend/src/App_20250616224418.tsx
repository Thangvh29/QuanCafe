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
      <nav className="bg-gray-800 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Coffee Shop App</h1>
          <div className="flex items-center space-x-4">
            <span>Visits: {count}</span>
            <button
              onClick={() => setCount(count + 1)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Increment
            </button>
          </div>
        </div>
      </nav>

      {/* Nội dung chính */}
      <div className="container mx-auto p-4 min-h-[calc(100vh-64px)] flex items-center justify-center">
        <LoginRegister />
      </div>
    </>
  );
}

export default App;