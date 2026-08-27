const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  registerValidation,
  loginValidation,
  changePasswordValidation,
  addressValidation,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.put('/change-password', protect, changePasswordValidation, validate, authController.changePassword);
router.post('/addresses', protect, addressValidation, validate, authController.addAddress);
router.put('/addresses/:addressId', protect, addressValidation, validate, authController.updateAddress);
router.delete('/addresses/:addressId', protect, authController.deleteAddress);

module.exports = router;
