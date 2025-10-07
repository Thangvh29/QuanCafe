import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import type { ShipOrder } from '../../types/types';

interface GuestShipStatusProps {
  shipId: string;
}

const GuestShipStatus: React.FC<GuestShipStatusProps> = ({ shipId }) => {
  const [status, setStatus] = useState<string>('loading');
  const [createdAt, setCreatedAt] = useState<Date | null>(null);
  const [orderId, setOrderId] = useState<string>('');
  const [canCancel, setCanCancel] = useState(false);
  const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (!shipId) {
      setStatus('error');
      return;
    }

    const fetchStatus = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/guest/ship/${shipId}/status`);
        setStatus(res.data.status || 'not-found');
        setCreatedAt(new Date(res.data.createdAt));
        setOrderId(res.data.orderId);

        // Check can cancel: <5 phút và status 'accepted'
        if (res.data.status === 'accepted') {
          const diffMinutes = (Date.now() - new Date(res.data.createdAt).getTime()) / 60000;
          setCanCancel(diffMinutes <= 5);
        }
      } catch (err: any) {
        setStatus('error');
        toast.error(err.response?.data?.message || 'Không thể tải trạng thái đơn hàng.');
      }
    };

    fetchStatus();
  }, [shipId]);

  const handleCancel = async () => {
    try {
      await axios.put(`${BASE_URL}/api/guest/ship/cancel`, { orderId });
      toast.success('Đã hủy đơn hàng');
      setStatus('failed');
      setCanCancel(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể hủy đơn hàng.');
    }
  };

  const steps = [
    { status: 'accepted', label: 'Đã nhận đơn', icon: '📥' },
    { status: 'preparing', label: 'Đang chuẩn bị', icon: '🍳' },
    { status: 'delivering', label: 'Đang giao', icon: '🚚' },
    { status: 'delivered', label: 'Đã giao', icon: '✅' },
  ];

  const currentIndex = steps.findIndex((step) => step.status === status);
  const isFailed = status === 'failed';

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Trạng thái đơn hàng</h2>
      {status === 'loading' && <p className="text-gray-600">Đang tải...</p>}
      {status === 'error' && <p className="text-red-500">Vui lòng nhập mã đơn hợp lệ.</p>}
      {status === 'not-found' && <p className="text-red-500">Không tìm thấy đơn hàng.</p>}
      {status !== 'loading' && status !== 'error' && status !== 'not-found' && (
        <>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={step.status} className="flex items-center mb-6 last:mb-0">
                <div className="flex flex-col items-center mr-4">
                  <div
                    className={`w-10 h-10 flex items-center justify-center rounded-full text-xl ${
                      isFailed
                        ? 'bg-red-200 text-red-600'
                        : index <= currentIndex
                        ? 'bg-green-200 text-green-600'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {step.icon}
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-1 flex-1 ${
                        isFailed
                          ? 'bg-red-200'
                          : index < currentIndex
                          ? 'bg-green-200'
                          : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
                <div>
                  <p className="font-medium">{step.label}</p>
                  {index === currentIndex && createdAt && (
                    <p className="text-sm text-gray-500">
                      Thời gian: {new Date(createdAt).toLocaleString('vi-VN')}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {isFailed && <div className="mt-4 text-red-500 font-medium">Đơn hàng đã bị hủy</div>}
          </div>

          {canCancel && (
            <button
              onClick={handleCancel}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Hủy đơn (trong 5 phút)
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default GuestShipStatus;