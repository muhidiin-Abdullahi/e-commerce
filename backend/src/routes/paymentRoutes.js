const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/webhook', paymentController.handleWebhook);

router.use(protect);
router.post('/create-session', paymentController.createCheckoutSession);
router.get('/verify', paymentController.verifyPayment);

module.exports = router;
