import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import VoucherForm from '../../components/user/VoucherForm';

const VoucherPage: React.FC = () => {
  const { token, role } = useAuth();
  const isAuthenticated = !!token && role !== 'guest';

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">Voucher</h1>

      {isAuthenticated ? (
        <>
          <p className="text-gray-500">Chọn và lưu voucher để sử dụng cho đơn hàng của bạn</p>
          <div className="pt-4">
            <VoucherForm />
          </div>
        </>
      ) : (
        <div className="text-red-500">
          Vui lòng <Link to="/login" className="text-amber-600 underline">đăng nhập</Link> để lưu và sử dụng voucher.
        </div>
      )}
    </div>
  );
};

export default VoucherPage;
