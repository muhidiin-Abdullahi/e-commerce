const express = require('express');
const cartController = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', cartController.getCart);
router.post('/items', cartController.addToCart);
router.put('/items/:itemId', cartController.updateCartItem);
router.delete('/items/:itemId', cartController.removeFromCart);
router.delete('/', cartController.clearCart);
router.post('/items/:itemId/save', cartController.saveForLater);
router.post('/saved/:itemId/move', cartController.moveToCart);
router.post('/promo', cartController.applyPromo);

module.exports = router;
