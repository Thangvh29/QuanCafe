import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QrCode, Table as TableIcon } from 'lucide-react';
import type { Table } from '../../types/types';
import { Scanner } from '@yudiel/react-qr-scanner';

const GuestOrderTable: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get('/api/guest/bookings/tables');
        setTables(res.data.tables || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải danh sách bàn.');
      } finally {
        setLoading(false);
      }
    };

    fetchTables();
  }, []);

  const handleScanResult = async (result: string) => {
    try {
      await axios.put(`/api/guest/bookings/scan/${result}`);
      setScanning(false);
      // Không navigate, chỉ cập nhật trạng thái bàn
      const res = await axios.get('/api/guest/bookings/tables');
      setTables(res.data.tables || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể quét QR.');
    }
  };

  const handleChooseTable = async (tableNumber: number) => {
    try {
      setError(null);
      await axios.put('/api/guest/order/choose-table', { tableNumber });
      // Không navigate, chỉ cập nhật trạng thái bàn
      const res = await axios.get('/api/guest/bookings/tables');
      setTables(res.data.tables || []);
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
      case 'booked':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Chọn bàn</h2>
      {error && <p className="text-red-500 bg-red-100 p-2 rounded mb-4">{error}</p>}
      {loading ? (
        <p className="text-gray-600">Đang tải...</p>
      ) : tables.length === 0 ? (
        <p className="text-gray-500">Không có bàn nào khả dụng.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <div
              key={table._id}
              className="bg-white rounded-lg shadow p-4 space-y-3 flex flex-col items-center"
            >
              {table.image && (
                <img
                  src={table.image}
                  alt={`Bàn ${table.tableNumber}`}
                  className="w-full h-40 object-cover rounded"
                />
              )}
              <div className="text-center">
                <p className="font-bold text-lg">Bàn {table.tableNumber}</p>
                <p className="text-sm text-gray-500">Ghế: {table.seatCount}</p>
                <p className={`text-sm font-medium ${getStatusColor(table.status)}`}>
                  {table.status === 'available' ? 'Trống' : table.status === 'occupied' ? 'Đang phục vụ' : 'Đã đặt'}
                </p>
              </div>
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
      )}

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

      <div className="mt-6">
        <button
          onClick={() => setScanning(!scanning)}
          className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
        >
          <QrCode size={18} />
          {scanning ? 'Dừng quét' : 'Quét QR'}
        </button>
        {scanning && (
          <div className="mt-4">
            <Scanner
              onScan={(result) => handleScanResult(result)}
              onError={(error) => setError(error.message)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default GuestOrderTable;