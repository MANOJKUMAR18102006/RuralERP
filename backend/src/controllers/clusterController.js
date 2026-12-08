import Cluster from '../models/Cluster.js';

export const getMyCluster = async (req, res) => {
  try {
    const cluster = await Cluster.findById(req.clusterId).populate('admin', 'name email');
    if (!cluster) {
      return res.status(404).json({
        success: false,
        message: 'Cluster not found.',
      });
    }

    return res.status(200).json({
      success: true,
      cluster,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch cluster details.',
    });
  }
};

export const updateMyCluster = async (req, res) => {
  try {
    const { name, village, district, state, address, contactPhone, contactEmail, description } =
      req.body;

    const cluster = await Cluster.findById(req.clusterId);
    if (!cluster) {
      return res.status(404).json({
        success: false,
        message: 'Cluster not found.',
      });
    }

    if (name !== undefined) cluster.name = name.trim();
    if (village !== undefined) cluster.village = village.trim();
    if (district !== undefined) cluster.district = district.trim();
    if (state !== undefined) cluster.state = state.trim();
    if (address !== undefined) cluster.address = address.trim();
    if (contactPhone !== undefined) cluster.contactPhone = contactPhone.trim();
    if (contactEmail !== undefined) cluster.contactEmail = contactEmail.trim().toLowerCase();
    if (description !== undefined) cluster.description = description.trim();

    await cluster.save();

    return res.status(200).json({
      success: true,
      message: 'Cluster settings updated successfully.',
      cluster,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update cluster settings.',
    });
  }
};
