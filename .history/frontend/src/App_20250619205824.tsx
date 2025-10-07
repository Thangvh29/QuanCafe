import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "./App.css";
import Layout from "./components/layout";
import HomePage from "./pages/auth/HomePage";
import AuthCallback from "./pages/auth/AuthCallback"; // Thêm file mới

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
        </Route>
        <Route path="/auth/success" element={<AuthCallback />} />
      </Routes>
    </Router>
  );
}

export default App;