import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";
import {
  Coffee,
  ShoppingBag,
  Calendar,
  Truck,
  User,
  LogOut,
  Gift,
} from "lucide-react";

const NavbarUser = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setRole } = useAuth();
  const navRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: "Coffee", icon: Coffee, path: "/" },
    { name: "Order", icon: ShoppingBag, path: "/user/order" },
    { name: "Booking", icon: Calendar, path: "/user/booking" },
    { name: "Ship", icon: Truck, path: "/user/ship" },
    { name: "Voucher", icon: Gift, path: "/user/voucher" },
    { name: "Profile", icon: User, path: "/profile" },
    { name: "Log out", icon: LogOut, path: "#", onClick: () => handleLogout() },
  ];

  useEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    const items = itemsRef.current;

    if (!nav || !indicator || !items.length) return;

    const updateIndicator = (el: HTMLElement) => {
      indicator.style.width = `${el.offsetWidth}px`;
      indicator.style.left = `${el.offsetLeft}px`;
    };

    const handleClick = (item: HTMLAnchorElement, itemData: typeof navItems[0]) => (e: MouseEvent) => {
      e.preventDefault();
      
      // Remove active class from all items
      items.forEach((el) => el?.classList.remove("is-active"));
      item.classList.add("is-active");
      updateIndicator(item);
      
      // Handle navigation or custom onClick
      if (itemData.onClick) {
        itemData.onClick();
      } else if (itemData.path && itemData.path !== "#") {
        navigate(itemData.path);
      }
      
      setIsMenuOpen(false);
    };

    // Add event listeners
    items.forEach((item, index) => {
      if (item && navItems[index]) {
        item.addEventListener("click", handleClick(item, navItems[index]));
      }
    });

    // Set active item based on current location
    const currentPath = location.pathname;
    const activeIndex = navItems.findIndex(item => 
      item.path === currentPath || 
      (item.path === "/" && currentPath === "/") ||
      (item.path !== "/" && currentPath.startsWith(item.path))
    );
    
    const activeItem = activeIndex >= 0 ? items[activeIndex] : items[0];
    if (activeItem) {
      // Remove active class from all items
      items.forEach((el) => el?.classList.remove("is-active"));
      activeItem.classList.add("is-active");
      updateIndicator(activeItem);
    }

    // Cleanup
    return () => {
      items.forEach((item, index) => {
        if (item && navItems[index]) {
          item.removeEventListener("click", handleClick(item, navItems[index]));
        }
      });
    };
  }, [navigate, location.pathname, setIsMenuOpen]);

  const handleLogout = () => {
    // Clear token
    localStorage.removeItem('token');
    // Clear any other stored user data
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    
    // Update auth context
    setRole('guest');
    
    // Navigate to home page
    navigate('/', { replace: true });
    
    // Optional: Show success message
    console.log('User logged out successfully');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-md border-b border-white/30 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer" 
            onClick={() => navigate('/')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-amber-600 to-orange-700 rounded-full flex items-center justify-center">
              <Coffee className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-amber-600 to-orange-700 bg-clip-text text-transparent">
              Đỉnh Cà Phê
            </span>
          </div>

          {/* Desktop menu */}
          <div className="relative hidden md:flex items-center space-x-1" ref={navRef}>
            {navItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <a
                  key={index}
                  href={item.path}
                  ref={(el) => {
                    if (el) itemsRef.current[index] = el;
                  }}
                  className={`relative flex items-center space-x-2 px-4 py-2 rounded-full text-gray-700 hover:text-white hover:bg-gradient-to-r from-amber-600 to-orange-600 transition-all duration-300 group ${
                    index === 0 ? "is-active" : ""
                  }`}
                >
                  <Icon className="w-4 h-4 text-amber-700 group-hover:text-white transition-transform duration-300 group-hover:scale-110" />
                  <span className="font-medium group-hover:text-white">{item.name}</span>
                </a>
              );
            })}
            <div
              className="absolute bottom-0 h-[3px] bg-amber-600 rounded-full transition-all duration-300"
              ref={indicatorRef}
            ></div>
          </div>

          {/* Mobile toggle button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors duration-200"
            aria-label="Toggle menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center space-y-1">
              <span
                className={`block h-0.5 w-6 bg-current transition-all duration-300 ${
                  isMenuOpen ? "rotate-45 translate-y-1" : ""
                }`}
              ></span>
              <span
                className={`block h-0.5 w-6 bg-current transition-all duration-300 ${
                  isMenuOpen ? "opacity-0" : ""
                }`}
              ></span>
              <span
                className={`block h-0.5 w-6 bg-current transition-all duration-300 ${
                  isMenuOpen ? "-rotate-45 -translate-y-1" : ""
                }`}
              ></span>
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMenuOpen ? "max-h-96 pb-4" : "max-h-0"
          }`}
        >
          <div className="space-y-2 pt-4 border-t border-gray-200">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <a
                  key={index}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.onClick) {
                      item.onClick();
                    } else if (item.path && item.path !== "#") {
                      navigate(item.path);
                    }
                    setIsMenuOpen(false);
                  }}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-700 hover:text-white hover:bg-gradient-to-r from-amber-600 to-orange-600 transition-all duration-300 group ${
                    location.pathname === item.path || 
                    (item.path === "/" && location.pathname === "/") ||
                    (item.path !== "/" && location.pathname.startsWith(item.path)) 
                      ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white" 
                      : ""
                  }`}
                >
                  <Icon className="w-5 h-5 text-amber-700 group-hover:text-white transition duration-200" />
                  <span className="font-medium group-hover:text-white">{item.name}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavbarUser;