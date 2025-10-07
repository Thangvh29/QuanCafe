import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QrCode, Table as TableIcon } from 'lucide-react';
import type { Table } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';
import { useNavigate } from 'react-router-dom';

const OrderTable: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await axios.get('/api/user/booking/tables', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setTables(res.data.tables || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchTables();
  }, [token]);

  const handleScanQR = async (tableId: string) => {
    try {
      await axios.put(
        `/api/user/order/table/${tableId}/scan-qr`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate('/order/menu'); // chuyển sang giao diện gọi món
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể quét QR.');
    }
  };

  const handleChooseTable = async (tableNumber: number) => {
    try {
      await axios.put(
        '/api/user/order/choose-table',
        { tableNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate('/order/menu');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể chọn bàn.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'text-green-600';
      case 'occupied':
        return 'text-red-600';
      case 'reserved':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn bàn hoặc quét QR</h2>

      {/* Danh sách bàn */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
          <div
            key={table._id}
            className="bg-white rounded-lg shadow p-4 space-y-3 flex flex-col items-center"
          >
            {/* Ảnh bàn */}
            {table.image && (
              <img
                src={table.image}
                alt={`Bàn ${table.tableNumber}`}
                className="w-full h-40 object-cover rounded"
              />
            )}

            {/* Thông tin bàn */}
            <div className="text-center">
              <p className="font-bold text-lg">Bàn {table.tableNumber}</p>
              <p className="text-sm text-gray-500">Ghế: {table.seatCount}</p>
              <p className={`text-sm font-medium ${getStatusColor(table.status)}`}>
                {table.status === 'available'
                  ? 'Trống'
                  : table.status === 'occupied'
                  ? 'Đang phục vụ'
                  : 'Đã đặt'}
              </p>
            </div>

            {/* QR code */}
            {table.qrCodeImage && (
              <img
                src={table.qrCodeImage}
                alt="QR Code"
                className="w-24 h-24 object-contain cursor-pointer hover:scale-105 transition"
                onClick={() => handleScanQR(table._id)}
              />
            )}

            {/* Nút chọn bàn */}
            {table.status === 'available' && (
              <button
                onClick={() => handleChooseTable(table.tableNumber)}
                className="mt-2 bg-amber-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-amber-700"
              >
                <TableIcon size={18} />
                Chọn bàn
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Chọn bàn bằng nhập số */}
      <div className="flex gap-2 items-center mt-6">
        <input
          type="number"
          value={selectedTable || ''}
          onChange={(e) => setSelectedTable(Number(e.target.value))}
          placeholder="Nhập số bàn"
          className="border p-2 rounded w-32"
        />
        <button
          onClick={() => selectedTable && handleChooseTable(selectedTable)}
          className="bg-amber-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-amber-700"
        >
          <TableIcon size={18} />
          Chọn bàn
        </button>
      </div>
    </div>
  );
};

export default OrderTable; ở giao diện này tôi cần một chỗ khi người dùng ấn vào sẽ kích hoạt cam và quét mã qr, vì tôi còn in mã qr và dán vào mỗi bàn cho khách thuận lợi quét bro hiểu ý tôi chứ 