const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  color: { type: String, default: '' },
  size: { type: String, default: '' },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
    savedForLater: [cartItemSchema],
  },
  { timestamps: true }
);

cartSchema.index({ user: 1 });

module.exports = mongoose.model('Cart', cartSchema);
