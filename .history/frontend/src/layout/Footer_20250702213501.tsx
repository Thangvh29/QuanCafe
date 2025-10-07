const Footer = () => {
  return (
    <footer className="bg-gradient-to-r from-[#0f2027] via-[#203a43] to-[#2c5364] text-white py-10 shadow-inner">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 space-y-6 text-center">
        {/* Logo & Copyright */}
        <p className="text-xs sm:text-sm md:text-base opacity-90 font-light tracking-wide">
          © 2025 <span className="font-semibold text-white">Coffee Shop App</span>. All rights reserved.
        </p>

        {/* Link menu */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 text-white/90 text-sm">
          <a href="/about" className="hover:underline transition duration-200">
            Giới thiệu
          </a>
          <a href="/contact" className="hover:underline transition duration-200">
            Liên hệ
          </a>
          <a href="/privacy" className="hover:underline transition duration-200">
            Chính sách bảo mật
          </a>
        </div>

        {/* Social Icons */}
        <div className="flex justify-center gap-4 mt-4">
          {[
            { name: 'Facebook', url: 'https://facebook.com', icon: '/icons/facebook.svg' },
            { name: 'Instagram', url: 'https://instagram.com', icon: '/icons/instagram.svg' },
            { name: 'Twitter', url: 'https://twitter.com', icon: '/icons/twitter.svg' },
          ].map((social) => (
            <a
              key={social.name}
              href={social.url}
              aria-label={social.name}
              className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition duration-200"
            >
              <img src={social.icon} alt={social.name} className="h-5 w-5" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
