// In routes/siteRoute.js
const express = require('express');
const siteController = require('../controllers/siteController');
const router = express.Router();
// const checkIp = require('../middleware/checkIpMiddleware');

// Get all sites
router.get('/sites',  siteController.getAllSites);

// Get a site by ID
router.get('/sites/:id', siteController.getSiteById);
router.get('/site-count', siteController.getCountSites);

// Create a new site
router.post('/sites', siteController.createSite);

// Update an existing site
router.put('/sites/:id', siteController.updateSite);

// Delete a site
router.delete('/sites/:id', siteController.deleteSite);

module.exports = router;
