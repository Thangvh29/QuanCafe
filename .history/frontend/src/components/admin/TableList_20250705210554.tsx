import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface Table {
  _id: string;
  tableNumber: number;
  seatCount: number;
  image: string;
  description: string;
  position: string;
  status: 'available' | 'booked' | 'occupied';
}

interface TableListProps {
  onAction: () => void;
}

const TableList: React.FC<TableListProps> = ({ onAction }) => {
  const [tables, setTables] = useState<Table[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await axios.get('/api/admin/tables', {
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

  const filteredTables = tables.filter(
    (table) =>
      (table.tableNumber.toString().includes(search) ||
        table.description.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter ? table.status === statusFilter : true)
  );

  const paginatedTables = filteredTables.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Danh sách bàn</h2>
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo số bàn hoặc mô tả"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="available">Có sẵn</option>
          <option value="booked">Đã đặt</option>
          <option value="occupied">Đang sử dụng</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Số Bàn</th>
              <th className="p-3 border-b">Số Ghế</th>
              <th className="p-3 border-b">Ảnh</th>
              <th className="p-3 border-b">Mô Tả</th>
              <th className="p-3 border-b">Vị Trí</th>
              <th className="p-3 border-b">Trạng Thái</th>
            </tr>
          </thead>
          <tbody>
            {paginatedTables.length > 0 ? (
              paginatedTables.map((table) => (
                <tr key={table._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{table.tableNumber}</td>
                  <td className="p-3 border-b">{table.seatCount}</td>
                  <td className="p-3 border-b">
                    <img src={table.image} alt={`Bàn ${table.tableNumber}`} className="w-16 h-16 object-cover rounded" />
                  </td>
                  <td className="p-3 border-b">{table.description}</td>
                  <td className="p-3 border-b">{table.position}</td>
                  <td className="p-3 border-b capitalize">
                    {table.status === 'available' ? 'Có sẵn' : table.status === 'booked' ? 'Đã đặt' : 'Đang sử dụng'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-3 text-center text-gray-500 border-b">
                  Không có bàn để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex justify-center gap-2 mt-4">
        <button
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Trước
        </button>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage * itemsPerPage >= filteredTables.length}
          className="px-4 py-2 bg-gray-300 text-white rounded hover:bg-gray-400 disabled:bg-gray-200"
        >
          Sau
        </button>
      </div>
    </div>
  );
};

export default TableList;