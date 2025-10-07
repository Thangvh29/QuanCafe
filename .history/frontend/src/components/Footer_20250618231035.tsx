// Footer.tsx
const Footer = () => {
    return (
      <footer className="bg-gradient-to-r from-[#0f2027] via-[#203a43] to-[#2c5364] text-white py-8 shadow-inner">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 text-center">
          <p className="text-xs sm:text-sm md:text-base opacity-90 font-light">
            © 2025 Coffee Shop App. All rights reserved.
          </p>
          <div className="mt-4 flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-8 text-white/90">
            <a
              href="/about"
              className="hover:text-white transition duration-200 ease-in-out text-xs sm:text-sm md:text-base"
            >
              About
            </a>
            <a
              href="/contact"
              className="hover:text-white transition duration-200 ease-in-out text-xs sm:text-sm md:text-base"
            >
              Contact
            </a>
            <a
              href="/privacy"
              className="hover:text-white transition duration-200 ease-in-out text-xs sm:text-sm md:text-base"
            >
              Privacy Policy
            </a>
          </div>
          <div className="mt-6 flex justify-center space-x-6">
            <a href="https://facebook.com" aria-label="Facebook" className="hover:scale-110 transform transition duration-200">
              <img src="/icons/facebook.svg" alt="Facebook" className="h-5 w-5" />
            </a>
            <a href="https://instagram.com" aria-label="Instagram" className="hover:scale-110 transform transition duration-200">
              <img src="/icons/instagram.svg" alt="Instagram" className="h-5 w-5" />
            </a>
            <a href="https://twitter.com" aria-label="Twitter" className="hover:scale-110 transform transition duration-200">
              <img src="/icons/twitter.svg" alt="Twitter" className="h-5 w-5" />
            </a>
          </div>
        </div>
      </footer>
    );
  };
  
  export default Footer;