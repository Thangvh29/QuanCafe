import React from "react";

interface LoginRegisterDesktopProps {
  isRightPanelActive: boolean;
  setIsRightPanelActive: (active: boolean) => void;
  signupData: { name: string; email: string; password: string };
  setSignupData: (data: { name: string; email: string; password: string }) => void;
  signinData: { email: string; password: string };
  setSigninData: (data: { email: string; password: string }) => void;
  signupError: string | null;
  signinError: string | null;
  loading: boolean;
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
  signinError,
  loading,
  handleSignupSubmit,
  handleSigninSubmit,
  handleForgotPassword,
  handleSocialLogin,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#f6f5f7" }}>
      {/* Phần còn lại giữ nguyên không thay đổi */}
      {/* Chứa toàn bộ giao diện login/signup + overlay */}
    </div>
  );
};

export default LoginRegisterDesktop;
