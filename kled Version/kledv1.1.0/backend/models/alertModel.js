// models/alertModel.js
const db = require('../database/db');  // Assuming you have a db.js that sets up the SQLite database connection

const Alert = {
  createAlert: (data, callback) => {
    const sql = `
      INSERT INTO alerts (
        sensor_id, user_id, threshold_value, message, status, 
        visualAlarm, audioAlarm, emailNotification, smsNotification, escalationRule
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      data.sensor_id,
      data.user_id,
      data.threshold_value,
      data.message,
      data.status,
      data.visualAlarm,
      data.audioAlarm,
      data.emailNotification,
      data.smsNotification,
      data.escalationRule,
    ];

    db.run(sql, params, function (err) {
      if (err) {
        callback(err);
      } else {
        callback(null, { id: this.lastID });
      }
    });
  },

  getAlertsByUser: (userId, callback) => {
    const sql = 'SELECT * FROM alerts WHERE user_id = ?';
    db.all(sql, [userId], (err, rows) => {
      if (err) {
        callback(err);
      } else {
        callback(null, rows);
      }
    });
  },

  getAlertById: (id, callback) => {
    const sql = 'SELECT * FROM alerts WHERE id = ?';
    db.get(sql, [id], (err, row) => {
      if (err) {
        callback(err);
      } else {
        callback(null, row);
      }
    });
  },



  getAllAlerts: (callback) => {
    const sql = 'SELECT * FROM alerts '; // Retrieve all alerts, ordered by creation date
    db.all(sql, [], (err, rows) => {
      if (err) {
        callback(err);
      } else {
        callback(null, rows);
      }
    });
  },


  updateAlert: (id, data, callback) => {
    const sql = `
      UPDATE alerts SET
        sensor_id = ?, user_id = ?, threshold_value = ?, message = ?, status = ?,
        visualAlarm = ?, audioAlarm = ?, emailNotification = ?, smsNotification = ?, escalationRule = ?
      WHERE id = ?
    `;
    const params = [
      data.sensor_id,
      data.user_id,
      data.threshold_value,
      data.message,
      data.status,
      data.visualAlarm,
      data.audioAlarm,
      data.emailNotification,
      data.smsNotification,
      data.escalationRule,
      id,
    ];

    db.run(sql, params, function (err) {
      if (err) {
        callback(err);
      } else {
        callback(null, { id });
      }
    });
  },

  getAlertsByUser: (userId, callback) => {
    const sql = 'SELECT * FROM alerts WHERE user_id = ?';
    db.all(sql, [userId], (err, rows) => {
      if (err) {
        callback(err);
      } else {
        callback(null, rows);
      }
    });
  },

  getAlertIdsByUser: (userId, callback) => {
    const sql = 'SELECT id, user_id FROM alerts WHERE user_id = ?';
    db.all(sql, [userId], (err, rows) => {
      if (err) {
        callback(err);
      } else {
        callback(null, rows);
      }
    });
  },


  deleteAlert: (id, callback) => {
    const sql = 'DELETE FROM alerts WHERE id = ?';
    db.run(sql, [id], function (err) {
      if (err) {
        callback(err);
      } else {
        callback(null, { id });
      }
    });
  },
};

module.exports = Alert;
