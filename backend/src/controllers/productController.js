const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    minPrice,
    maxPrice,
    minRating,
    brand,
    sort = 'featured',
    featured,
    status = 'active',
  } = req.query;

  const filter = { status };

  if (search) {
    filter.$text = { $search: search };
  }

  if (category) {
    const cat = await Category.findOne({
      $or: [{ slug: category }, { _id: category.match(/^[0-9a-fA-F]{24}$/) ? category : null }],
    });
    if (cat) filter.category = cat._id;
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (minRating) {
    filter.averageRating = { $gte: Number(minRating) };
  }

  if (brand) {
    filter.brand = brand;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  const sortOptions = {
    featured: { isFeatured: -1, createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    'rating-desc': { averageRating: -1 },
    newest: { createdAt: -1 },
    'name-asc': { name: 1 },
  };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortOptions[sort] || sortOptions.featured)
    .skip(skip)
    .limit(Number(limit));

  res.json(
    new ApiResponse(200, {
      products,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    })
  );
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    $or: [{ slug: req.params.slugOrId }, { _id: req.params.slugOrId.match(/^[0-9a-fA-F]{24}$/) ? req.params.slugOrId : null }],
  }).populate('category', 'name slug');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  const related = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    status: 'active',
  })
    .limit(4)
    .populate('category', 'name slug');

  res.json(new ApiResponse(200, { product, related }));
});

const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (data.name && !data.slug) {
    data.slug = slugify(data.name);
  }

  const product = await Product.create(data);
  res.status(201).json(new ApiResponse(201, { product }, 'Product created'));
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug');

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.json(new ApiResponse(200, { product }, 'Product updated'));
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  res.json(new ApiResponse(200, null, 'Product deleted'));
});

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
