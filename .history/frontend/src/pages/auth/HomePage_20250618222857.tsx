import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { motion } from "framer-motion";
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

  const slideVariants = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: "easeInOut" } },
    exit: { opacity: 0, scale: 0.8, transition: { duration: 0.5, ease: "easeInOut" } },
  };

  const textVariants = {
    initial: { y: 50, opacity: 0 },
    animate: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: { delay: i * 0.2, duration: 0.6, ease: "easeInOut" },
    }),
  };

  return (
    <div className="w-full min-h-screen">
      <Swiper
        spaceBetween={0}
        slidesPerView={1}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={true}
        modules={[Autoplay, Pagination, Navigation]}
        className="w-full h-screen sm:h-[60vh] md:h-[70vh] lg:h-screen"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index} className="relative">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.bgImage})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60"></div>
            </div>
            <motion.div
              className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-4 sm:px-6 md:px-8 lg:px-12"
              variants={slideVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <motion.h1
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 sm:mb-4 drop-shadow-lg"
                custom={0}
                variants={textVariants}
              >
                {slide.title}
              </motion.h1>
              <motion.p
                className="text-sm sm:text-base md:text-lg lg:text-xl mb-2 sm:mb-6 max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl opacity-90"
                custom={1}
                variants={textVariants}
              >
                {slide.description}
              </motion.p>
              <motion.button
                onClick={() => navigate(slide.buttonLink)}
                className="py-2 sm:py-3 px-6 sm:px-8 bg-[#D2691E] text-white text-xs sm:text-sm lg:text-base font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:bg-[#A52A2A] hover:scale-105 focus:outline-none"
                custom={2}
                variants={textVariants}
                whileHover={{ scale: 1.05, transition: { duration: 0.3 } }}
              >
                {slide.buttonText}
              </motion.button>
            </motion.div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default HomePage;