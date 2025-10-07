import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const HomePage = () => {
  const navigate = useNavigate();

  const slides = [
    {
      bgImage: "https://via.placeholder.com/1920x800?text=Da+Lat+Mountains",
      title: "Chào Mừng Đến Với Quán Cà Phê Đỉnh Núi",
      description: "Trải nghiệm hương vị cà phê đậm đà giữa lòng thiên nhiên Đà Lạt.",
      buttonText: "Đặt Ngay",
      buttonLink: "/order",
    },
    {
      bgImage: "https://via.placeholder.com/1920x800?text=Ha+Long+Bay",
      title: "Hương Vị Từ Vịnh Hạ Long",
      description: "Thưởng thức cà phê trong không gian huyền ảo của Quảng Ninh.",
      buttonText: "Khám Phá",
      buttonLink: "/about",
    },
    {
      bgImage: "https://via.placeholder.com/1920x800?text=Coffee+Fields",
      title: "Đồi Cà Phê Xanh Mướt",
      description: "Khám phá nguồn gốc cà phê chất lượng từ vùng cao nguyên.",
      buttonText: "Tìm Hiểu Thêm",
      buttonLink: "/about",
    },
  ];

  return (
    <div className="w-full min-h-screen">
      <Swiper
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="w-full h-screen"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index} className="relative">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.bgImage})` }}
            >
              <div className="absolute inset-0 bg-black opacity-40"></div>
            </div>
            <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-4 sm:px-6 lg:px-8">
              <h1 className="text-4xl sm:text-5xl font-bold mb-4 drop-shadow-lg">{slide.title}</h1>
              <p className="text-lg sm:text-xl mb-6 max-w-2xl opacity-90">{slide.description}</p>
              <button
                onClick={() => navigate(slide.buttonLink)}
                className="py-3 px-8 bg-[#D2691E] text-white text-sm font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:bg-[#A52A2A] hover:scale-105 focus:outline-none"
              >
                {slide.buttonText}
              </button>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default HomePage;