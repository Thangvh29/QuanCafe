import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Order {
  _id?: string;
  tableNumber: number | null;
  customerName: string;
  orderTime: string;
  items: { item: string; quantity: number }[];
  totalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

interface ModalContextType {
  isModalOpen: boolean;
  selectedOrder: Order | null;
  openModal: (order: Order) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const openModal = (order: Order) => {
    console.log('Opening modal for order:', order._id);
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    console.log('Closing modal');
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  return (
    <ModalContext.Provider value={{ isModalOpen, selectedOrder, openModal, closeModal }}>
      {children}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};