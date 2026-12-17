const ParameterSensorModel = require('../models/parameterSensorModel');

const ParameterSensorController = {
  getAll: (req, res) => {
    ParameterSensorModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  },

  link: (req, res) => {
    const { sensor_id, parameter_id } = req.body;
    console.log("Linking sensor_id:", sensor_id, "parameter_id:", parameter_id);
    if (!sensor_id || !parameter_id) {
      return res.status(400).json({ message: "sensor_id and parameter_id are required" });
    }

    ParameterSensorModel.linkSensorParameter(sensor_id, parameter_id, (err, data) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: "Linked successfully", ...data });
    });
  },

  deleteLink: (req, res) => {
    const { id } = req.params;
    ParameterSensorModel.deleteLink(id, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Link deleted successfully", id });
    });
  }
};

module.exports = ParameterSensorController;
