import { useState, useEffect } from "react";
import "./App.css";
import LoginRegister from "./pages/auth/LoginRegister";

function App() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount((prevCount) => prevCount + 1);
  }, []);

  return (
    <div className="">
      <LoginRegister />
    </div>
  );
}

export default App;