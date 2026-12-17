// In controllers/siteController.js
const SiteModel = require('../models/siteModel');

const siteController = {
  // Get all sites
  getAllSites: (req, res) => {
    SiteModel.getAllSites((err, sites) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching sites' });
      }
      res.status(200).json(sites);
    });
  },

  // Get a site by ID
  getSiteById: (req, res) => {
    const { id } = req.params;
    SiteModel.getSiteById(id, (err, site) => {
      if (err) {
        return res.status(500).json({ error: 'Error fetching site' });
      }
      if (!site) {
        return res.status(404).json({ message: 'Site not found' });
      }
      res.status(200).json(site);
    });
  },


  getCountSites:  (req, res) => {
    SiteModel.getSiteCount((err, count) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to get site count' });
      }
      res.json({ totalSites: count });
    });
  },

  // Create a new site
  createSite: (req, res) => {
    const { site_name, location, address, contact_person_name, contact_person_email, contact_person_number,campus_zone, building,floor, room, status } = req.body;

    if (!site_name || !location || !address || !contact_person_name || !contact_person_email || !contact_person_number || !status || !campus_zone|| !building || !floor || !room) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const siteData = { site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building,floor, room, status };
    console.log('site', siteData)
    SiteModel.createSite(siteData, (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error creating site' , err});
      }
      res.status(201).json({ message: 'Site created successfully' });
    });
  },

   getSiteCount : (req, res) => {
    SiteModel.getSiteCount((err, totalSites) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Error fetching site count',
          error: err.message,
        });
      }
      res.status(200).json({
        success: true,
        message: 'Total site count fetched successfully',
        totalSites: totalSites,
      });
    });
  },

  // Update a site
  updateSite: (req, res) => {
    const { id } = req.params;
    const { site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building,floor, room, status } = req.body;

    if (!site_name || !location || !address || !contact_person_name || !contact_person_email || !contact_person_number || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const siteData = { site_name, location, address, contact_person_name, contact_person_email, campus_zone, building,floor, room, contact_person_number, status };
    SiteModel.updateSite(id, siteData, (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error updating site' });
      }
      res.status(200).json({ message: 'Site updated successfully' });
    });
  },

  // Delete a site
  deleteSite: (req, res) => {
    const { id } = req.params;
    SiteModel.deleteSite(id, (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error deleting site' });
      }
      res.status(200).json({ message: 'Site deleted successfully' });
    });
  }
};

module.exports = siteController;
