const ParameterModel = require('../models/parameterModel');

const ParameterController = {
  getAll: (req, res) => {
    ParameterModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    });
  },

  getById: (req, res) => {
    ParameterModel.getById(req.params.id, (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ message: 'Parameter not found' });
      res.json(row);
    });
  },

  create: (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    ParameterModel.create(name, (err, data) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json(data);
    });
  },

  update: (req, res) => {
    const { name } = req.body;
    const { id } = req.params;

    if (!name) return res.status(400).json({ message: 'Name is required' });

    ParameterModel.update(id, name, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, name, message: 'Parameter updated' });
    });
  },

  delete: (req, res) => {
    ParameterModel.delete(req.params.id, (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: req.params.id, message: 'Parameter deleted' });
    });
  },
};

module.exports = ParameterController;
