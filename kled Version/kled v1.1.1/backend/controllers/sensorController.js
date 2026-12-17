// controllers/sensorsController.js
const sensorsModel = require('../models/sensorModel');
const db = require("../database/db");

// Create a new sensor
exports.createSensor = (req, res) => {
  const sensorData = req.body;
  sensorsModel.createSensor(sensorData, (err, sensorId) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to create sensor', details: err.message });
    }
    res.status(201).json({ message: 'Sensor created successfully', sensorId });
  });
};

// Get all sensors with user and site details
exports.getAllSensors = (req, res) => {
  sensorsModel.getAll((err, sensors) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve sensors', details: err.message });
    }
    res.status(200).json(sensors);
  });
}

// Get sensors by user ID
exports.getSensorsByUserId = (req, res) => {
  const userId = req.params.userId;
  sensorsModel.getByUserId(userId, (err, sensors) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve sensors for user', details: err.message });
    }
    res.status(200).json({sensors});
  });
};


exports.getSensorsByUser = (req, res) => {
  const userId = req.params.userId; // URL se userId uthao

  sensorsModel.getAllByUserId(userId, (err, sensors) => {
    if (err) {
      return res.status(500).json({ message: err.error, details: err.details });
    }
    res.json(sensors);
  });
};






// 🔹 Assign a Sensor to a User
exports.assignSensor = (req, res) => {
  const { sensorId, userId } = req.body;
  db.run(
    "UPDATE sensors SET user_id = ? WHERE id = ?",
    [userId, sensorId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Sensor assigned successfully" });
    }
  );
};

// 🔹 Get Sensors for a Specific User
exports.getUserSensors = (req, res) => {
  const { userId } = req.params;
  db.all("SELECT * FROM sensors WHERE user_id = ?", [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ sensors: rows });
  });
};


exports. getTotalSensorCount = (req, res) => {
  sensorsModel.getTotalSensorCount((err, count) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch sensor count' });
    }
    res.status(200).json({ total_sensors: count });
  });
};

// Update a sensor by ID
exports.updateSensor = (req, res) => {
  const sensorId = req.params.id;
  console.log('sensorId', sensorId);
  const sensorData = req.body;
  sensorsModel.updateSensor(sensorId, sensorData, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to update sensor', details: err.message });
    }
    if (changes === 0) {
      return res.status(404).json({ error: 'Sensor not found' });
    }
    res.status(200).json({ message: 'Sensor updated successfully', sensorId})
  });
};

// Delete a sensor by ID
exports.deleteSensor = (req, res) => {
  const sensorId = req.params.id;
  sensorsModel.deleteSensor(sensorId, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete sensor', details: err.message });
    }
    if (changes === 0) {
      return res.status(404).json({ error: 'Sensor not found' });
    }
    res.status(200).json({ message: 'Sensor deleted successfully' });
  });
};



exports. getDevicesBySiteId = (req, res) => {
  const { id } = req.params;

  const query = "SELECT * FROM sensors WHERE site_id = ?";
  db.all(query, [id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Database error", details: err.message });
    }

    if (rows.length === 0) {
      return res.status(404).json({ message: "No devices found for this site" });
    }

    res.status(200).json(rows);
  });
};
