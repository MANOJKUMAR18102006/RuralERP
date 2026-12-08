import Customer from '../models/Customer.js';
import Order from '../models/Order.js';

export const listCustomers = async (req, res) => {
  try {
    const { search, customerType } = req.query;
    const query = { cluster: req.clusterId };

    if (customerType && customerType !== 'ALL') {
      query.customerType = customerType;
    }

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { phone: regex }, { email: regex }];
    }

    const customers = await Customer.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch customers.',
    });
  }
};

export const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const orders = await Order.find({ customer: customer._id, cluster: req.clusterId })
      .sort({ createdAt: -1 })
      .select('orderNumber totalAmount status paymentStatus orderDate deliveryDeadline');

    return res.status(200).json({
      success: true,
      customer,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch customer details.',
    });
  }
};

export const createCustomer = async (req, res) => {
  try {
    const { name, phone, email, address, customerType } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Customer name and phone are required.',
      });
    }

    const customer = await Customer.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email || '',
      address: address || '',
      customerType: customerType || 'RETAIL',
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully.',
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to register customer.',
    });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const fields = ['name', 'phone', 'email', 'address', 'customerType'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) customer[f] = req.body[f];
    });

    await customer.save();

    return res.status(200).json({
      success: true,
      message: 'Customer updated successfully.',
      customer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update customer.',
    });
  }
};
