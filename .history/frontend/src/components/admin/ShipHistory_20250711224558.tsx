import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { debounce } from 'lodash';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarShip from '../../components/admin/AdminSidebarShip';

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
  tableNumber: number;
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
  tableNumber: number;
}

const ShipManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'management' | 'history'>('management');
  const [shippings, setShippings] = useState<Shipping[]>([]);
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchOrders();
      fetchShippings(activeTab, currentPage);
    }
  }, [user, navigate, location, activeTab, currentPage]);

  const fetchOrders = debounce(async () => {
    try {
      const response = await axios.get('/api/admin/order', {
        withCredentials: true,
        headers: token ?