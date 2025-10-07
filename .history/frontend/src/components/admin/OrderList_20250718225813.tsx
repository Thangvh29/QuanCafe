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

  // Debug state - có thể xóa sau khi fix
  useEffect(() => {
    console.log('Modal state:', { isModalOpen, hasSelectedOrder: !!selectedOrder });
  }, [isModalOpen, selectedOrder]);

  const handleEdit = (order: Order) => {
    console.log('Opening edit modal for order:', order._id);
    setSelectedOrder(order);
    setIsModalOpen(true);
    onEditOrder(order);
  };

  const handleCloseModal = () => {
    console.log('Closing modal...');
    setIsModalOpen(false);
    // Không cần setTimeout, reset ngay lập tức
    setSelectedOrder(null);
  };

  const handleSaveOrder = () => {
    console.log('Order saved, refreshing data...');
    onOrderUpdate();
    // Đóng modal sau khi save thành công
    setIsModalOpen(false);
    setSelectedOrder(null);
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
          `${menuItems.find((m) => m._id === i.item)?.name || 'Unknown'} (x${i.quantity})`
      )
      .join(', ');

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

  return (
    <div className="bg-white shadow-lg rounded-xl p-4 md:p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-800">Danh sách đơn hàng</h2>
      
      {/* Search and Filter */}
      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <Input
          type="text"
          placeholder="Tìm theo tên khách hoặc số bàn"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-64"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Đang chờ</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Hủy</option>
        </Select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="p-3 border-b">Bàn</th>
              <th className="p-3 border-b">Khách hàng</th>
              <th className="p-3 border-b">Thời gian</th>
              <th className="p-3 border-b">Món</th>
              <th className="p-3 border-b">Tổng tiền</th>
              <th className="p-3 border-b">Trạng thái</th>
              <th className="p-3 border-b">Thanh toán</th>
              <th className="p-3 border-b">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders?.length ? (
              paginatedOrders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50">
                  <td className="p-3 border-b">{order.tableNumber ?? 'Giao hàng'}</td>
                  <td className="p-3 border-b">{order.customerName}</td>
                  <td className="p-3 border-b">
                    {new Date(order.orderTime).toLocaleString()}
                  </td>
                  <td className="p-3 border-b">{getItemNames(order.items)}</td>
                  <td className="p-3 border-b text-red-600 font-semibold">
                    {order.totalAmount.toLocaleString()} VNĐ
                  </td>
                  <td className="p-3 border-b capitalize">{order.status}</td>
                  <td className="p-3 border-b capitalize">{order.paymentStatus}</td>
                  <td className="p-3 border-b">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <Button
                        onClick={() => handleEdit(order)}
                        className="px-2 py-1 text-sm"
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
                        className="px-2 py-1 text-sm w-full sm:w-auto"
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
                <td
                  colSpan={8}
                  className="p-3 text-center text-gray-500 border-b"
                >
                  Không có đơn hàng để hiển thị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-4">
        <Button
          variant="secondary"
          onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
        >
          Trước
        </Button>
        <span className="px-4 py-2 text-sm text-gray-600">
          Trang {currentPage} / {totalPages}
        </span>
        <Button
          variant="secondary"
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={currentPage >= totalPages}
        >
          Sau
        </Button>
      </div>

      {/* Modal */}
      {isModalOpen && selectedOrder && (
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