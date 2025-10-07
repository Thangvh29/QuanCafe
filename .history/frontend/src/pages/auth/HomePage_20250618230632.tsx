import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import { motion } from "framer-motion";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { ArrowRight } from "lucide-react";
import "../../assets/style/pages/guest/HomePage.css"

const HomePage = () => {
  const navigate = useNavigate();

  const slides = [
    {
      bgImage: "/images/coffee1.jpg",
      title: "Chào Mừng Đến Với Đỉnh Cà Phê",
      description: "Thưởng thức cà phê nguyên bản giữa thiên nhiên kỳ vĩ.",
      buttonText: "Khám Phá Menu",
      buttonLink: "/menu",
    },
    {
      bgImage: "/images/coffee2.jpg",
      title: "Hành Trình Hương Vị",
      description: "Từ đồi cà phê đến tách espresso đậm đà.",
      buttonText: "Đặt Ngay",
      buttonLink: "/order",
    },
    {
      bgImage: "/images/coffee3.jpg",
      title: "Không Gian Giao Cảm",
      description: "Trải nghiệm cà phê, âm nhạc và nghệ thuật trong một nơi.",
      buttonText: "Tìm Hiểu",
      buttonLink: "/about",
    },
  ];

  const slideVariants = {
    initial: { opacity: 0, scale: 1.05 },
    animate: {
      opacity: 1,
      scale: 1,
      transition: { duration: 1 },
    },
    exit: {
      opacity: 0,
      scale: 1.1,
      transition: { duration: 0.6 },
    },
  };

  const textVariants = {
    initial: { y: 30, opacity: 0 },
    animate: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: {
        delay: i * 0.3,
        duration: 0.8,
      },
    }),
  };

  return (
    <div className="w-full min-h-screen font-sans">
      <Swiper
        slidesPerView={1}
        loop
        autoplay={{ delay: 6000 }}
        pagination={{ clickable: true }}
        navigation
        modules={[Autoplay, Pagination, Navigation]}
        className="w-full h-screen"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={index} className="relative">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
              style={{ backgroundImage: `url(${slide.bgImage})` }}
            >
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            </div>
            <motion.div
              className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4 sm:px-6 md:px-10 lg:px-20 text-white"
              variants={slideVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <motion.h1
                className="text-white font-extrabold mb-4 drop-shadow-xl"
                style={{
                  fontSize: "clamp(2rem, 5vw, 4rem)", // responsive size
                  maxWidth: "90%",
                }}
                custom={0}
                variants={textVariants}
              >
                {slide.title}
              </motion.h1>
              <motion.p
                className="opacity-90 mb-6"
                style={{
                  fontSize: "clamp(1rem, 2.5vw, 1.5rem)",
                  maxWidth: "700px",
                  lineHeight: "1.6",
                }}
                custom={1}
                variants={textVariants}
              >
                {slide.description}
              </motion.p>
              <motion.button
                onClick={() => navigate(slide.buttonLink)}
                className="flex items-center gap-2 py-3 px-8 bg-gradient-to-r from-[#D2691E] to-[#A0522D] text-white font-bold text-sm uppercase rounded-full shadow-lg hover:scale-105 transition-transform duration-300"
                custom={2}
                variants={textVariants}
              >
                {slide.buttonText}
                <ArrowRight size={18} />
              </motion.button>
            </motion.div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default HomePage;
