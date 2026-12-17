const db = require('../database/db');

// 🌟 Function to create a new sensor
const createSensor = (sensorData, callback) => {
    const { device_id, model_id, sensor_name, user_id, site_id } = sensorData;
    const status = 'active';

   

    const checkUserQuery = `SELECT id FROM users WHERE id = ?`;
    db.get(checkUserQuery, [user_id], (err, userRow) => {
        if (err) return callback({ error: 'Database error', details: err.message }, null);
        if (!userRow) return callback({ error: 'User ID does not exist' }, null);

        const query = `
            INSERT INTO sensors (device_id, model_id,sensor_name, user_id, site_id, status)
             VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.run(query, [device_id, model_id, sensor_name,user_id, site_id, status], function (err) {
            if (err) {
                console.error('Insert Error:', err.message);
                return callback({ error: 'Failed to create sensor', details: err.message }, null);
            }
            callback(null, { message: 'Sensor created successfully', sensor_id: this.lastID });
        });
    });
};

// 🌟 Function to get all sensors with associated user and site information
const getAll = (callback) => {
  const query = `
      SELECT
          s.id,
          s.device_id,
          s.sensor_name,
          s.model_id,
          s.status,
          u.name AS user_name,
          u.email,
          sites.site_name,
          sites.location,
          sites.address,
          sites.floor,
          sites.campus_zone,
          sites.building,
            sites.room
      FROM sensors s
      INNER JOIN users u ON s.user_id = u.id
      INNER JOIN sites ON s.site_id = sites.id
      ORDER BY s.id DESC;
  `;

  db.all(query, [], (err, rows) => {
      if (err) return callback({ error: 'Failed to fetch sensors', details: err.message }, null);
      callback(null, rows);
  });
};


// 🌟 Function to get sensors by user ID
const getByUserId = (user_id, callback) => {
    const query = `
        SELECT 
            s.id,
            s.device_id,
            s.model_id,
            s.status,
            u.name AS user_name,
            sites.site_name,
            sites.location,
            sites.address
        FROM sensors s
        INNER JOIN users u ON s.user_id = u.id
        INNER JOIN sites ON s.site_id = sites.id
        WHERE s.user_id = ?;
    `;

    db.all(query, [user_id], (err, rows) => {
        if (err) return callback({ error: 'Failed to fetch user sensors', details: err.message }, null);
        callback(null, rows);
    });
};

// 🌟 Function to get site information by sensor ID
const getSitesById = (sensorId, callback) => {
    const query = `SELECT * FROM sites WHERE id = ?`;
    db.get(query, [sensorId], (err, row) => {
        if (err) return callback({ error: 'Failed to fetch site details', details: err.message }, null);
        callback(null, row);
    });
};

// 🌟 Function to count total sensors
const getTotalSensorCount = (callback) => {
    const query = 'SELECT COUNT(*) AS total_sensors FROM sensors';
    db.get(query, [], (err, row) => {
        if (err) return callback({ error: 'Failed to count sensors', details: err.message }, null);
        callback(null, row?.total_sensors);
    });
};

const updateSensor = (sensorId, sensorData, callback) => {
  const { device_id, model_id,sensor_name, user_id, site_id} = sensorData;

  console.log('Sensor Data:', sensorData);
  console.log('Sensor ID:', sensorId);

  const query = `
      UPDATE sensors
      SET device_id = ?, model_id = ?, sensor_name = ? ,user_id = ?, site_id = ?,  updated_at = CURRENT_TIMESTAMP
      WHERE id = ?;
  `;

  db.run(query, [device_id, model_id, sensor_name,  user_id, site_id,  sensorId], function (err) {
      if (err) {
          console.error('Update Error:', err.message);
          return callback({ error: 'Failed to update sensor', details: err.message }, null);
      }

      if (this.changes === 0) {
          return callback({ error: 'No sensor found with the given ID' }, null);
      }

      callback(null, { message: 'Sensor updated successfully', changes: this.changes });
  });
};


// 🌟 Function to delete a sensor
const deleteSensor = (sensorId, callback) => {
    const query = `DELETE FROM sensors WHERE id = ?`;
    db.run(query, [sensorId], function (err) {
        if (err) return callback({ error: 'Failed to delete sensor', details: err.message }, null);
        callback(null, { message: 'Sensor deleted successfully', changes: this.changes });
    });
};

module.exports = {
    createSensor,
    getAll,
    getByUserId,
    getSitesById,
    getTotalSensorCount,
    updateSensor,
    deleteSensor,
};
