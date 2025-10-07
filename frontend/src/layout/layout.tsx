import { useAuth } from "../context/AuthProvider";
import NavbarGuest from "../pages/guest/NavbarGuest";
import NavbarAdmin from "../pages/admin/NavbarAdmin";
import NavbarUser from "../pages/user/NavbarUser";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";

const Layout = () => {
  const { role } = useAuth();

  let NavbarComponent = NavbarGuest;
  if (role === "admin") NavbarComponent = NavbarAdmin;
  else if (role === "user") NavbarComponent = NavbarUser;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f5f2] text-gray-800 scroll-smooth">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white shadow-md w-full">
        <NavbarComponent />
      </header>

      {/* Main content */}
      <main className="flex-grow w-full px-4 sm:px-6 lg:px-12 py-6 sm:py-10">
        <div className="max-w-screen-2xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
