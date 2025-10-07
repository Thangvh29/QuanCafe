import { Route, Routes } from "react-router-dom";
import LoginRegister from "../pages/auth/LoginRegister";

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/auth" element={<LoginRegister />} />
      {/* Other routes */}
      <Route path="/" element={<div>Home</div>} />
    </Routes>
  );
};

export default AppRoutes;