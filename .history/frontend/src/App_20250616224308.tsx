import { useState, useEffect } from "react";
import "./App.css";
import LoginRegister from "./pages/auth/LoginRegister"; // Điều chỉnh đường dẫn nếu cần

function App() {
  const [count, setCount] = useState(0); // Bộ đếm lượt truy cập

  useEffect(() => {
    setCount((prevCount) => prevCount + 1);
  }, []);

  return (
    <>
      

      <div className="">
        <LoginRegister />
      </div>
    </>
  );
}

export default App;