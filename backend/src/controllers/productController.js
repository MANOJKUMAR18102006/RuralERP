import Product from '../models/Product.js';

export const listProducts = async (req, res) => {
  try {
    const { search, category, includeArchived } = req.query;
    const query = { cluster: req.clusterId };

    if (includeArchived !== 'true') {
      query.isArchived = false;
    }

    if (category && category !== 'ALL') {
      query.category = category;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { sku: regex }, { category: regex }];
    }

    const products = await Product.find(query)
      .populate('requiredMaterials.material', 'materialName materialCode unit availableQuantity')
      .sort({ createdAt: -1 });

    const categories = await Product.distinct('category', { cluster: req.clusterId, isArchived: false });

    return res.status(200).json({
      success: true,
      products,
      categories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch products.',
    });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, cluster: req.clusterId }).populate(
      'requiredMaterials.material',
      'materialName materialCode unit availableQuantity unitPurchaseCost'
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    return res.status(200).json({ success: true, product });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch product.',
    });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      description,
      unit,
      sellingPrice,
      estimatedCost,
      requiredMaterials,
      imageUrl,
    } = req.body;

    if (!name || !sku || !category || sellingPrice === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, SKU, category, and selling price are required.',
      });
    }

    const product = await Product.create({
      name: name.trim(),
      sku: sku.toUpperCase().trim(),
      category: category.trim(),
      description: description || '',
      unit: unit || 'pcs',
      sellingPrice: Number(sellingPrice),
      estimatedCost: Number(estimatedCost) || 0,
      requiredMaterials: Array.isArray(requiredMaterials) ? requiredMaterials : [],
      imageUrl: imageUrl || '',
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A product with this SKU already exists in your cluster.',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create product.',
    });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const fields = [
      'name',
      'sku',
      'category',
      'description',
      'unit',
      'sellingPrice',
      'estimatedCost',
      'requiredMaterials',
      'imageUrl',
      'isArchived',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update product.',
    });
  }
};

export const archiveProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    product.isArchived = !product.isArchived;
    await product.save();

    return res.status(200).json({
      success: true,
      message: product.isArchived ? 'Product archived.' : 'Product restored.',
      product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to archive product.',
    });
  }
};
