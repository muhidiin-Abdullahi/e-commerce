const Review = require('../models/Review');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { updateProductRating } = require('../services/reviewService');

const getProductReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const product = await Product.findOne({
    $or: [{ slug: req.params.productId }, { _id: req.params.productId.match(/^[0-9a-fA-F]{24}$/) ? req.params.productId : null }],
  });

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const skip = (Number(page) - 1) * Number(limit);
  const filter = { product: product._id, isApproved: true };
  const total = await Review.countDocuments(filter);

  const reviews = await Review.find(filter)
    .populate('user', 'firstName lastName')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const breakdown = await Review.aggregate([
    { $match: { product: product._id, isApproved: true } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ]);

  res.json(
    new ApiResponse(200, {
      reviews,
      breakdown,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
    })
  );
});

const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const hasPurchased = await Order.findOne({
    customer: req.user._id,
    paymentStatus: 'paid',
    'items.product': productId,
  });

  if (!hasPurchased) {
    throw new ApiError(403, 'You can only review products you have purchased');
  }

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already reviewed this product');
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    order: hasPurchased._id,
    rating,
    title,
    comment,
    isVerifiedPurchase: true,
  });

  await updateProductRating(productId);
  await review.populate('user', 'firstName lastName');

  res.status(201).json(new ApiResponse(201, { review }, 'Review submitted'));
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ _id: req.params.id, user: req.user._id });

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  Object.assign(review, req.body);
  await review.save();
  await updateProductRating(review.product);
  await review.populate('user', 'firstName lastName');

  res.json(new ApiResponse(200, { review }, 'Review updated'));
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ _id: req.params.id, user: req.user._id });

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  const productId = review.product;
  await review.deleteOne();
  await updateProductRating(productId);

  res.json(new ApiResponse(200, null, 'Review deleted'));
});

module.exports = {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
};
