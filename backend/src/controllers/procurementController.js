import mongoose from 'mongoose';
import Supplier from '../models/Supplier.js';
import PurchaseOrder, { PO_STATUSES } from '../models/PurchaseOrder.js';
import Inventory from '../models/Inventory.js';
import InventoryTransaction from '../models/InventoryTransaction.js';

// --- Suppliers ---
export const listSuppliers = async (req, res) => {
  try {
    const { search } = req.query;
    const query = { cluster: req.clusterId };

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { contactPerson: regex }, { phone: regex }];
    }

    const suppliers = await Supplier.find(query).sort({ name: 1 });
    return res.status(200).json({ success: true, suppliers });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch suppliers.',
    });
  }
};

export const createSupplier = async (req, res) => {
  try {
    const { name, contactPerson, phone, email, address, suppliedMaterials } = req.body;
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Supplier name and phone are required.',
      });
    }

    const supplier = await Supplier.create({
      name: name.trim(),
      contactPerson: contactPerson || '',
      phone: phone.trim(),
      email: email || '',
      address: address || '',
      suppliedMaterials: Array.isArray(suppliedMaterials) ? suppliedMaterials : [],
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'Supplier added successfully.',
      supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to add supplier.',
    });
  }
};

export const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found.' });
    }

    const fields = ['name', 'contactPerson', 'phone', 'email', 'address', 'suppliedMaterials'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) supplier[f] = req.body[f];
    });

    await supplier.save();
    return res.status(200).json({
      success: true,
      message: 'Supplier updated successfully.',
      supplier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update supplier.',
    });
  }
};

export const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOneAndDelete({
      _id: req.params.id,
      cluster: req.clusterId,
    });
    if (!supplier) {
      return res.status(404).json({ success: false, message: 'Supplier not found.' });
    }
    return res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete supplier.',
    });
  }
};

// --- Purchase Orders ---
export const listPurchaseOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = { cluster: req.clusterId };

    if (status && status !== 'ALL' && PO_STATUSES.includes(status)) {
      query.status = status;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ poNumber: regex }];
    }

    const purchaseOrders = await PurchaseOrder.find(query)
      .populate('supplier', 'name phone contactPerson')
      .populate('items.material', 'materialName materialCode unit')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, purchaseOrders });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch purchase orders.',
    });
  }
};

export const getPurchaseOrderById = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findOne({
      _id: req.params.id,
      cluster: req.clusterId,
    })
      .populate('supplier', 'name phone email address contactPerson')
      .populate('items.material', 'materialName materialCode unit availableQuantity')
      .populate('createdBy', 'name role');

    if (!purchaseOrder) {
      return res.status(404).json({ success: false, message: 'Purchase order not found.' });
    }

    return res.status(200).json({ success: true, purchaseOrder });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch purchase order.',
    });
  }
};

export const createPurchaseOrder = async (req, res) => {
  try {
    const { supplier, items, expectedDeliveryDate, status, notes } = req.body;

    if (!supplier || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Supplier and at least one material item are required.',
      });
    }

    let totalAmount = 0;
    const formattedItems = items.map((item) => {
      const qty = Number(item.quantity);
      const unitCost = Number(item.unitCost);
      const subtotal = qty * unitCost;
      totalAmount += subtotal;
      return {
        material: item.material,
        quantity: qty,
        receivedQuantity: 0,
        unitCost,
        subtotal,
      };
    });

    const count = await PurchaseOrder.countDocuments({ cluster: req.clusterId });
    const poNumber = `PO-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const purchaseOrder = await PurchaseOrder.create({
      poNumber,
      supplier,
      items: formattedItems,
      totalAmount,
      expectedDeliveryDate: expectedDeliveryDate || undefined,
      status: status && PO_STATUSES.includes(status) ? status : 'ORDERED',
      notes: notes || '',
      cluster: req.clusterId,
      createdBy: req.user._id,
    });

    const populated = await PurchaseOrder.findById(purchaseOrder._id)
      .populate('supplier', 'name phone')
      .populate('items.material', 'materialName materialCode unit');

    return res.status(201).json({
      success: true,
      message: 'Purchase order created successfully.',
      purchaseOrder: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create purchase order.',
    });
  }
};

export const receivePurchaseOrder = async (req, res) => {
  const { receivedItems } = req.body; // optional array [{ materialId, quantity }]
  let session = null;

  try {
    const isReplicaSet = mongoose.connection.client?.topology?.description?.type === 'ReplicaSetWithPrimary';
    if (isReplicaSet) {
      session = await mongoose.startSession();
      session.startTransaction();
    }
  } catch {
    session = null;
  }

  try {
    const poQuery = PurchaseOrder.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (session) poQuery.session(session);
    const po = await poQuery;

    if (!po) {
      if (session) await session.abortTransaction();
      return res.status(404).json({ success: false, message: 'Purchase order not found.' });
    }

    if (po.status === 'RECEIVED' || po.status === 'CANCELLED') {
      if (session) await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: `Purchase order is already ${po.status}.`,
      });
    }

    const receiveMap = new Map();
    if (Array.isArray(receivedItems)) {
      receivedItems.forEach((r) => receiveMap.set(r.materialId, Number(r.quantity)));
    }

    for (const item of po.items) {
      const matId = item.material.toString();
      const remaining = item.quantity - item.receivedQuantity;
      const qtyToReceive = receiveMap.has(matId) ? receiveMap.get(matId) : remaining;

      if (qtyToReceive <= 0) continue;

      const invQuery = Inventory.findOne({ _id: matId, cluster: req.clusterId });
      if (session) invQuery.session(session);
      const material = await invQuery;

      if (material) {
        const previousQuantity = material.availableQuantity;
        const newQuantity = previousQuantity + qtyToReceive;
        material.availableQuantity = newQuantity;
        await material.save(session ? { session } : {});

        await InventoryTransaction.create(
          [
            {
              material: material._id,
              type: 'PURCHASE_RECEIPT',
              quantityChange: qtyToReceive,
              previousQuantity,
              newQuantity,
              referenceType: 'PURCHASE_ORDER',
              referenceId: po.poNumber,
              notes: `Received from PO ${po.poNumber}`,
              performedBy: req.user._id,
              cluster: req.clusterId,
            },
          ],
          session ? { session } : {}
        );
      }

      item.receivedQuantity += qtyToReceive;
    }

    const allReceived = po.items.every((i) => i.receivedQuantity >= i.quantity);
    po.status = allReceived ? 'RECEIVED' : 'PARTIAL';
    await po.save(session ? { session } : {});

    if (session) await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: 'Materials received and inventory updated.',
      purchaseOrder: po,
    });
  } catch (error) {
    if (session) {
      try {
        await session.abortTransaction();
      } catch {
        // Ignore abort errors on standalone MongoDB
      }
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to receive purchase order.',
    });
  } finally {
    if (session) session.endSession();
  }
};
