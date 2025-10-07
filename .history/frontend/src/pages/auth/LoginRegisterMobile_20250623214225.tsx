// LoginRegisterMobile.tsx
import React, { useState } from "react";

interface LoginRegisterMobileProps {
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

const LoginRegisterMobile: React.FC<LoginRegisterMobileProps> = ({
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
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div className="w-full max-w-xs bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-around mb-6">
          <button
            onClick={() => setIsSignUp(false)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              !isSignUp ? "bg-teal-500 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setIsSignUp(true)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              isSignUp ? "bg-teal-500 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            Sign Up
          </button>
        </div>

        {isSignUp ? (
          <form onSubmit={handleSignupSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Name"
              value={signupData.name}
              onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={signupData.email}
              onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
              required
            />
            <input
              type="tel"
              placeholder="Phone"
              value={signupData.phone}
              onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
              pattern="[0-9]{10}"
              title="Please enter a 10-digit phone number"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={signupData.password}
              onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
              required
            />
            {signupError && (
              <div
                className={`text-sm ${signupError.includes("successful") ? "text-green-600" : "text-red-600"}`}
              >
                {signupError}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-teal-500 text-white rounded hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Sign Up"}
            </button>
            <div className="flex space-x-2">
              <button
                onClick={() => handleSocialLogin("google")}
                className="flex-1 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
              >
                Google
              </button>
              <button
                onClick={() => handleSocialLogin("facebook")}
                className="flex-1 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
              >
                Facebook
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSigninSubmit} className="space-y-4">
            <input
              type="text"
              placeholder="Email or Username"
              value={signinData.email}
              onChange={(e) => setSigninData({ ...signinData, email: e.target.value, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={signinData.password}
              onChange={(e) => setSigninData({ ...signinData, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
              required
            />
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm text-gray-600 hover:underline"
            >
              Forgot Password?
            </button>
            {signinError && (
              <div
                className={`text-sm ${signinError.includes("successful") ? "text-green-600" : "text-red-600"}`}
              >
                {signinError}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-teal-500 text-white rounded hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
            <div className="flex space-x-2">
              <button
                onClick={() => handleSocialLogin("google")}
                className="flex-1 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
              >
                Google
              </button>
              <button
                onClick={() => handleSocialLogin("facebook")}
                className="flex-1 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50"
              >
                Facebook
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginRegisterMobile;