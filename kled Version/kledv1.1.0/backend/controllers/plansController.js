const plansModel = require('../models/plansModel');

exports.createPlan = (req, res) => {
  plansModel.createPlan(req.body, (err, id) => {
    if (err) return res.status(500).json({ error: err.message });
    
    res.status(201).json({ id });
    console.log("Plan created successfully:", id);
  });
};


// Get plan by ID
exports.getPlanById = (req, res) => {
  const { id } = req.params;
  plansModel.getPlanById(id, (err, plan) => {
    if (err) {
      res.status(500).json({ error: 'Failed to fetch plan' });
    } else if (!plan) {
      res.status(404).json({ error: 'Plan not found' });
    } else {
      res.status(200).json(plan);
    }
  });
};

exports.getAllPlans = (req, res) => {
  plansModel.getAllPlans((err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
};

exports.updatePlan = (req, res) => {
  plansModel.updatePlan(req.params.id, req.body, (err, changes) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes });
  });
};

exports.deletePlan = (req, res) => {
  plansModel.deletePlan(req.params.id, (err, changes) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes });
  });
};
