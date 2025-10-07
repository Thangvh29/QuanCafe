// Layout.tsx
import { useAuth } from "../context/AuthProvider";
import NavbarGuest from "../pages/guest/NavbarGuest";
import NavbarAdmin from "../pages/admin/NavbarAdmin";
import NavbarUser from "../pages/user/NavbarUser";
import { Outlet } from "react-router-dom";
import Footer from "../components/Footer";

const Layout = () => {
  const { role } = useAuth();

  let NavbarComponent = NavbarGuest; // Default
  if (role === "admin") NavbarComponent = NavbarAdmin;
  else if (role === "user") NavbarComponent = NavbarUser;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <NavbarComponent />
      </header>

      <main className="flex-grow w-full max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 py-6 sm:py-8">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
