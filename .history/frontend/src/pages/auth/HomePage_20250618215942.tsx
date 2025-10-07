import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-[1920px] mx-auto bg-gray-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-[#51cde5] to-[#47f1ab] rounded-lg shadow-lg overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-white">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 animate-fade-in">Welcome to Coffee Haven</h1>
          <p className="text-lg sm:text-xl mb-6 opacity-90 max-w-2xl mx-auto">
            Discover the finest coffee blends, crafted with love and delivered to your door.
          </p>
          <button
            onClick={() => navigate("/order")}
            className="py-3 px-8 bg-white text-[#51cde5] text-sm font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:bg-opacity-90 hover:scale-105 focus:outline-none"
          >
            Order Now
          </button>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Our Signature Blends</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: "Morning Bliss", description: "A smooth, light roast to kickstart your day.", price: "$12.99" },
            { name: "Midnight Brew", description: "Bold and rich, perfect for evening vibes.", price: "$14.99" },
            { name: "Caramel Dream", description: "Sweet caramel notes with a creamy finish.", price: "$13.99" },
          ].map((product, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300"
            >
              <div className="h-48 bg-gray-200"></div> {/* Placeholder for product image */}
              <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-800">{product.name}</h3>
                <p className="text-gray-600 text-sm mt-1">{product.description}</p>
                <p className="text-[#51cde5] font-bold mt-2">{product.price}</p>
                <button
                  onClick={() => navigate("/order")}
                  className="mt-4 w-full py-2 px-4 bg-gradient-to-r from-[#51cde5] to-[#47f1ab] text-white text-sm font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:from-[#4ab8c9] hover:to-[#00c873] hover:scale-105"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-gray-100 rounded-lg py-12 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">Join the Coffee Community</h2>
        <p className="text-gray-600 mb-6 max-w-xl mx-auto">
          Sign up today to receive exclusive offers and updates on our latest blends.
        </p>
        <button
          onClick={() => navigate("/login")}
          className="py-3 px-8 bg-gradient-to-r from-[#51cde5] to-[#47f1ab] text-white text-sm font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:from-[#4ab8c9] hover:to-[#00c873] hover:scale-105"
        >
          Sign Up Now
        </button>
      </section>
    </div>
  );
};

export default HomePage;