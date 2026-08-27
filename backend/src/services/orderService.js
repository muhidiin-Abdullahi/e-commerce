const crypto = require('crypto');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');

const SHIPPING_THRESHOLD = 500;
const SHIPPING_COST = 15;
const TAX_RATE = 0;

const getEffectivePrice = (product) => {
  if (product.discountPrice != null && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
};

const calculateOrderTotals = async (items, promoCode = '') => {
  let subtotal = 0;
  const validatedItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product || item.productId);
    if (!product) {
      throw new ApiError(404, `Product not found`);
    }
    if (product.status !== 'active') {
      throw new ApiError(400, `${product.name} is not available`);
    }
    if (product.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for ${product.name}`);
    }

    const price = getEffectivePrice(product);
    subtotal += price * item.quantity;

    validatedItems.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      image: product.images?.[0] || '',
      price,
      quantity: item.quantity,
      color: item.color || '',
      size: item.size || '',
    });
  }

  let discount = 0;
  if (promoCode?.toUpperCase() === 'LUMINA10') {
    discount = subtotal * 0.1;
  }

  const afterDiscount = subtotal - discount;
  const shipping = afterDiscount >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const tax = afterDiscount * TAX_RATE;
  const total = afterDiscount + shipping + tax;

  return {
    items: validatedItems,
    subtotal: Math.round(subtotal * 100) / 100,
    discount: Math.round(discount * 100) / 100,
    shipping: Math.round(shipping * 100) / 100,
    tax: Math.round(tax * 100) / 100,
    total: Math.round(total * 100) / 100,
  };
};

const generateOrderNumber = () => {
  const date = new Date();
  const prefix = 'LM';
  const datePart = date.toISOString().slice(2, 10).replace(/-/g, '');
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${random}`;
};

const reduceInventory = async (items, session = null) => {
  for (const item of items) {
    const update = { $inc: { stock: -item.quantity, soldCount: item.quantity } };
    const options = session ? { session } : {};
    const product = await Product.findByIdAndUpdate(item.product, update, {
      new: true,
      ...options,
    });
    if (!product || product.stock < 0) {
      throw new ApiError(400, `Insufficient stock for ${item.name}`);
    }
  }
};

const restoreInventory = async (items, session = null) => {
  for (const item of items) {
    const options = session ? { session } : {};
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity, soldCount: -item.quantity } },
      options
    );
  }
};

module.exports = {
  getEffectivePrice,
  calculateOrderTotals,
  generateOrderNumber,
  reduceInventory,
  restoreInventory,
  SHIPPING_THRESHOLD,
  SHIPPING_COST,
  TAX_RATE,
};
