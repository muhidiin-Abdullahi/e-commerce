require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const { generateOrderNumber } = require('../services/orderService');

const seed = async () => {
  try {
    await connectDB();
    console.log('Clearing existing data...');

    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
    ]);

    console.log('Creating users...');
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'Lumina',
      email: 'admin@lumina.com',
      password: 'admin123',
      role: 'admin',
    });

    const customer = await User.create({
      firstName: 'Sarah',
      lastName: 'Jenkins',
      email: 'sarah@example.com',
      password: 'password123',
      phone: '+1 (555) 123-4567',
      addresses: [
        {
          label: 'Home',
          firstName: 'Sarah',
          lastName: 'Jenkins',
          street: '1245 Emerald Avenue',
          apartment: 'Apt 4B',
          city: 'New York',
          state: 'NY',
          postalCode: '10011',
          country: 'United States',
          phone: '+1 (555) 123-4567',
          isPrimary: true,
        },
      ],
    });

    const customer2 = await User.create({
      firstName: 'James',
      lastName: 'Chen',
      email: 'james@example.com',
      password: 'password123',
    });

    console.log('Creating categories...');
    const categories = await Category.insertMany([
      { name: 'New Arrivals', slug: 'new-arrivals', description: 'Latest curated pieces', isActive: true },
      { name: 'Collections', slug: 'collections', description: 'Signature collections', isActive: true },
      { name: 'Accessories', slug: 'accessories', description: 'Bags, watches, and more', isActive: true },
      { name: 'Outerwear', slug: 'outerwear', description: 'Coats and jackets', isActive: true },
      { name: 'Footwear', slug: 'footwear', description: 'Premium footwear', isActive: true },
      { name: 'Living Room Seating', slug: 'living-room-seating', description: 'Premium home seating', isActive: true },
      { name: 'Jewelry', slug: 'jewelry', description: 'Fine jewelry pieces', isActive: true },
    ]);

    const [newArrivals, collections, accessories, outerwear, footwear, seating, jewelry] = categories;

    console.log('Creating products...');
    const products = await Product.insertMany([
      {
        name: 'Structured Day Tote',
        slug: 'structured-day-tote',
        description: 'A refined everyday tote crafted from premium vegetable-tanned leather with structured silhouette and gold hardware.',
        price: 485,
        sku: 'LMN-BAG-001',
        category: newArrivals._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1590871190535-931719aff112?w=600&q=80'],
        stock: 25,
        isFeatured: true,
        status: 'active',
        colors: [{ name: 'Beige', hex: '#D4C4A8' }],
        specifications: [{ key: 'Material', value: 'Vegetable-tanned leather' }],
      },
      {
        name: 'Oversized Wool Blazer',
        slug: 'oversized-wool-blazer',
        description: 'An architectural wool blazer with relaxed proportions and signature emerald lining.',
        price: 620,
        sku: 'LMN-BLZ-002',
        category: collections._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80'],
        stock: 18,
        isFeatured: true,
        status: 'active',
        colors: [{ name: 'Forest Green', hex: '#104D3F' }],
      },
      {
        name: 'Minimalist Leather Sneaker',
        slug: 'minimalist-leather-sneaker',
        description: 'Clean-lined leather sneakers with cushioned sole and hand-finished edges.',
        price: 295,
        sku: 'LMN-SNK-003',
        category: footwear._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80'],
        stock: 5,
        isFeatured: true,
        status: 'active',
        colors: [{ name: 'White', hex: '#FFFFFF' }],
      },
      {
        name: 'Emerald Orbit Ring',
        slug: 'emerald-orbit-ring',
        description: 'A statement ring featuring a natural emerald set in 18k gold with orbital band design.',
        price: 850,
        sku: 'LMN-JWL-004',
        category: jewelry._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80'],
        stock: 12,
        isFeatured: true,
        status: 'active',
      },
      {
        name: 'Tailored Gabardine Trench',
        slug: 'tailored-gabardine-trench',
        description: 'Classic double-breasted trench in water-resistant gabardine with removable belt.',
        price: 450,
        sku: 'LMN-TRN-005',
        category: outerwear._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1548624311-991f7e3b8b0a?w=600&q=80'],
        stock: 20,
        status: 'active',
        colors: [{ name: 'Camel', hex: '#C19A6B' }],
        sizes: [{ name: 'S', stock: 5 }, { name: 'M', stock: 8 }, { name: 'L', stock: 7 }],
      },
      {
        name: 'Minimalist Chronograph',
        slug: 'minimalist-chronograph',
        description: 'Swiss movement chronograph with sapphire crystal and Italian leather strap.',
        price: 285,
        sku: 'LMN-WCH-006',
        category: accessories._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'],
        stock: 30,
        status: 'active',
        colors: [{ name: 'Silver/Black', hex: '#C0C0C0' }],
      },
      {
        name: 'Aero Leather Moto Jacket',
        slug: 'aero-leather-moto-jacket',
        description: 'Handcrafted Italian calfskin moto jacket with signature emerald cupro lining and gunmetal hardware.',
        price: 1200,
        discountPrice: 895,
        sku: 'LMN-JKT-0892-BLK',
        category: outerwear._id,
        brand: 'LUMINA',
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80',
          'https://images.unsplash.com/photo-1521223890668-fd178aa1ec24?w=400&q=80',
        ],
        stock: 15,
        isFeatured: true,
        status: 'active',
        colors: [
          { name: 'Obsidian Black', hex: '#1a1a1a' },
          { name: 'Dark Brown', hex: '#3d2314' },
          { name: 'Light Grey', hex: '#9ca3af' },
        ],
        sizes: [{ name: 'S', stock: 3 }, { name: 'M', stock: 5 }, { name: 'L', stock: 4 }, { name: 'XL', stock: 0 }],
        specifications: [
          { key: 'Material', value: '100% Full-grain Italian calfskin leather' },
          { key: 'Lining', value: 'Signature emerald cupro lining' },
          { key: 'Hardware', value: 'Custom gunmetal hardware' },
          { key: 'Origin', value: 'Handcrafted in Florence, Italy' },
        ],
        averageRating: 4.8,
        reviewCount: 128,
      },
      {
        name: 'Structured Leather Tote',
        slug: 'structured-leather-tote',
        description: 'Architectural leather tote with magnetic closure and interior organization.',
        price: 320,
        sku: 'LMN-BAG-007',
        category: accessories._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80'],
        stock: 22,
        status: 'active',
      },
      {
        name: 'Acetate Cat-Eye Sunglasses',
        slug: 'acetate-cat-eye-sunglasses',
        description: 'Hand-polished acetate frames with UV400 lenses and gold temple details.',
        price: 185,
        sku: 'LMN-SUN-008',
        category: accessories._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1572635196233-15908f521042?w=600&q=80'],
        stock: 40,
        status: 'active',
      },
      {
        name: 'Classic Leather Wallet',
        slug: 'classic-leather-wallet',
        description: 'Slim bifold wallet in matte black full-grain leather.',
        price: 85,
        sku: 'LMN-WLT-009',
        category: accessories._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80'],
        stock: 50,
        status: 'active',
        colors: [{ name: 'Matte Black', hex: '#1a1a1a' }],
      },
      {
        name: 'Ceramic Mug Set',
        slug: 'ceramic-mug-set',
        description: 'Set of two hand-glazed ceramic mugs in slate grey.',
        price: 45,
        sku: 'LMN-HOM-010',
        category: collections._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80'],
        stock: 100,
        status: 'active',
        colors: [{ name: 'Slate Grey', hex: '#708090' }],
      },
      {
        name: 'Aero Modular Sofa',
        slug: 'aero-modular-sofa',
        description: 'Modular sofa system in cream bouclé with solid oak base.',
        price: 2450,
        discountPrice: 2100,
        sku: 'LMN-SOF-011',
        category: seating._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80'],
        stock: 8,
        status: 'active',
        averageRating: 4.9,
      },
      {
        name: 'Aura Sculptural Lamp',
        slug: 'aura-sculptural-lamp',
        description: 'Sculptural table lamp in brushed brass with linen shade.',
        price: 1200,
        sku: 'LMN-LMP-012',
        category: seating._id,
        brand: 'LUMINA',
        images: ['https://images.unsplash.com/photo-1507473889964-ecc9636e0e2b?w=600&q=80'],
        stock: 14,
        status: 'active',
        averageRating: 4.7,
      },
    ]);

    console.log('Creating sample orders...');
    const order1 = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: customer._id,
      items: [
        {
          product: products[4]._id,
          name: products[4].name,
          sku: products[4].sku,
          image: products[4].images[0],
          price: 450,
          quantity: 1,
          color: 'Camel',
          size: 'M',
        },
      ],
      shippingAddress: {
        ...customer.addresses[0].toObject(),
        email: customer.email,
      },
      subtotal: 450,
      discount: 0,
      shipping: 0,
      tax: 0,
      total: 450,
      paymentStatus: 'paid',
      orderStatus: 'Shipped',
    });

    await Order.create({
      orderNumber: generateOrderNumber(),
      customer: customer._id,
      items: [
        {
          product: products[9]._id,
          name: products[9].name,
          sku: products[9].sku,
          image: products[9].images[0],
          price: 85,
          quantity: 1,
        },
      ],
      shippingAddress: {
        ...customer.addresses[0].toObject(),
        email: customer.email,
      },
      subtotal: 85,
      shipping: 15,
      tax: 0,
      total: 100,
      paymentStatus: 'paid',
      orderStatus: 'Delivered',
    });

    console.log('Creating reviews...');
    await Review.create({
      product: products[6]._id,
      user: customer._id,
      order: order1._id,
      rating: 5,
      title: 'Exceptional quality',
      comment: 'The leather quality is outstanding. Fits perfectly and the lining is beautiful.',
      isVerifiedPurchase: true,
      isApproved: true,
    });

    console.log('\n✅ Seed completed successfully!\n');
    console.log('Admin login: admin@lumina.com / admin123');
    console.log('Customer login: sarah@example.com / password123');
    console.log(`Created ${products.length} products, ${categories.length} categories`);

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
