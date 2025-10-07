import React from 'react';
import { Link } from 'react-router-dom';
import VoucherForm from '../../components/user/VoucherForm';
import { useAuth } from '../../context/AuthProvider';

const VoucherPage: React.FC = () => {
  const { token } = useAuth() as { token?: string }; // sửa nếu useAuth khác

  const isAuthenticated = !!token;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">Voucher</h1>

      {isAuthenticated ? (
        <VoucherForm />
      ) : (
        <div className="text-red-500">
          Vui lòng <Link to="/login" className="text-amber-600 underline">đăng nhập</Link> để lưu và sử dụng voucher.
        </div>
      )}
    </div>
  );
};

export default VoucherPage;
