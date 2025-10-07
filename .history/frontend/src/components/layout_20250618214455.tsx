import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";

const LoginRegister = () => {
  const navigate = useNavigate();
  const { setRole } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("token", "fake-token");
    setRole("user");
    navigate("/");
  };

  return (
    <div className="w-full flex justify-center items-center min-h-screen">
      <div className="bg-white p-6 rounded-lg shadow-lg flex space-x-6">
        <div className="w-64">
          <h2 className="text-xl font-semibold mb-4">Sign In</h2>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="border p-2 mb-2 w-full rounded"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="border p-2 mb-2 w-full rounded"
          />
          <p className="text-sm text-gray-500 mb-4">Forgot Password?</p>
          <button
            type="submit"
            onClick={handleLogin}
            className="bg-teal-400 text-white p-2 w-full rounded"
          >
            SIGN IN
          </button>
          <div className="flex space-x-2 mt-4">
            <button className="bg-gray-200 p-2 w-1/2 rounded">Google</button>
            <button className="bg-gray-200 p-2 w-1/2 rounded">Facebook</button>
          </div>
        </div>
        <div className="w-64 bg-teal-300 p-6 rounded-lg text-white">
          <h2 className="text-xl font-semibold mb-4">Hello, New Friend!</h2>
          <p className="mb-4">Sign up to start your coffee adventure</p>
          <button className="bg-white text-teal-400 p-2 w-full rounded">SIGN UP</button>
        </div>
      </div>
    </div>
  );
};

export default LoginRegister;