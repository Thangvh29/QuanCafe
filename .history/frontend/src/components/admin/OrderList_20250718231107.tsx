import React, { useState, useEffect } from 'react';
import { Input, Select, Button } from '../CommonComponents';
import OrderEditModal from './OrderEditModal';
import { toast } from 'react-toastify';

interface MenuItem {
  _id?: string;
  name: string;
  image: string;
  description: string;
  type: 'beverage' | 'topping' | 'food';
}

interface OrderItem {
  item: string;
  quantity: number;
}

interface Order {
  _id?: string;
  tableNumber: number | null;
  customerName: string;
  orderTime: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

interface OrderListProps {
  orders: Order[] | undefined;
  menuItems: MenuItem[];
  onOrderUpdate: () => void;
  onEditOrder: (order: Order) => void;
}

const OrderList: React.FC<OrderListProps> = ({
  orders,
  menuItems,
  onOrderUpdate,
  onEditOrder,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const itemsPerPage = 10;

  const handleEdit = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
    onEditOrder(order);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Dùng setTimeout để đảm bảo modal đóng trước khi reset order
    setTimeout(() => {
      setSelectedOrder(null);
    }, 100);
  };

  const handleSaveOrder = () => {
    onOrderUpdate();
    handleCloseModal();
  };

  const handleStatusChange = async (
    orderId: string,
    newStatus: 'pending' | 'completed' | 'cancelled'
  ) => {
    try {
      const response = await fetch(`/api/admin/order/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ status: newStatus }),
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      toast.success('Cập nhật trạng thái thành công');
      onOrderUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Lỗi khi cập nhật trạng thái đơn hàng');
    }
  };

  const getItemNames = (items: OrderItem[]) =>
    items
      .map(
        (i) =>
          `${menuItems.find((m) => m._id === i.item)?.name || 'Không xác định'} (x${i.quantity})`
      )
      .join(', ');

  const getStatusBadge = (status: string) => {
    const statusStyles = {
      pending: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    
    const statusLabels = {
      pending: 'Đang chờ',
      completed: 'Hoàn thành',
      cancelled: 'Đã hủy',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[status as keyof typeof statusStyles]}`}>
        {statusLabels[status as keyof typeof statusLabels] || status}
      </span>
    );
  };

  const getPaymentStatusBadge = (status: string) => {
    const statusStyles = {
      pending: 'bg-orange-100 text-orange-800',
      paid: 'bg-blue-100 text-blue-800',
      refunded: 'bg-purple-100 text-purple-800',
    };
    
    const statusLabels = {
      pending: 'Chờ thanh toán',
      paid: 'Đã thanh toán',
      refunded: 'Hoàn tiền',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[status as keyof typeof statusStyles]}`}>
        {statusLabels[status as keyof typeof statusLabels] || status}
      </span>
    );
  };

  const filteredOrders = orders?.filter(
    (order) =>
      (order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        (order.tableNumber?.toString() || '').includes(search)) &&
      (statusFilter ? order.status === statusFilter : true)
  );

  const paginatedOrders = filteredOrders?.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil((filteredOrders?.length || 0) / itemsPerPage);

  // Reset trang khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Danh sách đơn hàng</h2>
        <div className="text-sm text-gray-500">
          Tổng: {filteredOrders?.length || 0} đơn hàng
        </div>
      </div>
      
      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <Input
            type="text"
            placeholder="Tìm theo tên khách hoặc số bàn..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-64"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-48"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="pending">Đang chờ</option>
            <option value="completed">Hoàn thành</option>
            <option value="cancelled">Đã hủy</option>
          </Select>
        </div>
        
        {/* Clear filters */}
        {(search || statusFilter) && (
          <Button
            variant="secondary"
            onClick={() => {
              setSearch('');
              setStatusFilter('');
            }}
            className="text-sm"
          >
            Xóa bộ lọc
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full min-w-[900px] table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Bàn</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Khách hàng</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Thời gian</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Món</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Tổng tiền</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Trạng thái</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Thanh toán</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-700">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedOrders?.length ? (
              paginatedOrders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm">
                    <span className="font-medium">
                      {order.tableNumber ?? 'Giao hàng'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {order.customerName}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(order.orderTime).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 max-w-xs">
                    <div className="truncate" title={getItemNames(order.items)}>
                      {getItemNames(order.items)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-red-600">
                    {order.totalAmount.toLocaleString('vi-VN')} VNĐ
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {getPaymentStatusBadge(order.paymentStatus)}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-center">
                      <Button
                        onClick={() => handleEdit(order)}
                        className="px-3 py-1 text-xs bg-blue-500 hover:bg-blue-600"
                      >
                        Sửa
                      </Button>
                      <Select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(
                            order._id!,
                            e.target.value as Order['status']
                          )
                        }
                        className="px-2 py-1 text-xs w-full sm:w-auto"
                      >
                        <option value="pending">Đang chờ</option>
                        <option value="completed">Hoàn thành</option>
                        <option value="cancelled">Hủy</option>
                      </Select>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div className="text-sm">
                      {search || statusFilter ? 'Không tìm thấy đơn hàng phù hợp' : 'Chưa có đơn hàng nào'}
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <Button
            variant="secondary"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 text-sm"
          >
            ← Trước
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  currentPage === page
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <Button
            variant="secondary"
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage >= totalPages}
            className="px-3 py-1 text-sm"
          >
            Sau →
          </Button>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <OrderEditModal
          order={selectedOrder}
          menuItems={menuItems}
          onClose={handleCloseModal}
          onSave={handleSaveOrder}
        />
      )}
    </div>
  );
};

export default OrderList;