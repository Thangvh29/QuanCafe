import { useState, useEffect } from "react";
import "./App.css";
import LoginRegister from "./pages/auth/LoginRegister";

function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount((prevCount) => prevCount + 1);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <LoginRegister />
    </div>
  );
}

export default App;