const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-[#D7B9A2] to-[#F4A261] flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full h-[60vh] relative bg-[url('https://via.placeholder.com/1920x400?text=Da+Lat+Mountains')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black opacity-40"></div>
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 drop-shadow-lg">
            Chào Mừng Đến Với Quán Cà Phê Đỉnh Núi
          </h1>
          <p className="text-lg sm:text-xl mb-6 max-w-2xl opacity-90">
            Trải nghiệm hương vị cà phê đậm đà giữa lòng thiên nhiên Đà Lạt và
            Quảng Ninh.
          </p>
          <button
            onClick={() => navigate("/order")}
            className="py-3 px-8 bg-[#D2691E] text-white text-sm font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:bg-[#A52A2A] hover:scale-105 focus:outline-none"
          >
            Đặt Ngay
          </button>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="w-full max-w-[1920px] mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-[#A9BA9D] text-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold">
              Hành Trình Cà Phê Của Chúng Tôi
            </h2>
            <p className="text-lg">
              Được lấy cảm hứng từ những đồi chè xanh mướt của Đà Lạt và làn
              sương mờ ảo của Vịnh Hạ Long, mỗi ly cà phê là một câu chuyện về
              thiên nhiên và đam mê. Chúng tôi tự hào mang đến không gian ấm
              cúng và hương vị độc đáo.
            </p>
            <button
              onClick={() => navigate("/about")}
              className="py-2 px-6 bg-[#8B5A2B] text-white rounded-lg hover:bg-[#6B4226] transition-colors"
            >
              Tìm Hiểu Thêm
            </button>
          </div>
          <div className="h-64 bg-[url('https://via.placeholder.com/600x400?text=Coffee+Scene')] bg-cover bg-center rounded-lg"></div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="w-full max-w-[1920px] mx-auto py-16 text-center bg-[#D7B9A2]">
        <h2 className="text-3xl font-bold text-[#8B5A2B] mb-4">
          Ghé Thăm Ngay Hôm Nay
        </h2>
        <p className="text-lg text-gray-800 mb-6 max-w-xl mx-auto">
          Khám phá không gian cà phê độc đáo và đặt hàng trực tuyến để nhận ưu
          đãi đặc biệt!
        </p>
        <button
          onClick={() => navigate("/order")}
          className="py-3 px-8 bg-[#D2691E] text-white text-sm font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:bg-[#A52A2A] hover:scale-105 focus:outline-none"
        >
          Đặt Hàng Ngay
        </button>
      </section>
    </div>
  );
};

export default HomePage;
