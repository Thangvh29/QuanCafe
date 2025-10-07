import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QrCode, Table as TableIcon } from 'lucide-react';
import type { Table } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const OrderTable: React.FC = () => {
  const { token } = useAuth();
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get('/api/user/booking/tables', { // Giả sử có API lấy bàn cho order
          headers: { Authorization: `Bearer ${token}` },
        });
        setTables(response.data.tables || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể tải bàn.');
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchTables();
  }, [token]);

  const handleScanQR = async (tableId: string) => {
    try {
      await axios.put(`/api/user/order/table/${tableId}/scan-qr`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Cập nhật state hoặc chuyển trang
    } catch (err: any) {
      setError(err.response?.data?.message || 'Không thể quét QR.');
    }
  };

  const handleChooseTable = async () => {
    if (selectedTable) {
      try {
        await axios.put('/api/user/order/choose-table', { tableNumber: selectedTable }, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // Cập nhật
      } catch (err: any) {
        setError(err.response?.data?.message || 'Không thể chọn bàn.');
      }
    }
  };

  if (loading) return <p className="text-gray-600">Đang tải...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Chọn bàn hoặc quét QR</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
          <div key={table._id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
            <div>
              <p className="font-bold">Bàn {table.tableNumber}</p>
              <p>Ghế: {table.seatCount}</p>
              <p>Trạng thái: {table.status}</p>
            </div>
            {table.status === 'available' && (
              <button onClick={() => handleScanQR(table._id)} className="bg-amber-600 text-white px-2 py-1 rounded"><QrCode /></button>
            )}
          </div>
        ))}
      </div>
      <div>
        <input type="number" value={selectedTable || ''} onChange={(e) => setSelectedTable(Number(e.target.value))} placeholder="Số bàn" className="border p-2 rounded" />
        <button onClick={handleChooseTable} className="bg-amber-600 text-white px-4 py-2 rounded ml-2"><TableIcon /> Chọn</button>
      </div>
    </div>
  );
};

export default OrderTable;