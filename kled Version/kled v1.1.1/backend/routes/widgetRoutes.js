const express = require('express');
const router = express.Router();
const controller = require('../controllers/widgetController');
const model = require('../models/widgetModel');

// router.get('/sensors', controller.getSensors);
router.post('/add-widget', controller.addWidget);
router.put('/update-widget/:id', controller.updateWidget);
router.delete('/delete-widget/:id', controller.deleteWidget);

// GET all widgets
router.get('/widgets', (req, res) => {
  model.getAllWidgets((err, widgets) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(widgets);
  });
});

// GET widget by ID
router.get('/widgets/:id', (req, res) => {
  const id = req.params.id;
  model.getWidgetById(id, (err, widget) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!widget) return res.status(404).json({ message: 'Widget not found' });
    res.json(widget);
  });
});


// GET widgets by userId
router.get('/widgets/user/:userId', (req, res) => {
  const userId = req.params.userId;
  model.getWidgetsByUserId(userId, (err, widgets) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(widgets);
  });
});


module.exports = router;
