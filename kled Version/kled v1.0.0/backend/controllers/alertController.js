// controllers/alertController.js
const Alert = require('../models/alertModel');

// Create a new alert
const createAlert = (req, res) => {
  const alertData = req.body; // Assuming alert data is coming in the request body

  Alert.createAlert(alertData, (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error creating alert', error: err });
    }
    res.status(201).json({ message: 'Alert created successfully', alertId: result.id });
  });
};


// New: Get only alert IDs and user IDs for a given user
const getAlertIdsByUser = (req, res) => {
  const { userId } = req.params;
  Alert.getAlertIdsByUser(userId, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching alert IDs for user', error: err });
    }
    res.status(200).json({rows});
  });
};

// Get all alerts
const getAllAlerts = (req, res) => {
  Alert.getAllAlerts((err, alerts) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching alerts', error: err });
    }
    res.status(200).json({alerts});
  });
};

// Get alert by ID
const getAlertById = (req, res) => {
  const alertId = req.params.id;
  Alert.getAlertById(alertId, (err, alert) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching alert', error: err });
    }
    res.status(200).json({alert});
  });
};

// Update an alert
const updateAlert = (req, res) => {
  const alertId = req.params.id;
  const updatedData = req.body;

  Alert.updateAlert(alertId, updatedData, (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error updating alert', error: err });
    }
    res.status(200).json({ message: 'Alert updated successfully', id: result.id });
  });
};


// Get all alerts for a specific user (full details)
const getAlertsByUser = (req, res) => {
  const { userId } = req.params;
  Alert.getAlertsByUser(userId, (err, alerts) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching alerts for user', error: err });
    }
    res.status(200).json({alerts});
  });
};


// Delete an alert
const deleteAlert = (req, res) => {
  const alertId = req.params.id;

  Alert.deleteAlert(alertId, (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error deleting alert', error: err });
    }
    res.status(200).json({ message: 'Alert deleted successfully', id: result.id });
  });
};

module.exports = {
  createAlert,
  getAllAlerts,
  getAlertById,
  updateAlert,
  deleteAlert,
  getAlertIdsByUser,
  getAlertsByUser
};
