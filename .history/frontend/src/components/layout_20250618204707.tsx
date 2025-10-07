import React from "react";
import { useAuth } from "../context/AuthProvider";
import NavbarAdmin from "../pages/admin/NavbarAdmin";
import NavbarGuest from "../pages/guest/NavbarGuest";
import NavbarUser from "../pages/user/NavbarUser";
import { Outlet } from "react-router-dom";

const Layout = () => {
  const { role } = useAuth();

  let NavbarComponent = NavbarGuest; // Default cho guest
  if (role === "admin") NavbarComponent = NavbarAdmin;
  else if (role === "user") NavbarComponent = NavbarUser;

  return (
    <div>
      <NavbarComponent />
      <main>
        <Outlet /> {/* Render nội dung của các route */}
      </main>
    </div>
  );
};

export default Layout;