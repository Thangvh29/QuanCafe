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
    <div className="min-h-screen bg-gray-200 flex flex-col">
      <div className="flex justify-center">
        {NavbarComponent && <NavbarComponent />}
      </div>
      <div className="w-full flex-grow">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;