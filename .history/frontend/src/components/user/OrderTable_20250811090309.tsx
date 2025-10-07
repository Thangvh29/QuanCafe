import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QrCode, Table as TableIcon } from 'lucide-react';
import type { Table } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { Scanner } from '@yudiel/react-qr-scanner';

const OrderTable: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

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

  useEffect(() => {
    if (token) fetchTables();
  }, [token]);

  const handleScanResult = async (result: string) => {
    try {
      await axios.put(
        `/api/user/order/table/${result}/scan-qr`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setScanning(false);
      fetchTables(); // Refetch để cập nhật status
      navigate('/order/menu');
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
      fetchTables(); // Refetch để cập nhật status
      navigate('/order/menu');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể chọn bàn.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600';
      case 'occupied': return 'text-red-600';
      case 'booked': return 'text-orange-600';
      default: return 'text-gray-500';
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="p-4">
      {/* Quét QR */}
      <button onClick={() => setScanning(!scanning)} className="bg-amber-600 text-white px-4 py-2 rounded mb-4">
        <QrCode size={18} /> Quét QR
      </button>
      {scanning && <Scanner onResult={handleScanResult} onError={(error) => setError(error?.message)} />}

      {/* Danh sách bàn */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
          <div key={table._id} className="bg-white rounded-lg shadow p-4 space-y-3 flex flex-col items-center">
            {table.image && <img src={table.image} alt={`Bàn ${table.tableNumber}`} className="w-full h-40 object-cover rounded" />}
            <div className="text-center">
              <p className="font-bold text-lg">Bàn {table.tableNumber}</p>
              <p className="text-sm text-gray-500">Ghế: {table.seatCount}</p>
              <p className={`text-sm font-medium ${getStatusColor(table.status)}`}>
                {table.status === 'available' ? 'Trống' : table.status === 'occupied' ? 'Đang phục vụ' : 'Đã đặt'}
              </p>
            </div>
            <button
              onClick={() => handleChooseTable(table.tableNumber)}
              disabled={table.status !== 'available'}
              className={`mt-2 bg-amber-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-amber-700 ${
                table.status !== 'available' ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <TableIcon size={18} />
              Chọn bàn
            </button>
          </div>
        ))}
      </div>

      {/* Nhập số bàn */}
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

export default OrderTable;