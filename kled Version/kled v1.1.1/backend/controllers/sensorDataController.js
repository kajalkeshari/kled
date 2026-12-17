const SensorDataModel = require('../models/sensorDataModel');

const SensorDataController = {
  getAll: (req, res) => {
    SensorDataModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  },

  getById: (req, res) => {
    const id = req.params.id;
    SensorDataModel.getById(id, (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    });
  },

  create: (req, res) => {
    const { sensor_id, parameter_id, value } = req.body;
    if (!sensor_id || !parameter_id || value === undefined) {
      return res.status(400).json({ error: 'sensor_id, parameter_id, and value are required' });
    }

    SensorDataModel.create({ sensor_id, parameter_id, value }, (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: 'Sensor data inserted', ...result });
    });
  },

  update: (req, res) => {
    const id = req.params.id;
    const { value } = req.body;
    if (value === undefined) {
      return res.status(400).json({ error: 'value is required to update' });
    }

    SensorDataModel.update(id, { value }, (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Sensor data updated', ...result });
    });
  },

  delete: (req, res) => {
    const id = req.params.id;
    SensorDataModel.delete(id, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Sensor data deleted', data_id: id });
    });
  }
};

module.exports = SensorDataController;
