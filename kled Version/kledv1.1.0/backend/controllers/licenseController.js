const LicenseModel = require('../models/licenseModel');

// Create a new license
const createLicense = (req, res) => {
  const licenseData = req.body;
  LicenseModel.createLicense(licenseData, (err, licenseId) => {
    if (err) {
      return res.status(500).json({ error: 'Error creating license' });
    }
    res.status(201).json({ message: 'License created successfully', licenseId });
  });
};

// Get all licenses
const getAllLicenses = (req, res) => {
  LicenseModel.getAllLicenses((err, licenses) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching licenses' });
    }
    res.status(200).json(licenses);
  });
};

// Get a license by ID
const getLicenseById = (req, res) => {
  const { id } = req.params;
  LicenseModel.getLicenseById(id, (err, license) => {
    if (err) {
      return res.status(500).json({ error: 'Error fetching license' });
    }
    if (!license) {
      return res.status(404).json({ message: 'License not found' });
    }
    res.status(200).json(license);
  });
};

// Update a license
const updateLicense = (req, res) => {
  const { id } = req.params;
  const licenseData = req.body;
  LicenseModel.updateLicense(id, licenseData, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error updating license' });
    }
    res.status(200).json({ message: 'License updated successfully' });
  });
};


const countLicenses = (req, res) => {
  LicenseModel.countLicenses((err, total) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Error counting licenses',
        error: err.message,
      });
    }
    res.status(200).json({
      success: true,
      message: 'Total licenses count fetched successfully',
      totalLicenses: total,
    });
  });
};

// Delete a license
const deleteLicense = (req, res) => {
  const { id } = req.params;
  LicenseModel.deleteLicense(id, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Error deleting license' });
    }
    res.status(200).json({ message: 'License deleted successfully' });
  });
};




module.exports = {
  createLicense,
  countLicenses,
  getAllLicenses,
  getLicenseById,
  updateLicense,
  deleteLicense
};
