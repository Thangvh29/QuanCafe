// guestOrderRoutes.ts
import express from 'express';
import {
  getMenuItems,
  getCurrentOrder,
  addItemToOrder,
  updateItemQuantity,
  removeItemFromOrder,
  chooseTableForOrder,
  addNoteToOrder,
  confirmOrder,
  cancelOrder,
  addItemValidation,
  updateItemQuantityValidation,
  removeItemValidation,
  chooseTableValidation,
  addNoteValidation,
  confirmOrderValidation,
} from '../../controllers/guest/guestOrderController';

const router = express.Router();

// Get all menu items
router.get('/menu', getMenuItems);
// Get current pending order
router.get('/current', getCurrentOrder);
// Add item to order
router.post('/add-item', addItemValidation, addItemToOrder);
// Update item quantity in order
router.put('/update-quantity', updateItemQuantityValidation, updateItemQuantity);
// Remove item from order
router.delete('/remove-item/:itemId', removeItemValidation, removeItemFromOrder);
// Choose table for order
router.put('/choose-table', chooseTableValidation, chooseTableForOrder);
// Add note to order
router.put('/add-note', addNoteValidation, addNoteToOrder);
// Confirm order
router.post('/confirm', confirmOrderValidation, confirmOrder);
// Cancel order
router.put('/cancel', cancelOrder);

export default router;