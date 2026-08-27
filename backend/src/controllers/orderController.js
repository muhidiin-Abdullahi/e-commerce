const mongoose = require('mongoose');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const {
  calculateOrderTotals,
  generateOrderNumber,
  reduceInventory,
  restoreInventory,
} = require('../services/orderService');

const getOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, paymentStatus } = req.query;
  const filter = { customer: req.user._id };

  if (status) filter.orderStatus = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .populate('items.product', 'name images slug');

  res.json(
    new ApiResponse(200, {
      orders,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    })
  );
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    customer: req.user._id,
  }).populate('items.product', 'name images slug');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.json(new ApiResponse(200, { order }));
});

const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, promoCode, items: bodyItems } = req.body;

  let items = bodyItems;
  if (!items || items.length === 0) {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, 'Cart is empty');
    }
    items = cart.items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      color: item.color,
      size: item.size,
    }));
  }

  const totals = await calculateOrderTotals(items, promoCode);

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    customer: req.user._id,
    items: totals.items,
    shippingAddress: {
      ...shippingAddress,
      email: shippingAddress.email || req.user.email,
    },
    subtotal: totals.subtotal,
    discount: totals.discount,
    shipping: totals.shipping,
    tax: totals.tax,
    total: totals.total,
    promoCode: promoCode || '',
    paymentStatus: 'pending',
    orderStatus: 'Pending',
  });

  res.status(201).json(new ApiResponse(201, { order }, 'Order created'));
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    customer: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (!['Pending', 'Confirmed'].includes(order.orderStatus)) {
    throw new ApiError(400, 'This order cannot be cancelled');
  }

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
    await restoreInventory(order.items);
  }

  await order.save();
  res.json(new ApiResponse(200, { order }, 'Order cancelled'));
});

const previewCheckout = asyncHandler(async (req, res) => {
  const { promoCode } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Cart is empty');
  }

  const items = cart.items.map((item) => ({
    product: item.product._id,
    quantity: item.quantity,
    color: item.color,
    size: item.size,
  }));

  const totals = await calculateOrderTotals(items, promoCode);
  res.json(new ApiResponse(200, { totals, items: cart.items }));
});

module.exports = {
  getOrders,
  getOrder,
  createOrder,
  cancelOrder,
  previewCheckout,
};
