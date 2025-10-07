import { useAuth } from "../context/AuthProvider";
import NavbarGuest from "../pages/guest/NavbarGuest";
import NavbarAdmin from "../pages/admin/NavbarAdmin";
import NavbarUser from "../pages/user/NavbarUser";
import { Outlet } from "react-router-dom";

const Layout = () => {
  const { role } = useAuth();

  let NavbarComponent = NavbarGuest; // Default to Guest
  if (role === "admin") NavbarComponent = NavbarAdmin;
  else if (role === "user") NavbarComponent = NavbarUser;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        {NavbarComponent && <NavbarComponent />}
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-[1920px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-[#51cde5] to-[#47f1ab] text-white py-4 sm:py-6">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 md:px-8 text-center">
          <p className="text-xs sm:text-sm opacity-90">© 2025 Coffee Shop App. All rights reserved.</p>
          <div className="mt-2 sm:mt-4 flex flex-col sm:flex-row justify-center space-y-2 sm:space-y-0 sm:space-x-4">
            <a href="/about" className="text-white hover:underline text-xs sm:text-sm">About</a>
            <a href="/contact" className="text-white hover:underline text-xs sm:text-sm">Contact</a>
            <a href="/privacy" className="text-white hover:underline text-xs sm:text-sm">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;