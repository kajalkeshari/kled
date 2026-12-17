const Widget = require('../models/widgetModel');
const Sensor = require('../models/sensorModel');

exports.addWidget = (req, res) => {
  Widget.createWidget(req.body, (err, newWidget) => {
    if (err) {
      console.error('Error adding widget:', err);
      return res.status(500).json({ error: 'Failed to add widget. ' + err.message });
    }
    res.status(201).json(newWidget);
  });
};

exports.updateWidget = (req, res) => {
  const widgetId = req.params.id;
  Widget.updateWidget(widgetId, req.body, (err, updatedWidget) => {
    if (err) {
      console.error(`Error updating widget ${widgetId}:`, err);
      return res.status(500).json({ error: 'Failed to update widget. ' + err.message });
    }
    res.status(200).json(updatedWidget);
  });
};

exports.deleteWidget = (req, res) => {
  const widgetId = req.params.id;
  Widget.deleteWidget(widgetId, (err, result) => {
    if (err) {
      console.error(`Error deleting widget ${widgetId}:`, err);
      return res.status(500).json({ error: 'Failed to delete widget. ' + err.message });
    }
    res.status(200).json({ message: 'Widget deleted successfully', ...result });
  });
};
