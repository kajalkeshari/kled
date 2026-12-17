const express = require('express');
const router = express.Router();
const licenseController = require('../controllers/licenseController');

// Create a new license
router.post('/licenses', licenseController.createLicense);

// Get all licenses
router.get('/licenses', licenseController.getAllLicenses);

// Get a license by ID
router.get('/licenses/:id', licenseController.getLicenseById);

// Update a license
router.put('/licenses/:id', licenseController.updateLicense);

// Delete a license
router.delete('/licenses/:id', licenseController.deleteLicense);

router.get('/licenses/count', licenseController.countLicenses);

module.exports = router;
