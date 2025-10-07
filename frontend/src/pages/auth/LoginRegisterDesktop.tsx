// LoginRegisterDesktop.tsx
import React from "react";

interface LoginRegisterDesktopProps {
  isRightPanelActive: boolean;
  setIsRightPanelActive: (active: boolean) => void;
  signupData: { name: string; email: string; password: string; phone: string }; // Cập nhật type
  setSignupData: (data: { name: string; email: string; password: string; phone: string }) => void;
  signinData: { name: string; email: string; password: string };
  setSigninData: (data: { name: string; email: string; password: string }) => void;
  signupError: string | null;
  setSignupError: (error: string | null) => void;
  signinError: string | null;
  setSigninError: (error: string | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  handleSignupSubmit: (e: React.FormEvent) => void;
  handleSigninSubmit: (e: React.FormEvent) => void;
  handleForgotPassword: () => void;
  handleSocialLogin: (provider: string) => void;
}

const LoginRegisterDesktop: React.FC<LoginRegisterDesktopProps> = ({
  isRightPanelActive,
  setIsRightPanelActive,
  signupData,
  setSignupData,
  signinData,
  setSigninData,
  signupError,
  setSignupError,
  signinError,
  setSigninError,
  loading,
  setLoading,
  handleSignupSubmit,
  handleSigninSubmit,
  handleForgotPassword,
  handleSocialLogin,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#f6f5f7" }}>
      <div
        className={`relative bg-white rounded-lg shadow-[0_14px_28px_rgba(0,0,0,0.25),_0_10px_10px_rgba(0,0,0,0.22)] overflow-hidden transition-all duration-400 ease-in-out ${
          isRightPanelActive ? "right-panel-active" : ""
        }`}
        style={{ width: "768px", maxWidth: "100%", minHeight: "480px" }}
      >
        {/* Sign In Container */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full transition-all duration-400 ease-in-out ${
            isRightPanelActive ? "transform translate-x-full opacity-0 z-10" : "z-20 opacity-100"
          }`}
        >
          <div className="flex flex-col justify-center items-center text-center h-full px-12 bg-white">
            <div className="w-full max-w-sm">
              <h1 className="text-2xl font-bold mb-5 text-gray-800">Sign In</h1>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Email or Username"
                  value={signinData.email}
                  onChange={(e) => setSigninData({ ...signinData, email: e.target.value, name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded transition-colors focus:outline-none focus:border-red-500"
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={signinData.password}
                  onChange={(e) => setSigninData({ ...signinData, password: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded transition-colors focus:outline-none focus:border-red-500"
                  required
                />
              </div>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-gray-600 hover:underline mt-3 mb-4"
              >
                Forgot Password?
              </button>
              {signinError && (
                <div
                  className={`text-xs mb-3 ${signinError.includes("successful") ? "text-green-600" : "text-red-600"}`}
                >
                  {signinError}
                </div>
              )}
              <button
                onClick={handleSigninSubmit}
                disabled={loading}
                className="w-full py-3 px-11 bg-gradient-to-r from-[#51cde5] to-[#47f1ab] text-white text-xs font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:from-[#4ab8c9] hover:to-[#00c873] hover:scale-105 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
              <div className="flex mt-4 space-x-2">
                <button
                  onClick={() => handleSocialLogin("google")}
                  className="flex-1 py-2 px-3 bg-white border border-gray-300 rounded text-xs hover:bg-gray-50 transition-colors"
                >
                  Google
                </button>
                <button
                  onClick={() => handleSocialLogin("facebook")}
                  className="flex-1 py-2 px-3 bg-white border border-gray-300 rounded text-xs hover:bg-gray-50 transition-colors"
                >
                  Facebook
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sign Up Container */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full transition-all duration-400 ease-in-out ${
            isRightPanelActive ? "transform translate-x-full opacity-100 z-20" : "opacity-0 z-10"
          }`}
        >
          <div className="flex flex-col justify-center items-center text-center h-full px-12 bg-white">
            <div className="w-full max-w-sm">
              <h1 className="text-2xl font-bold mb-5 text-gray-800">Sign Up</h1>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Name"
                  value={signupData.name}
                  onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded transition-colors focus:outline-none focus:border-red-500"
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={signupData.email}
                  onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded transition-colors focus:outline-none focus:border-red-500"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={signupData.phone}
                  onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded transition-colors focus:outline-none focus:border-red-500"
                  pattern="[0-9]{10}"
                  title="Please enter a 10-digit phone number"
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={signupData.password}
                  onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded transition-colors focus:outline-none focus:border-red-500"
                  required
                />
              </div>
              {signupError && (
                <div
                  className={`text-xs mt-3 mb-3 ${signupError.includes("successful") ? "text-green-600" : "text-red-600"}`}
                >
                  {signupError}
                </div>
              )}
              <button
                onClick={handleSignupSubmit}
                disabled={loading}
                className="w-full py-3 px-11 bg-gradient-to-r from-[#51cde5] to-[#47f1ab] text-white text-xs font-bold rounded-full uppercase tracking-wide transition-all duration-300 hover:from-[#4ab8c9] hover:to-[#00c873] hover:scale-105 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                {loading ? "Creating Account..." : "Sign Up"}
              </button>
              <div className="flex mt-4 space-x-2">
                <button
                  onClick={() => handleSocialLogin("google")}
                  className="flex-1 py-2 px-3 bg-white border border-gray-300 rounded text-xs hover:bg-gray-50 transition-colors"
                >
                  Google
                </button>
                <button
                  onClick={() => handleSocialLogin("facebook")}
                  className="flex-1 py-2 px-3 bg-white border border-gray-300 rounded text-xs hover:bg-gray-50 transition-colors"
                >
                  Facebook
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Overlay Container */}
        <div
          className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden transition-transform duration-400 ease-in-out z-50 ${
            isRightPanelActive ? "transform -translate-x-full" : ""
          }`}
        >
          <div
            className={`relative -left-full h-full w-full flex transition-transform duration-400 ease-in-out ${
              isRightPanelActive ? "transform translate-x-1/2" : "transform translate-x-0"
            }`}
            style={{ background: "linear-gradient(to right, #51cde5, #47f1ab)", width: "200%" }}
          >
            <div
              className={`w-1/2 flex flex-col justify-center items-center text-center text-white px-10 transition-transform duration-400 ease-in-out ${
                isRightPanelActive ? "transform translate-x-0" : "transform -translate-x-1/5"
              }`}
            >
              <h1 className="text-2xl font-bold mb-4">Welcome Back!</h1>
              <p className="text-sm mb-6 opacity-90">Sign in to continue your coffee journey</p>
              <button
                onClick={() => setIsRightPanelActive(false)}
                className="py-3 px-11 border-2 border-white text-white bg-transparent rounded-full text-xs font-bold uppercase tracking-wide transition-all duration-300 hover:bg-white hover:bg-opacity-20 hover:scale-105 focus:outline-none"
              >
                Sign In
              </button>
            </div>

            <div
              className={`w-1/2 flex flex-col justify-center items-center text-center text-white px-10 transition-transform duration-400 ease-in-out ${
                isRightPanelActive ? "transform translate-x-1/5" : "transform translate-x-0"
              }`}
            >
              <h1 className="text-2xl font-bold mb-4">Hello, New Friend!</h1>
              <p className="text-sm mb-6 opacity-90">Sign up to start your coffee adventure</p>
              <button
                onClick={() => setIsRightPanelActive(true)}
                className="py-3 px-11 border-2 border-white text-white bg-transparent rounded-full text-xs font-bold uppercase tracking-wide transition-all duration-300 hover:bg-white hover:bg-opacity-20 hover:scale-105 focus:outline-none"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>

        <div className="md:hidden absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4 z-50">
          <button
            onClick={() => setIsRightPanelActive(false)}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
              !isRightPanelActive ? "bg-red-500 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setIsRightPanelActive(true)}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
              isRightPanelActive ? "bg-red-500 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginRegisterDesktop;