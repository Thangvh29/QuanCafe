// App.tsx
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "./App.css";
import Layout from "./components/layout"; // Đảm bảo đường dẫn đúng
import HomePage from "./pages/auth/HomePage"; // Đảm bảo đường dẫn đúng
import LoginRegister from "./pages/auth/LoginRegister";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="/login" element={<LoginRegister />} />
          {/* Thêm các route khác nếu cần */}
        </Route>
      </Routes>
    </Router>
  );
}

export default App;