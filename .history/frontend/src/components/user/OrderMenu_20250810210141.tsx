// src/components/user/OrderMenu.tsx
import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, Trash2 } from 'lucide-react';
import type { MenuItem, Order } from '../../types/types';
import { useAuth } from '../../context/AuthProvider';

const formatMoney = (value?: number) =>
  typeof value === 'number' ? value.toLocaleString('vi-VN') + ' VND' : '0 VND';

const OrderMenu: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Data
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);

  // UI state
  const [menuLoading, setMenuLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false); // for add/update/remove/confirm
  const [error, setError] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);

  // Fetch menu
  const fetchMenu = useCallback(async () => {
    if (!token) return;
    setMenuLoading(true);
    setError(null);
    try {
      const { data } = await axios.get('/api/user/order/menu', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMenuItems(Array.isArray(data.menuItems) ? data.menuItems : []);
    } catch (err: any) {
      console.error('fetchMenu error', err);
      setError(err.response?.data?.message || 'Không thể tải menu.');
    } finally {
      setMenuLoading(false);
    }
  }, [token]);

  // Fetch current pending order
  const fetchCurrentOrder = useCallback(async () => {
    if (!token) return;
    setOrderLoading(true);
    setError(null);
    try {
      const { data } = await axios.get('/api/user/order/current', {
        headers: { Authorization: `Bearer ${token}` },
      });
      // backend may return { order: null } or { order: {...} }
      setCurrentOrder(data.order ?? null);
    } catch (err: any) {
      console.error('fetchCurrentOrder error', err);
      // non-fatal: keep order null
      setCurrentOrder(null);
    } finally {
      setOrderLoading(false);
    }
  }, [token]);

  // Initial load
  useEffect(() => {
    if (!token) return;
    fetchMenu();
    fetchCurrentOrder();
  }, [token, fetchMenu, fetchCurrentOrder]);

  // Refetch order when returning to tab (useful after navigating to voucher page)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchCurrentOrder();
      }
    };
    window.addEventListener('visibilitychange', handleVisibility);
    return () => window.removeEventListener('visibilitychange', handleVisibility);
  }, [fetchCurrentOrder]);

  // Also refetch when location changes back from voucher route (simple heuristic)
  useEffect(() => {
    // if user navigates back to this route, refresh order
    fetchCurrentOrder();
  }, [location.pathname, fetchCurrentOrder]);

  // Helpers: safe access to order items
  const orderItems = currentOrder?.items ?? [];

  // Buttons state helpers
  const isActionDisabled = actionLoading;

  // Add item (quantity = 1)
  const handleAddItem = async (itemId: string) => {
    if (!token || isActionDisabled) return;
    setActionLoading(true);
    setError(null);
    try {
      const { data } = await axios.post(
        '/api/user/order/add-item',
        { itemId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(data.order ?? null);
      setShowCart(true);
    } catch (err: any) {
      console.error('handleAddItem', err);
      setError(err.response?.data?.message || 'Không thể thêm món.');
    } finally {
      setActionLoading(false);
    }
  };

  // Update item quantity
  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    if (!token || isActionDisabled) return;
    if (quantity < 1) return;
    setActionLoading(true);
    setError(null);
    try {
      const { data } = await axios.put(
        '/api/user/order/update-quantity',
        { itemId, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(data.order ?? null);
    } catch (err: any) {
      console.error('handleUpdateQuantity', err);
      setError(err.response?.data?.message || 'Không thể cập nhật số lượng.');
    } finally {
      setActionLoading(false);
    }
  };

  // Remove item
  const handleRemoveItem = async (itemId: string) => {
    if (!token || isActionDisabled) return;
    setActionLoading(true);
    setError(null);
    try {
      const { data } = await axios.delete(`/api/user/order/remove-item/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrentOrder(data.order ?? null);
    } catch (err: any) {
      console.error('handleRemoveItem', err);
      setError(err.response?.data?.message || 'Không thể xóa món.');
    } finally {
      setActionLoading(false);
    }
  };

  // Navigate to voucher page (frontend should handle applying voucher and returning)
  const handleApplyVoucher = () => {
    navigate('/user/voucher');
  };

  // Confirm order
  const handleConfirm = async () => {
    if (!token || isActionDisabled) return;
    if (!orderItems.length) {
      setError('Đơn hàng phải có ít nhất một món.');
      return;
    }
    setActionLoading(true);
    setError(null);
    try {
      const { data } = await axios.put(
        '/api/user/order/confirm',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCurrentOrder(data.order ?? null);
      setShowCart(false);
    } catch (err: any) {
      console.error('handleConfirm error', err);
      setError(err.response?.data?.message || 'Không thể xác nhận đơn.');
    } finally {
      setActionLoading(false);
    }
  };

  // Group menu items by type -> subtype
  const groupedItems = menuItems.reduce((acc: { [type: string]: { [sub: string]: MenuItem[] } }, item) => {
    if (!acc[item.type]) acc[item.type] = {};
    if (!acc[item.type][item.subtype]) acc[item.type][item.subtype] = [];
    acc[item.type][item.subtype].push(item);
    return acc;
  }, {});

  // helper: find quantity in order for a menu item id
  const getQuantityForMenuItem = (menuItemId: string) => {
    const oi = orderItems.find((o: any) => {
      // o.item might be populated object or objectId
      const itemId = typeof o.item === 'object' ? (o.item._id ?? o.item) : o.item;
      return itemId?.toString() === menuItemId;
    });
    return oi ? oi.quantity : 0;
  };

  // render loading / errors
  if (menuLoading) return <p className="text-gray-600">Đang tải menu...</p>;
  if (error) {
    // show error but still render UI so user can retry
    // you can also use a toast system instead
  }

  return (
    <div className="space-y-6 relative">
      <h2 className="text-2xl font-bold text-gray-800">Chọn món</h2>

      {error && <div className="text-red-500 p-2 bg-red-50 rounded">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(groupedItems).map(([type, subtypes]) => (
          <div key={type} className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-xl font-semibold mb-2 capitalize">{type}</h3>

            {Object.entries(subtypes).map(([subtype, items]) => (
              <div key={subtype} className="mb-3">
                <h4 className="text-lg font-medium mb-2 capitalize">{subtype}</h4>

                {items.map((item) => {
                  const qty = getQuantityForMenuItem(item._id);
                  return (
                    <div key={item._id} className="border-b py-2 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">{formatMoney(item.price)}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* show quantity inline if already in cart */}
                        {qty > 0 ? (
                          <div className="flex items-center gap-1 border rounded px-2">
                            <button
                              aria-label={`Giảm ${item.name}`}
                              onClick={() => handleUpdateQuantity(item._id, qty - 1)}
                              disabled={isActionDisabled}
                              className="p-1"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="px-2">{qty}</span>
                            <button
                              aria-label={`Tăng ${item.name}`}
                              onClick={() => handleUpdateQuantity(item._id, qty + 1)}
                              disabled={isActionDisabled}
                              className="p-1"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddItem(item._id)}
                            disabled={isActionDisabled}
                            className="bg-amber-600 text-white px-3 py-1 rounded"
                          >
                            Thêm
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Cart floating button */}
      <button
        onClick={() => {
          setShowCart(true);
        }}
        className="fixed bottom-4 right-4 bg-amber-600 text-white p-4 rounded-full shadow-lg flex items-center gap-2 z-40"
        aria-label="Mở giỏ hàng"
      >
        <ShoppingCart />
        <span className="sr-only">Giỏ hàng</span>
        <span className="text-sm">
          {orderItems.length ? ` (${orderItems.length})` : ''}
        </span>
      </button>

      {/* Cart modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Giỏ hàng</h3>
              <button onClick={() => setShowCart(false)} className="text-gray-600">Đóng</button>
            </div>

            {orderLoading ? (
              <p className="text-gray-600">Đang tải đơn...</p>
            ) : orderItems.length === 0 ? (
              <p className="text-gray-600">Giỏ hàng trống.</p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-auto">
                {orderItems.map((orderItem: any) => {
                  // get populated item object if exists
                  const itemObj = typeof orderItem.item === 'object' ? orderItem.item : null;
                  const itemName = itemObj?.name ?? 'Món không xác định';
                  const itemPrice = itemObj?.price ?? 0;
                  return (
                    <div key={typeof orderItem.item === 'object' ? (orderItem.item._id ?? orderItem.item) : orderItem.item} className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">{itemName}</p>
                        <p className="text-sm text-gray-600">{formatMoney(itemPrice)} x {orderItem.quantity}</p>
                      </div>
                      <div className="flex gap-2 items-center">
                        <button onClick={() => handleUpdateQuantity(itemObj?._id ?? orderItem.item, orderItem.quantity - 1)} disabled={isActionDisabled}><Minus /></button>
                        <span>{orderItem.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(itemObj?._id ?? orderItem.item, orderItem.quantity + 1)} disabled={isActionDisabled}><Plus /></button>
                        <button onClick={() => handleRemoveItem(itemObj?._id ?? orderItem.item)} disabled={isActionDisabled} title="Xóa"><Trash2 /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4">
              <p className="font-bold">Tổng: {formatMoney(currentOrder?.totalAmount)}</p>
              <div className="mt-3 grid gap-2">
                <button onClick={handleApplyVoucher} className="bg-green-600 text-white px-4 py-2 rounded" disabled={isActionDisabled}>
                  Sử dụng Voucher
                </button>
                <button
                  onClick={handleConfirm}
                  className={`px-4 py-2 rounded ${orderItems.length ? 'bg-amber-600 text-white' : 'bg-gray-300 text-gray-700 cursor-not-allowed'}`}
                  disabled={!orderItems.length || isActionDisabled}
                >
                  {actionLoading ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderMenu;
