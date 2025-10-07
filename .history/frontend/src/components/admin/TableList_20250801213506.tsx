import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { QRCodeCanvas } from 'qrcode.react'; // Use QRCodeCanvas instead of QRCode

interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status: 'available' | 'booked' | 'occupied';
  qrCode?: string;
}

interface TableListProps {
  onAction: () => void;
}

const TableList: React.FC<TableListProps> = ({ onAction }) => {
  const [tables, setTables] = useState<Table[]>([]);
  const [search, setSearch] = useState('');
  const [editTable, setEditTable] = useState<Table | null>(null);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await axios.get('/api/admin/booking/tables', {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setTables(response.data.tables || []);
      } catch (error) {
        toast.error(`Lỗi khi lấy danh sách bàn: ${(error as Error).message}`);
      }
    };
    fetchTables();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc muốn xóa bàn này?')) {
      try {
        await axios.delete(`/api/admin/booking/tables/${id}`, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setTables(tables.filter((table) => table._id !== id));
        toast.success('Xóa bàn thành công');
        onAction();
      } catch (error) {
        toast.error(`Lỗi khi xóa bàn: ${(error as Error).message}`);
      }
    }
  };

  const handleEdit = (table: Table) => setEditTable(table);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editTable) {
      try {
        await axios.put(`/api/admin/booking/tables/${editTable._id}`, editTable, {
          withCredentials: true,
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setTables(
          tables.map((table) =>
            table._id === editTable._id ? editTable : table
          )
        );
        setEditTable(null);
        toast.success('Cập nhật bàn thành công');
        onAction();
      } catch (error) {
        toast.error(`Lỗi khi cập nhật bàn: ${(error as Error).message}`);
      }
    }
  };

  const filteredTables = tables.filter(
    (table) =>
      table.tableNumber.toString().includes(search) ||
      table.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative">
      <div className="mb-4">
        <input
          type="text"
          placeholder="Tìm kiếm theo số bàn hoặc mô tả..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold text-amber-700 mb-4">DANH SÁCH BÀN</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-[repeat(5,1fr)] gap-4">
          {filteredTables.length > 0 ? (
            filteredTables.map((table) => (
              <div
                key={table._id}
                className="border border-gray-200 p-4 rounded-lg shadow-sm bg-white"
              >
                <p className="font-semibold text-gray-800 mb-1">
                  Bàn {table.tableNumber}
                </p>
                <img
                  src={`http://localhost:5000${table.image}`}
                  alt={`Bàn ${table.tableNumber}`}
                  className="w-full h-32 object-cover rounded mb-2"
                  onError={() => console.error(`Lỗi tải ảnh cho bàn ${table.tableNumber}: ${table.image}`)}
                />
                <div className="flex justify-center mb-2">
                  {table.qrCode ? (
                    <QRCodeCanvas
                      value={`http://localhost:3000/order?tableNumber=${table.tableNumber}`}
                      size={100}
                    />
                  ) : (
                    <p className="text-sm text-gray-500">Chưa có mã QR</p>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  {table.seatCount} ghế - {table.position}
                </p>
                <p className="text-sm text-gray-600 mt-1 mb-2">{table.description}</p>
                <p className="text-sm text-gray-500 capitalize">
                  Trạng thái: {table.status === 'available' ? 'Có sẵn' : table.status === 'booked' ? 'Đã đặt' : 'Đang sử dụng'}
                </p>
                <div className="mt-3 flex space-x-2">
                  <button
                    onClick={() => handleEdit(table)}
                    className="flex-1 px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(table._id)}
                    className="flex-1 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500">Không có bàn để hiển thị.</p>
          )}
        </div>
      </div>

      {editTable && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-white p-6 rounded-xl shadow-xl space-y-4"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-2">Chỉnh sửa bàn</h3>
            <input
              type="number"
              value={editTable.tableNumber}
              onChange={(e) =>
                setEditTable({ ...editTable, tableNumber: parseInt(e.target.value) })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="Số bàn"
              required
            />
            <input
              type="number"
              value={editTable.seatCount}
              onChange={(e) =>
                setEditTable({ ...editTable, seatCount: parseInt(e.target.value) })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="Số chỗ ngồi"
              required
            />
            <input
              type="text"
              value={editTable.image}
              onChange={(e) =>
                setEditTable({ ...editTable, image: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="URL ảnh"
              required
            />
            <input
              type="text"
              value={editTable.description}
              onChange={(e) =>
                setEditTable({ ...editTable, description: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              placeholder="Mô tả"
              required
            />
            <select
              value={editTable.position}
              onChange={(e) =>
                setEditTable({ ...editTable, position: e.target.value })
              }
              className="w-full px-4 py-2 border rounded-lg focus:ring-amber-500"
              required
            >
              <option value="Góc trái">Góc trái</option>
              <option value="Gần cửa">Gần cửa</option>
              <option value="Giữa phòng">Giữa phòng</option>
            </select>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => setEditTable(null)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TableList;