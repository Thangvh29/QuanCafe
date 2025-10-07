// Footer.tsx
const Footer = () => {
    return (
      <footer className="bg-gradient-to-r from-[#51cde5] to-[#47f1ab] text-white py-6">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
          <p className="text-xs sm:text-sm md:text-base opacity-90">
            © 2025 Coffee Shop App. All rights reserved.
          </p>
          <div className="mt-3 flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-6">
            <a href="/about" className="hover:underline text-xs sm:text-sm md:text-base">About</a>
            <a href="/contact" className="hover:underline text-xs sm:text-sm md:text-base">Contact</a>
            <a href="/privacy" className="hover:underline text-xs sm:text-sm md:text-base">Privacy Policy</a>
          </div>
        </div>
      </footer>
    );
  };
  
  export default Footer;
  