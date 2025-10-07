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
  const [currentOrder, setCurrentOrder] = useState<any>(null); // Thêm state để check order hiện tại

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

    const fetchCurrentOrder = async () => {
      try {
        const res = await axios.get('/api/user/order/current', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCurrentOrder(res.data.order);
      } catch (err) {
        console.error('Error fetching current order:', err);
      }
    };

    if (token) {
      fetchTables();
      fetchCurrentOrder();
    }
  }, [token]);

  const handleScanResult = async (result: string) => {
    try {
      await axios.put(
        `/api/user/order/table/${result}/scan-qr`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setScanning(false);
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
      navigate('/order/menu');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể chọn bàn.');
    }
  };

  const getStatusText = (status: string, qrScanLockUntil?: Date) => {
    const now = new Date();
    if (status === 'available') return 'Trống';
    if (status === 'occupied' && qrScanLockUntil && qrScanLockUntil > now) {
      return `Đang phục vụ (khóa đến ${qrScanLockUntil.toLocaleString('vi-VN')})`;
    }
    if (status === 'occupied') return 'Đang phục vụ';
    if (status === 'booked') return 'Đã đặt';
    return 'Không xác định';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600';
      case 'occupied': return 'text-red-600';
      case 'booked': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn bàn hoặc quét QR</h2>

      {currentOrder?.tableNumber && (
        <p className="text-gray-700">Bạn đã chọn bàn {currentOrder.tableNumber}. Không thể chọn lại.</p>
      )}

      <button
        onClick={() => setScanning(true)}
        className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
        disabled={!!currentOrder?.tableNumber}
      >
        <QrCode size={18} />
        Quét mã QR
      </button>

      {scanning && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 p-4">
          <Scanner
            onScan={(detectedCodes) => {
              if (detectedCodes.length > 0) handleScanResult(detectedCodes[0].rawValue);
            }}
            onError={(error) => {
              console.error('QR Scanner error:', error);
              setError('Không thể truy cập camera.');
            }}
            constraints={{ facingMode: 'environment' }}
            scanDelay={500}
          />
          <button
            onClick={() => setScanning(false)}
            className="mt-4 bg-gray-500 text-white px-4 py-2 rounded"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                {getStatusText(table.status, table.qrScanLockUntil)}
              </p>
            </div>
            <button
              onClick={() => handleChooseTable(table.tableNumber)}
              className={`mt-2 px-4 py-2 rounded flex items-center gap-2 ${
                table.status === 'available' && !currentOrder?.tableNumber
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'bg-gray-400 text-white cursor-not-allowed'
              }`}
              disabled={table.status !== 'available' || !!currentOrder?.tableNumber}
            >
              <TableIcon size={18} />
              Chọn bàn
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-2 items-center mt-6">
        <input
          type="number"
          value={selectedTable || ''}
          onChange={(e) => setSelectedTable(Number(e.target.value))}
          placeholder="Nhập số bàn"
          className="border p-2 rounded w-32"
          disabled={!!currentOrder?.tableNumber}
        />
        <button
          onClick={() => selectedTable && handleChooseTable(selectedTable)}
          className={`bg-amber-600 text-white px-4 py-2 rounded flex items-center gap-2 ${
            currentOrder?.tableNumber || !selectedTable ? 'opacity-50 cursor-not-allowed' : 'hover:bg-amber-700'
          }`}
          disabled={!!currentOrder?.tableNumber || !selectedTable}
        >
          <TableIcon size={18} />
          Chọn bàn
        </button>
      </div>
    </div>
  );
};

export default OrderTable;