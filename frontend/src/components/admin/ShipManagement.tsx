import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import ShippingActions from './ShippingActions';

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
  tableNumber?: number;
  items: { item: MenuItem; quantity: number }[];
}

interface Shipping {
  _id: string;
  shippingTime: string;
  address: string;
  phoneNumber: string;
  status: 'accepted' | 'assigned' | 'in_progress' | 'delivering' | 'success' | 'failed';
  orderId: Order;
}

interface OrderOption {
  _id: string;
  customerName: string;
  tableNumber?: number;
}

interface ShipManagementProps {
  isHistory?: boolean;
  onAction: () => void;
  shippings: Shipping[];
  orders: OrderOption[];
}

const ShipManagement: React.FC<ShipManagementProps> = ({
  isHistory = false,
  onAction,
  shippings,
  orders,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fallbackImage = '/images/placeholder.jpg';

  const filteredShippings = shippings.filter(
    (s) =>
      (s.orderId?.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        (s.orderId?.tableNumber?.toString().includes(search) ?? false)) &&
      (statusFilter ? s.status === statusFilter : true)
  );

  const paginatedShippings = filteredShippings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const statusBadge = (status: Shipping['status']) => {
    const colorMap: Record<Shipping['status'], string> = {
      accepted: 'bg-blue-100 text-blue-700',
      assigned: 'bg-purple-100 text-purple-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      delivering: 'bg-orange-100 text-orange-700',
      success: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${colorMap[status]}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">
          {isHistory ? 'Lịch sử đơn giao hàng' : 'Quản lý đơn giao hàng'}
        </h2>
        <span className="text-sm text-gray-500">Tổng: {filteredShippings.length}</span>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên khách hoặc số bàn"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border rounded-lg focus:ring-amber-500 focus:outline-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="accepted">Đã nhận</option>
          <option value="assigned">Đã duyệt</option>
          <option value="in_progress">Đang làm</option>
          <option value="delivering">Đang giao</option>
          <option value="success">Thành công</option>
          <option value="failed">Đã hủy</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[1000px] table-auto">
          <thead className="bg-gray-50 text-gray-700 text-sm">
            <tr>
              <th className="px-4 py-3 text-left">Số bàn</th>
              <th className="px-4 py-3 text-left">Tên khách</th>
              <th className="px-4 py-3 text-left">SĐT</th>
              <th className="px-4 py-3 text-left">Địa chỉ</th>
              <th className="px-4 py-3 text-left">Thời gian giao</th>
              <th className="px-4 py-3 text-left">Món ăn</th>
              <th className="px-4 py-3 text-left">Trạng thái</th>
              <th className="px-4 py-3 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {paginatedShippings.length ? (
              paginatedShippings.map((s) => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{s.orderId?.tableNumber ?? 'N/A'}</td>
                  <td className="px-4 py-3">{s.orderId?.customerName ?? 'N/A'}</td>
                  <td className="px-4 py-3">{s.phoneNumber}</td>
                  <td className="px-4 py-3">{s.address}</td>
                  <td className="px-4 py-3">
                    {format(new Date(s.shippingTime), 'dd/MM/yyyy HH:mm', { locale: vi })}
                  </td>
                  <td className="px-4 py-3 space-y-1">
                    {s.orderId?.items?.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <img
                          src={item.item.image || fallbackImage}
                          alt={item.item.name}
                          className="w-8 h-8 rounded object-cover"
                          onError={(e) => (e.currentTarget.src = fallbackImage)}
                        />
                        <span className="text-sm">{item.item.name} (x{item.quantity})</span>
                      </div>
                    )) ?? 'N/A'}
                  </td>
                  <td className="px-4 py-3">{statusBadge(s.status)}</td>
                  <td className="px-4 py-3 text-center">
                    <ShippingActions
                      shippingId={s._id}
                      status={s.status}
                      onAction={onAction}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-gray-500">
                  Không có đơn giao hàng phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredShippings.length > itemsPerPage && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
          >
            ← Trước
          </button>
          <span className="text-sm pt-1">
            Trang {currentPage} / {Math.ceil(filteredShippings.length / itemsPerPage)}
          </span>
          <button
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={currentPage * itemsPerPage >= filteredShippings.length}
            className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
          >
            Sau →
          </button>
        </div>
      )}
    </div>
  );
};

export default ShipManagement;
