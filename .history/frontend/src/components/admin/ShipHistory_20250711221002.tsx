import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

interface MenuItem {
  _id: string;
  name: string;
  image: string;
  description: string;
  type: string;
}

interface Order {
  _id: string;
  customerName: string;
  tableNumber: number;
  items: { item: MenuItem; quantity: number }[];
}

interface Shipping {
  _id: string;
  shippingTime: string;
  address: string;
  phoneNumber: string;
  status: string;
  orderId: Order;
}

const ShipHistory: React.FC = () => {
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/api/admin/ship/history?page=${page}&limit=${itemsPerPage}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
        setShippings(response.data.shippings);
        setTotalPages(Math.ceil(response.data.total / itemsPerPage));
        setLoading(false);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Lỗi khi tải lịch sử đơn giao hàng');
        setLoading(false);
        toast.error(err.response?.data?.message || 'Lỗi khi tải lịch sử đơn giao hàng');
      }
    };
    fetchHistory();
  }, [page]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-10">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
        <p className="mt-2">Đang tải...</p>
      </div>
    );
  }

  if (error) {
    return <div className="text-center mt-10 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Lịch sử đơn giao hàng</h2>
      {shippings.length === 0 ? (
        <p className="text-center text-gray-500">Không có đơn giao hàng trong lịch sử</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shippings.map((shipping) => (
              <div key={shipping._id} className="border rounded-lg p-4 shadow-md bg-white">
                <h3 className="text-lg font-semibold text-gray-800">Đơn giao hàng {shipping._id}</h3>
                <p><strong>Khách hàng:</strong> {shipping.orderId.customerName}</p>
                <p><strong>SĐT:</strong> {shipping.phoneNumber}</p>
                <p><strong>Địa chỉ:</strong> {shipping.address}</p>
                <p><strong>Thời gian:</strong> {format(new Date(shipping.shippingTime), 'dd/MM/yyyy HH:mm', { locale: vi })}</p>
                <p><strong>Trạng thái:</strong> {shipping.status}</p>
                <div>
                  <h4 className="font-medium mt-2">Món ăn:</h4>
                  {shipping.orderId.items.map((orderItem, index) => (
                    <div key={index} className="flex items-center mt-2">
                      <img
                        src={orderItem.item.image}
                        alt={orderItem.item.name}
                        className="w-16 h-16 object-cover rounded mr-2"
                        onError={(e) => console.error(`Failed to load image: ${orderItem.item.image}`)}
                      />
                      <div>
                        <p>{orderItem.item.name} (x{orderItem.quantity})</p>
                        <p className="text-sm text-gray-600">{orderItem.item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-center space-x-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
            >
              Trước
            </button>
            <span className="px-4 py-2">Trang {page} / {totalPages}</span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
            >
              Sau
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ShipHistory;