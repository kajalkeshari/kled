const db = require('../database/db');
const { v4: uuidv4 } = require('uuid');


exports.getAllWidgets = (callback) => {
  db.all(`SELECT * FROM widgets`, [], (err, rows) => {
    if (err) return callback(err);
    callback(null, rows);
  });
};

exports.getWidgetById = (id, callback) => {
  db.get(`SELECT * FROM widgets WHERE id = ?`, [id], (err, row) => {
    if (err) return callback(err);
    callback(null, row);
  });
};


exports.getWidgetsByUserId = (userId, callback) => {
  db.all(`SELECT * FROM widgets WHERE userId = ?`, [userId], (err, rows) => {
    if (err) return callback(err);
    callback(null, rows);
  });
};



exports.updateWidget = (id, widget, callback) => {
  const { userId, type, graphType, sensorId, selectedParameters, color } = widget;

  // Ensure selectedParameters is an array
  const selectedParamsArray = Array.isArray(selectedParameters)
    ? selectedParameters
    : typeof selectedParameters === 'string'
      ? selectedParameters.split(',')
      : [];

  db.run(
    `UPDATE widgets
     SET userId = ?, type = ?, graphType = ?, sensorId = ?, selectedParameters = ?, color = ?
     WHERE id = ?`,
    [userId, type, graphType, sensorId, selectedParamsArray.join(','), color, id],
    function (err) {
      if (err) return callback(err);
      callback(null, { id, ...widget });
    }
  );
};

exports.createWidget = (widget, callback) => {
  const id = uuidv4();
  const { userId, type, graphType, sensorId, selectedParameters, color } = widget;

  // Ensure selectedParameters is an array
  const selectedParamsArray = Array.isArray(selectedParameters)
    ? selectedParameters
    : typeof selectedParameters === 'string'
      ? selectedParameters.split(',')
      : [];

  db.run(
    `INSERT INTO widgets (id, userId, type, graphType, sensorId, selectedParameters, color)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, userId, type, graphType, sensorId, selectedParamsArray.join(','), color],
    function (err) {
      if (err) return callback(err);
      callback(null, { id, ...widget });
    }
  );
};

exports.deleteWidget = (id, callback) => {
  db.run(`DELETE FROM widgets WHERE id = ?`, [id], function (err) {
    if (err) return callback(err);
    callback(null, { deletedId: id });
  });
};
