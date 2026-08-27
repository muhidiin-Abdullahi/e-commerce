const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { getEffectivePrice } = require('../services/orderService');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product savedForLater.product',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [], savedForLater: [] });
    cart = await Cart.findById(cart._id).populate({
      path: 'items.product savedForLater.product',
      populate: { path: 'category', select: 'name slug' },
    });
  }

  return cart;
};

const calculateCartSummary = (cart) => {
  let subtotal = 0;
  let itemCount = 0;

  for (const item of cart.items) {
    if (!item.product) continue;
    const price = getEffectivePrice(item.product);
    subtotal += price * item.quantity;
    itemCount += item.quantity;
  }

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    itemCount,
  };
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const summary = calculateCartSummary(cart);
  res.json(new ApiResponse(200, { cart, summary }));
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, color = '', size = '' } = req.body;

  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') {
    throw new ApiError(404, 'Product not found or unavailable');
  }
  if (product.stock < quantity) {
    throw new ApiError(400, 'Insufficient stock');
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingIndex = cart.items.findIndex(
    (item) =>
      item.product._id.toString() === productId &&
      item.color === color &&
      item.size === size
  );

  if (existingIndex > -1) {
    const newQty = cart.items[existingIndex].quantity + quantity;
    if (product.stock < newQty) {
      throw new ApiError(400, 'Insufficient stock');
    }
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity, color, size });
  }

  await cart.save();
  const updatedCart = await getOrCreateCart(req.user._id);
  const summary = calculateCartSummary(updatedCart);

  res.status(201).json(new ApiResponse(201, { cart: updatedCart, summary }, 'Added to cart'));
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Cart item not found');
  }

  const product = await Product.findById(item.product._id || item.product);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  if (quantity < 1) {
    throw new ApiError(400, 'Quantity must be at least 1');
  }
  if (product.stock < quantity) {
    throw new ApiError(400, 'Insufficient stock');
  }

  item.quantity = quantity;
  await cart.save();

  const updatedCart = await getOrCreateCart(req.user._id);
  const summary = calculateCartSummary(updatedCart);

  res.json(new ApiResponse(200, { cart: updatedCart, summary }, 'Cart updated'));
});

const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Cart item not found');
  }

  item.deleteOne();
  await cart.save();

  const updatedCart = await getOrCreateCart(req.user._id);
  const summary = calculateCartSummary(updatedCart);

  res.json(new ApiResponse(200, { cart: updatedCart, summary }, 'Item removed'));
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json(new ApiResponse(200, { cart, summary: { subtotal: 0, itemCount: 0 } }, 'Cart cleared'));
});

const saveForLater = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Cart item not found');
  }

  cart.savedForLater.push({
    product: item.product._id || item.product,
    quantity: item.quantity,
    color: item.color,
    size: item.size,
  });
  item.deleteOne();
  await cart.save();

  const updatedCart = await getOrCreateCart(req.user._id);
  res.json(new ApiResponse(200, { cart: updatedCart }, 'Moved to saved for later'));
});

const moveToCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const savedItem = cart.savedForLater.id(req.params.itemId);

  if (!savedItem) {
    throw new ApiError(404, 'Saved item not found');
  }

  const product = await Product.findById(savedItem.product._id || savedItem.product);
  if (!product || product.stock < savedItem.quantity) {
    throw new ApiError(400, 'Product unavailable or insufficient stock');
  }

  cart.items.push({
    product: savedItem.product._id || savedItem.product,
    quantity: savedItem.quantity,
    color: savedItem.color,
    size: savedItem.size,
  });
  savedItem.deleteOne();
  await cart.save();

  const updatedCart = await getOrCreateCart(req.user._id);
  const summary = calculateCartSummary(updatedCart);

  res.json(new ApiResponse(200, { cart: updatedCart, summary }, 'Moved to cart'));
});

const applyPromo = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const summary = calculateCartSummary(cart);

  let discount = 0;
  if (code?.toUpperCase() === 'LUMINA10') {
    discount = summary.subtotal * 0.1;
  }

  res.json(
    new ApiResponse(200, {
      valid: discount > 0,
      discount: Math.round(discount * 100) / 100,
      message: discount > 0 ? 'Promo code applied' : 'Invalid promo code',
    })
  );
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  saveForLater,
  moveToCart,
  applyPromo,
};
