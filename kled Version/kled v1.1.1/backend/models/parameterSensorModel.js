const db = require('../database/db');

const ParameterSensorModel = {
  getAll: (callback) => {
    const query = `
      SELECT ps.id, ps.sensor_id, ps.parameter_id, s.device_id, s.sensor_name, p.name AS parameter_name
      FROM parameter_sensor ps
      JOIN sensors s ON ps.sensor_id = s.id
      JOIN parameters p ON ps.parameter_id = p.id
    `;
    db.all(query, [], callback);
  },

  linkSensorParameter: (sensor_id, parameter_id, callback) => {
    db.run(
      `INSERT INTO parameter_sensor (sensor_id, parameter_id) VALUES (?, ?)`,
      [sensor_id, parameter_id],
      function (err) {
        callback(err, { id: this.lastID, sensor_id, parameter_id });
      }
    );
  },

  deleteLink: (id, callback) => {
    db.run(`DELETE FROM parameter_sensor WHERE id = ?`, [id], callback);
  }
};

module.exports = ParameterSensorModel;
