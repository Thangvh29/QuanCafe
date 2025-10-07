import { useAuth } from "../context/AuthProvider";
import NavbarGuest from "../pages/guest/NavbarGuest";
import NavbarAdmin from "../pages/admin/NavbarAdmin";
import NavbarUser from "../pages/user/NavbarUser";
import { Outlet } from "react-router-dom";

const Layout = () => {
  const { role } = useAuth();

  let NavbarComponent = NavbarGuest; // Mặc định là Guest
  if (role === "admin") NavbarComponent = NavbarAdmin;
  else if (role === "user") NavbarComponent = NavbarUser;

  return (
    <div className="min-h-screen bg-gray-2000 flex flex-col items-center">
      {NavbarComponent && <NavbarComponent />}
      <div className="container mx-auto p-4 flex-grow flex items-center justify-center">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;