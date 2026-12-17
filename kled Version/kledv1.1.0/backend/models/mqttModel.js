const db = require('../database/db'); // SQLite database connection

const MqttConfig = {
  // Create a new MQTT configuration
  createConfig: (data, callback) => {
    const sql = `
      INSERT INTO mqtt_config (broker_url, port, username, password, new_topic, is_connected, created_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    `;
    const params = [
      data.broker_url,
      data.port,
      data.username,
      data.password,
      data.new_topic,
      data.is_connected
    ];

    db.run(sql, params, function (err) {
      if (err) return callback(err);
      callback(null, { id: this.lastID });
    });
  },

  // Get the latest configuration
  getConfig: (callback) => {
    const sql = 'SELECT * FROM mqtt_config ORDER BY created_at DESC LIMIT 1';
    db.get(sql, (err, row) => {
      if (err) return callback(err);
      callback(null, row);
    });
  },

  // Update an existing configuration
  updateConfig: (id, data, callback) => {
    const sql = `
      UPDATE mqtt_config SET 
        broker_url = ?, 
        port = ?, 
        username = ?, 
        password = ?, 
        new_topic = ?, 
        is_connected = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `;
    const params = [
      data.broker_url,
      data.port,
      data.username,
      data.password,
      data.new_topic,
      data.is_connected,
      id
    ];

    db.run(sql, params, function (err) {
      if (err) return callback(err);
      callback(null, { id, message: 'Config updated successfully' });
    });
  },

  // Delete a configuration by ID
  deleteConfig: (id, callback) => {
    const sql = `DELETE FROM mqtt_config WHERE id = ?`;
    db.run(sql, [id], function (err) {
      if (err) return callback(err);
      callback(null, { id, message: 'Config deleted successfully' });
    });
  },
};

module.exports = MqttConfig;
