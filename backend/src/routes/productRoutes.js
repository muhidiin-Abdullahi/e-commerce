const express = require('express');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/products', productController.getProducts);
router.get('/products/:slugOrId', productController.getProduct);
router.get('/categories', categoryController.getCategories);
router.get('/categories/:slug', categoryController.getCategory);

module.exports = router;
