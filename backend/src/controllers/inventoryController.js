import Inventory from '../models/Inventory.js';
import InventoryTransaction from '../models/InventoryTransaction.js';

export const listInventory = async (req, res) => {
  try {
    const { search, category, lowStockOnly } = req.query;
    const query = { cluster: req.clusterId };

    if (category && category !== 'ALL') {
      query.category = category;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ materialName: regex }, { materialCode: regex }, { category: regex }];
    }

    let materials = await Inventory.find(query)
      .populate('supplier', 'name phone')
      .sort({ materialName: 1 });

    if (lowStockOnly === 'true') {
      materials = materials.filter((m) => m.availableQuantity <= m.minimumStockLevel);
    }

    const totalValuation = materials.reduce(
      (sum, m) => sum + m.availableQuantity * m.unitPurchaseCost,
      0
    );
    const lowStockCount = materials.filter(
      (m) => m.availableQuantity <= m.minimumStockLevel
    ).length;

    const categories = await Inventory.distinct('category', { cluster: req.clusterId });

    return res.status(200).json({
      success: true,
      materials,
      categories,
      summary: {
        totalMaterials: materials.length,
        lowStockCount,
        totalValuation,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch inventory.',
    });
  }
};

export const getMaterialById = async (req, res) => {
  try {
    const material = await Inventory.findOne({
      _id: req.params.id,
      cluster: req.clusterId,
    }).populate('supplier', 'name phone email');

    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found.' });
    }

    const transactions = await InventoryTransaction.find({
      material: material._id,
      cluster: req.clusterId,
    })
      .populate('performedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      material,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch material details.',
    });
  }
};

export const createMaterial = async (req, res) => {
  try {
    const {
      materialName,
      materialCode,
      category,
      unit,
      availableQuantity,
      minimumStockLevel,
      unitPurchaseCost,
      supplier,
      storageLocation,
    } = req.body;

    if (!materialName || !materialCode || !category) {
      return res.status(400).json({
        success: false,
        message: 'Material name, code, and category are required.',
      });
    }

    const initialQty = Number(availableQuantity) || 0;

    const material = await Inventory.create({
      materialName: materialName.trim(),
      materialCode: materialCode.toUpperCase().trim(),
      category: category.trim(),
      unit: unit || 'kg',
      availableQuantity: initialQty,
      minimumStockLevel: Number(minimumStockLevel) || 10,
      unitPurchaseCost: Number(unitPurchaseCost) || 0,
      supplier: supplier || undefined,
      storageLocation: storageLocation || '',
      cluster: req.clusterId,
    });

    if (initialQty > 0) {
      await InventoryTransaction.create({
        material: material._id,
        type: 'INITIAL_STOCK',
        quantityChange: initialQty,
        previousQuantity: 0,
        newQuantity: initialQty,
        referenceType: 'INITIAL',
        notes: 'Initial stock entry',
        performedBy: req.user._id,
        cluster: req.clusterId,
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Material added successfully.',
      material,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A material with this code already exists in your cluster.',
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to add material.',
    });
  }
};

export const updateMaterialDetails = async (req, res) => {
  try {
    const material = await Inventory.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found.' });
    }

    const fields = [
      'materialName',
      'category',
      'unit',
      'minimumStockLevel',
      'unitPurchaseCost',
      'supplier',
      'storageLocation',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) material[f] = req.body[f];
    });

    await material.save();

    return res.status(200).json({
      success: true,
      message: 'Material details updated.',
      material,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update material.',
    });
  }
};

export const adjustStock = async (req, res) => {
  try {
    const { type, quantity, notes, referenceId } = req.body;
    const qty = Number(quantity);

    if (!qty || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than zero.',
      });
    }

    const material = await Inventory.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found.' });
    }

    const previousQuantity = material.availableQuantity;
    let quantityChange = qty;
    let txType = type || 'ADJUSTMENT_ADD';

    if (txType === 'CONSUMPTION' || txType === 'ADJUSTMENT_SUBTRACT') {
      if (previousQuantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Available: ${previousQuantity} ${material.unit}.`,
        });
      }
      quantityChange = -qty;
    }

    const newQuantity = previousQuantity + quantityChange;
    material.availableQuantity = newQuantity;
    await material.save();

    const transaction = await InventoryTransaction.create({
      material: material._id,
      type: txType,
      quantityChange,
      previousQuantity,
      newQuantity,
      referenceType: txType === 'CONSUMPTION' ? 'PRODUCTION' : 'ADJUSTMENT',
      referenceId: referenceId || '',
      notes: notes || '',
      performedBy: req.user._id,
      cluster: req.clusterId,
    });

    return res.status(200).json({
      success: true,
      message: 'Stock updated and transaction recorded.',
      material,
      transaction,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to adjust stock.',
    });
  }
};

export const listTransactions = async (req, res) => {
  try {
    const { type, materialId } = req.query;
    const query = { cluster: req.clusterId };

    if (type && type !== 'ALL') query.type = type;
    if (materialId) query.material = materialId;

    const transactions = await InventoryTransaction.find(query)
      .populate('material', 'materialName materialCode unit')
      .populate('performedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      transactions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch stock transactions.',
    });
  }
};
