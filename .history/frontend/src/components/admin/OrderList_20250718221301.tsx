const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
const [isModalOpen, setIsModalOpen] = useState(false);

const handleEdit = (order: Order) => {
  setSelectedOrder(order);
  setIsModalOpen(true);
  onEditOrder(order);
};

// ✅ Giải pháp chính: dùng setTimeout để tránh render lại ngay lập tức
const handleCloseModal = () => {
  setIsModalOpen(false);
  setTimeout(() => {
    setSelectedOrder(null);
  }, 0);
};

// Hiển thị modal
{isModalOpen && selectedOrder && (
  <OrderEditModal
    order={selectedOrder}
    menuItems={menuItems}
    onClose={handleCloseModal}
    onSave={onOrderUpdate}
  />
)}
