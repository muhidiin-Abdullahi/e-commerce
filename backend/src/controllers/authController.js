const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    throw new ApiError(409, 'Email already registered');
  }

  const user = await User.create({ firstName, lastName, email, password });
  const token = generateToken(user._id);

  res.status(201).json(
    new ApiResponse(201, { user: user.toSafeObject(), token }, 'Registration successful')
  );
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated');
  }

  const token = generateToken(user._id);

  res.json(new ApiResponse(200, { user: user.toSafeObject(), token }, 'Login successful'));
});

const getMe = asyncHandler(async (req, res) => {
  res.json(new ApiResponse(200, { user: req.user.toSafeObject() }));
});

const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { firstName, lastName, phone },
    { new: true, runValidators: true }
  );

  res.json(new ApiResponse(200, { user: user.toSafeObject() }, 'Profile updated'));
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.json(new ApiResponse(200, null, 'Password changed successfully'));
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.json(new ApiResponse(200, null, 'If that email exists, a reset link has been sent'));
    return;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 3600000;
  await user.save();

  res.json(
    new ApiResponse(200, { resetToken }, 'Password reset token generated (dev mode)')
  );
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json(new ApiResponse(200, null, 'Password reset successful'));
});

const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = req.body;

  if (address.isPrimary || user.addresses.length === 0) {
    user.addresses.forEach((a) => { a.isPrimary = false; });
    address.isPrimary = true;
  }

  user.addresses.push(address);
  await user.save();

  res.status(201).json(new ApiResponse(201, { addresses: user.addresses }, 'Address added'));
});

const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  Object.assign(address, req.body);

  if (req.body.isPrimary) {
    user.addresses.forEach((a) => { a.isPrimary = false; });
    address.isPrimary = true;
  }

  await user.save();
  res.json(new ApiResponse(200, { addresses: user.addresses }, 'Address updated'));
});

const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) {
    throw new ApiError(404, 'Address not found');
  }

  const wasPrimary = address.isPrimary;
  address.deleteOne();
  if (wasPrimary && user.addresses.length > 0) {
    user.addresses[0].isPrimary = true;
  }

  await user.save();
  res.json(new ApiResponse(200, { addresses: user.addresses }, 'Address deleted'));
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  addAddress,
  updateAddress,
  deleteAddress,
};
