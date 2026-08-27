const express = require('express');
const wishlistController = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', wishlistController.getWishlist);
router.post('/', wishlistController.addToWishlist);
router.delete('/:itemId', wishlistController.removeFromWishlist);
router.post('/:itemId/move-to-cart', wishlistController.moveToCart);
router.delete('/', wishlistController.clearWishlist);

module.exports = router;
