const Stripe = require('stripe');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Cart = require('../models/Cart');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { reduceInventory } = require('../services/orderService');

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new ApiError(500, 'Stripe is not configured');
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const createCheckoutSession = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.user._id });

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.paymentStatus === 'paid') {
    throw new ApiError(400, 'Order already paid');
  }

  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: order.shippingAddress.email,
    line_items: order.items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    })),
    metadata: {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      userId: req.user._id.toString(),
    },
    success_url: `${process.env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/checkout/cancel?order_id=${order._id}`,
  });

  order.stripeSessionId = session.id;
  order.paymentStatus = 'processing';
  await order.save();

  await Payment.findOneAndUpdate(
    { order: order._id },
    {
      order: order._id,
      customer: req.user._id,
      amount: order.total,
      status: 'processing',
      stripeSessionId: session.id,
    },
    { upsert: true, new: true }
  );

  res.json(new ApiResponse(200, { sessionId: session.id, url: session.url }));
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { sessionId } = req.query;

  if (!sessionId) {
    throw new ApiError(400, 'Session ID required');
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);

  if (session.payment_status !== 'paid') {
    throw new ApiError(400, 'Payment not completed');
  }

  const order = await Order.findById(session.metadata.orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.paymentStatus !== 'paid') {
    order.paymentStatus = 'paid';
    order.orderStatus = 'Confirmed';
    order.stripePaymentIntentId = session.payment_intent;
    await order.save();
    await reduceInventory(order.items);

    await Cart.findOneAndUpdate({ user: order.customer }, { items: [] });

    await Payment.findOneAndUpdate(
      { order: order._id },
      {
        status: 'paid',
        stripePaymentIntentId: session.payment_intent,
        stripeChargeId: session.payment_intent,
      }
    );
  }

  res.json(new ApiResponse(200, { order, paid: true }));
});

const handleWebhook = async (req, res) => {
  const stripe = getStripe();
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const order = await Order.findById(session.metadata.orderId);

    if (order && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.orderStatus = 'Confirmed';
      order.stripePaymentIntentId = session.payment_intent;
      await order.save();
      await reduceInventory(order.items);
      await Cart.findOneAndUpdate({ user: order.customer }, { items: [] });
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: 'paid', stripePaymentIntentId: session.payment_intent }
      );
    }
  }

  res.json({ received: true });
};

module.exports = {
  createCheckoutSession,
  verifyPayment,
  handleWebhook,
};
