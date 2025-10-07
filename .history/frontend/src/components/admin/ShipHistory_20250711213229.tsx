import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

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

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await axios.get('/api/admin/shipping/history', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
          withCredentials: true,
        });
        setShippings(response.data.shippings);
        setLoading(false);
      } catch (err) {
        setError('Lỗi khi tải lịch sử đơn giao hàng');
        setLoading(false);
        toast.error('Lỗi khi tải lịch sử đơn giao hàng');
      }
    };
    fetchHistory();
  }, []);

  if (loading) return <div className="text-center mt-10">Đang tải...</div>;
  if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Lịch sử đơn giao hàng</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shippings.map((shipping) => (
          <div key={shipping._id} className="border rounded-lg p-4 shadow-md">
            <h3 className="text-lg font-semibold">Đơn giao hàng {shipping._id}</h3>
            <p><strong>Khách hàng:</strong> {shipping.orderId.customerName}</p>
            <p><strong>SĐT:</strong> {shipping.phoneNumber}</p>
            <p><strong>Địa chỉ:</strong> {shipping.address}</p>
            <p><strong>Thời gian:</strong> {new Date(shipping.shippingTime).toLocaleString('vi-VN')}</p>
            <p><strong>Trạng thái:</strong> {shipping.status}</p>
            <div>
              <h4 className="font-medium">Món ăn:</h4>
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
    </div>
  );
};

export default ShipHistory;