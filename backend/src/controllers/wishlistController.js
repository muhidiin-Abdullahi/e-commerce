const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
    wishlist = await Wishlist.findById(wishlist._id).populate({
      path: 'items.product',
      populate: { path: 'category', select: 'name slug' },
    });
  }

  return wishlist;
};

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  res.json(new ApiResponse(200, { wishlist, count: wishlist.items.length }));
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const wishlist = await getOrCreateWishlist(req.user._id);
  const exists = wishlist.items.some(
    (item) => item.product._id.toString() === productId
  );

  if (exists) {
    throw new ApiError(409, 'Product already in wishlist');
  }

  wishlist.items.push({ product: productId });
  await wishlist.save();

  const updated = await getOrCreateWishlist(req.user._id);
  res.status(201).json(new ApiResponse(201, { wishlist: updated }, 'Added to wishlist'));
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  const item = wishlist.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Wishlist item not found');
  }

  item.deleteOne();
  await wishlist.save();

  const updated = await getOrCreateWishlist(req.user._id);
  res.json(new ApiResponse(200, { wishlist: updated }, 'Removed from wishlist'));
});

const moveToCart = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  const item = wishlist.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Wishlist item not found');
  }

  const productId = item.product._id || item.product;
  const product = await Product.findById(productId);

  if (!product || product.status !== 'active' || product.stock < 1) {
    throw new ApiError(400, 'Product unavailable');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const existing = cart.items.find(
    (ci) => ci.product.toString() === productId.toString()
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.items.push({ product: productId, quantity: 1 });
  }

  item.deleteOne();
  await Promise.all([cart.save(), wishlist.save()]);

  res.json(new ApiResponse(200, null, 'Moved to cart'));
});

const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.items = [];
  await wishlist.save();
  res.json(new ApiResponse(200, { wishlist }, 'Wishlist cleared'));
});

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  moveToCart,
  clearWishlist,
};
