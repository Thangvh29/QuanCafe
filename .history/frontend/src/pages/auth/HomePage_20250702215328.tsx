import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Coffee,
  ShoppingBag,
  Calendar,
  Truck,
} from "lucide-react";

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      bgImage:
        "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
      title: "Chào Mừng Đến Với Đỉnh Cà Phê",
      description: "Thưởng thức cà phê nguyên bản giữa thiên nhiên kỳ vĩ.",
      buttonText: "Khám Phá Menu",
      buttonLink: "/menu",
    },
    {
      bgImage:
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
      title: "Hành Trình Hương Vị",
      description: "Từ đồi cà phê đến tách espresso đậm đà.",
      buttonText: "Đặt Ngay",
      buttonLink: "/order",
    },
    {
      bgImage:
        "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
      title: "Không Gian Giao Cảm",
      description:
        "Trải nghiệm cà phê, âm nhạc và nghệ thuật trong một nơi.",
      buttonText: "Tìm Hiểu",
      buttonLink: "/about",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="relative w-full min-h-screen font-sans bg-white">
      {/* Hero Slider */}
      <div className="relative w-full h-screen overflow-hidden pt-16">
        {/* Optional Top Text */}
        <span className="absolute top-6 left-1/2 transform -translate-x-1/2 text-sm sm:text-base px-4 py-2 bg-black/50 text-white rounded-full backdrop-blur-md z-30">
          ☕ Cà phê không chỉ để tỉnh – mà để cảm
        </span>

        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out ${
              index === currentSlide ? "opacity-100 scale-100" : "opacity-0 scale-105"
            }`}
          >
            <div
              className="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-[8000ms] ease-out"
              style={{
                backgroundImage: `url(${slide.bgImage})`,
                transform: index === currentSlide ? "scale(1)" : "scale(1.1)",
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/70" />
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)",
                  backgroundSize: "20px 20px",
                }}
              />
            </div>

            <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 sm:px-6 lg:px-8 text-white w-full">
              <div
                className={`transition-all duration-1000 delay-300 ${
                  index === currentSlide ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                }`}
              >
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black mb-6 leading-tight">
                  <span className="bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent drop-shadow-2xl">
                    {slide.title}
                  </span>
                </h1>
                <p className="text-lg sm:text-xl lg:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed text-gray-100 font-light">
                  {slide.description}
                </p>
                <a
                  href={slide.buttonLink}
                  className="group relative px-8 py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white font-bold text-lg rounded-full shadow-2xl hover:shadow-amber-500/25 transition-all duration-500 hover:scale-105 hover:-translate-y-1 overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></span>
                  <span className="relative flex items-center space-x-2">
                    <span>{slide.buttonText}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </a>
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={prevSlide}
          className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/20 hover:scale-110 transition-all duration-300"
        >
          <ArrowRight className="w-6 h-6 rotate-180" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/20 hover:scale-110 transition-all duration-300"
        >
          <ArrowRight className="w-6 h-6" />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide ? "bg-white scale-125" : "bg-white/50 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Feature Section */}
      <div className="w-full bg-gradient-to-t from-black/80 to-transparent p-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            {[
              { icon: Coffee, title: "Cà Phê Nguyên Chất", desc: "100% Arabica" },
              { icon: ShoppingBag, title: "Giao Hàng Nhanh", desc: "30 phút" },
              { icon: Calendar, title: "Đặt Bàn Online", desc: "24/7" },
              { icon: Truck, title: "Miễn Phí Ship", desc: "Đơn > 200k" },
            ].map((feature, index) => (
              <div
                key={index}
                className="text-center text-white group hover:scale-105 transition-transform duration-300 w-full bg-white/5 rounded-xl p-4"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:rotate-12 transition-transform duration-300">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg mb-1">{feature.title}</h3>
                <p className="text-gray-300 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;