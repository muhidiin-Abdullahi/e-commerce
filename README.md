# LUMINA E-Commerce Platform

A full-stack MERN e-commerce application for the LUMINA premium retail brand.

## Tech Stack

- **Frontend:** React.js, Tailwind CSS, React Router DOM, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, bcrypt
- **Payments:** Stripe

## Prerequisites

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string
- Stripe account (for payment processing)

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and Stripe keys
npm install
npm run seed    # Seed sample data
npm run dev     # Start on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev     # Start on http://localhost:5173
```

## Default Accounts (after seeding)

| Role     | Email              | Password    |
|----------|--------------------|-------------|
| Admin    | admin@lumina.com   | admin123    |
| Customer | sarah@example.com  | password123 |

## Promo Code

Use `LUMINA10` at checkout for 10% off.

## Features

### Customer Storefront
- Product catalog with search, filters, sorting, pagination
- Product details with variants, reviews, related products
- Shopping cart (database-backed)
- Wishlist with move-to-cart
- Multi-step checkout with Stripe payment
- Order history and tracking
- Customer profile and address management
- Verified purchase reviews

### Admin Dashboard
- Real-time analytics from MongoDB
- Product CRUD with inventory
- Category management
- Order management with status updates
- Customer management
- Inventory tracking with low-stock alerts
- Review moderation

## API Routes

```
/api/auth          - Authentication & profile
/api/products      - Product catalog
/api/cart          - Shopping cart
/api/wishlist      - Wishlist
/api/orders        - Orders
/api/payments      - Stripe payments
/api/reviews       - Product reviews
/api/admin         - Admin operations
```

## Stripe Configuration

1. Create a Stripe account at https://stripe.com
2. Get your test secret key from the Stripe Dashboard
3. Add to `backend/.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
4. For local webhook testing, use Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:5000/api/payments/webhook
   ```

## Project Structure

```
ecommerce-platform/
├── frontend/          # React + Tailwind
├── backend/           # Express + MongoDB
└── README.md
```

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for required configuration.

## License

Private — LUMINA Premium Retail
