const express = require('express');
const adminController = require('../controllers/adminController');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', adminController.getDashboardStats);

router.get('/products', productController.getProducts);
router.post('/products', productController.createProduct);
router.put('/products/:id', productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);

router.get('/categories', categoryController.getCategories);
router.post('/categories', categoryController.createCategory);
router.put('/categories/:id', categoryController.updateCategory);
router.delete('/categories/:id', categoryController.deleteCategory);

router.get('/customers', adminController.getCustomers);
router.get('/customers/:id', adminController.getCustomer);
router.put('/customers/:id', adminController.updateCustomer);

router.get('/orders', adminController.getAllOrders);
router.get('/orders/:id', adminController.getAdminOrder);
router.put('/orders/:id', adminController.updateOrderStatus);

router.get('/inventory', adminController.getInventory);
router.put('/inventory/:id', adminController.updateStock);

router.get('/reviews', adminController.getAllReviews);
router.put('/reviews/:id', adminController.moderateReview);
router.delete('/reviews/:id', adminController.deleteReview);

module.exports = router;
