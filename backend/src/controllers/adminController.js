const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Payment = require('../models/Payment');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const [
    totalRevenue,
    lastMonthRevenue,
    totalOrders,
    lastMonthOrders,
    totalCustomers,
    lastMonthCustomers,
    totalProducts,
    pendingOrders,
    lowStockProducts,
    recentOrders,
    topProducts,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
        },
      },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } }),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({
      role: 'customer',
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    }),
    Product.countDocuments(),
    Order.countDocuments({ orderStatus: { $in: ['Pending', 'Processing'] } }),
    Product.find({ stock: { $lte: 10 }, status: 'active' }).limit(10).select('name sku stock'),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('customer', 'firstName lastName email'),
    Product.find({ status: 'active' })
      .sort({ soldCount: -1 })
      .limit(5)
      .populate('category', 'name'),
  ]);

  const revenue = totalRevenue[0]?.total || 0;
  const lastRevenue = lastMonthRevenue[0]?.total || 0;
  const revenueChange = lastRevenue ? ((revenue - lastRevenue) / lastRevenue) * 100 : 0;
  const ordersChange = lastMonthOrders
    ? ((totalOrders - lastMonthOrders) / lastMonthOrders) * 100
    : 0;
  const customersChange = lastMonthCustomers
    ? ((totalCustomers - lastMonthCustomers) / lastMonthCustomers) * 100
    : 0;

  const paidOrders = await Order.countDocuments({ paymentStatus: 'paid' });
  const conversionRate = totalCustomers ? (paidOrders / totalCustomers) * 100 : 0;

  const revenueByDay = await Order.aggregate([
    {
      $match: {
        paymentStatus: 'paid',
        createdAt: { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) },
      },
    },
    {
      $group: {
        _id: { $dayOfWeek: '$createdAt' },
        revenue: { $sum: '$total' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json(
    new ApiResponse(200, {
      stats: {
        totalRevenue: revenue,
        revenueChange: Math.round(revenueChange * 10) / 10,
        totalOrders,
        ordersChange: Math.round(ordersChange * 10) / 10,
        totalCustomers,
        customersChange: Math.round(customersChange * 10) / 10,
        totalProducts,
        conversionRate: Math.round(conversionRate * 10) / 10,
        pendingOrders,
      },
      lowStockProducts,
      recentOrders,
      topProducts,
      revenueByDay,
    })
  );
});

const getCustomers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  const filter = { role: 'customer' };

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(filter);
  const customers = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .select('-password');

  const customersWithStats = await Promise.all(
    customers.map(async (customer) => {
      const orders = await Order.find({ customer: customer._id, paymentStatus: 'paid' });
      const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
      return {
        ...customer.toObject(),
        orderCount: orders.length,
        totalSpent,
      };
    })
  );

  res.json(
    new ApiResponse(200, {
      customers: customersWithStats,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    })
  );
});

const getCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).select('-password');
  if (!customer) {
    throw new ApiError(404, 'Customer not found');
  }

  const orders = await Order.find({ customer: customer._id }).sort({ createdAt: -1 });
  const totalSpent = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  res.json(new ApiResponse(200, { customer, orders, totalSpent }));
});

const updateCustomer = asyncHandler(async (req, res) => {
  const { isActive, role } = req.body;
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });

  if (!customer) {
    throw new ApiError(404, 'Customer not found');
  }

  if (isActive !== undefined) customer.isActive = isActive;
  if (role && req.user.role === 'admin' && role !== 'admin') {
    customer.role = role;
  }

  await customer.save();
  res.json(new ApiResponse(200, { customer: customer.toSafeObject() }, 'Customer updated'));
});

const getAllOrders = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    paymentStatus,
    page = 1,
    limit = 20,
    startDate,
    endDate,
  } = req.query;

  const filter = {};

  if (status) filter.orderStatus = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }

  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('customer', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json(
    new ApiResponse(200, {
      orders,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    })
  );
});

const getAdminOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'firstName lastName email phone')
    .populate('items.product', 'name images slug');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  res.json(new ApiResponse(200, { order }));
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  await order.save();
  res.json(new ApiResponse(200, { order }, 'Order updated'));
});

const getInventory = asyncHandler(async (req, res) => {
  const { lowStock, search, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (lowStock === 'true') {
    filter.stock = { $lte: 10 };
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name')
    .sort({ stock: 1 })
    .skip(skip)
    .limit(Number(limit));

  res.json(
    new ApiResponse(200, {
      products,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    })
  );
});

const updateStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { stock },
    { new: true, runValidators: true }
  );

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.json(new ApiResponse(200, { product }, 'Stock updated'));
});

const getAllReviews = asyncHandler(async (req, res) => {
  const { rating, search, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (rating) filter.rating = Number(rating);

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Review.countDocuments(filter);
  const reviews = await Review.find(filter)
    .populate('user', 'firstName lastName email')
    .populate('product', 'name slug images')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json(
    new ApiResponse(200, {
      reviews,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    })
  );
});

const moderateReview = asyncHandler(async (req, res) => {
  const { isApproved } = req.body;
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { isApproved },
    { new: true }
  ).populate('user', 'firstName lastName').populate('product', 'name');

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  const { updateProductRating } = require('../services/reviewService');
  await updateProductRating(review.product._id);

  res.json(new ApiResponse(200, { review }, 'Review moderated'));
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  const productId = review.product;
  await review.deleteOne();

  const { updateProductRating } = require('../services/reviewService');
  await updateProductRating(productId);

  res.json(new ApiResponse(200, null, 'Review deleted'));
});

module.exports = {
  getDashboardStats,
  getCustomers,
  getCustomer,
  updateCustomer,
  getAllOrders,
  getAdminOrder,
  updateOrderStatus,
  getInventory,
  updateStock,
  getAllReviews,
  moderateReview,
  deleteReview,
};
