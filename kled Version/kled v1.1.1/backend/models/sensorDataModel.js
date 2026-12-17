const db = require('../database/db');

const SensorDataModel = {
  getAll: (callback) => {
    const sql = `
      SELECT ad.*, s.device_id, s.sensor_name, p.name AS parameter_name, p.id AS parameter_id
      FROM allsensordata ad
      JOIN parameter_sensor ps ON ps.sensor_id = ad.sensor_id
      JOIN sensors s ON s.id = ad.sensor_id
      JOIN parameters p ON p.id = ps.parameter_id
    `;
  
    db.all(sql, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
  
      const processedRows = rows.map(row => {
        let rawPayload = {};
        try {
          rawPayload = JSON.parse(row.raw_payload);
        } catch (e) {
          console.error("Failed to parse raw_payload", e);
        }
  
        const parameterValue = rawPayload[row.parameter_name.toLowerCase()] ?? null;
        return {
          ...row,
          parameter_value: parameterValue
        };
      });
  
      callback(null, processedRows);
    });
  }
  ,
      
    

  getById: (id, callback) => {
    db.get(`SELECT * FROM sensor_data WHERE data_id = ?`, [id], callback);
  },

  create: (data, callback) => {
    const { sensor_id, parameter_id, value } = data;
    db.run(
      `INSERT INTO sensor_data (sensor_id, parameter_id, value) VALUES (?, ?, ?)`,
      [sensor_id, parameter_id, value],
      function (err) {
        callback(err, { data_id: this.lastID, ...data });
      }
    );
  },

  update: (id, data, callback) => {
    const { value } = data;
    db.run(
      `UPDATE sensor_data SET value = ?, timestamp = CURRENT_TIMESTAMP WHERE data_id = ?`,
      [value, id],
      function (err) {
        callback(err, { updated: this.changes });
      }
    );
  },

  delete: (id, callback) => {
    db.run(`DELETE FROM sensor_data WHERE data_id = ?`, [id], callback);
  }
};

module.exports = SensorDataModel;
