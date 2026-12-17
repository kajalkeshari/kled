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
        s.id ,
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
        sites.room,
        GROUP_CONCAT(p.name) AS parameters
      FROM sensors s
      INNER JOIN users u ON s.user_id = u.id
      INNER JOIN sites ON s.site_id = sites.id
      LEFT JOIN parameter_sensor ps ON s.id = ps.sensor_id
      LEFT JOIN parameters p ON ps.parameter_id = p.id
      GROUP BY s.id
      ORDER BY s.id DESC;
    `;
  
    db.all(query, [], (err, rows) => {
      if (err) {
        return callback({ error: 'Failed to fetch sensors', details: err.message }, null);
      }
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


const getAllByUserId = (userId, callback) => {
  const query = `
    SELECT
      s.id AS sensor_id,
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
      sites.room,
      ad.raw_payload,
      ad.timestamp AS latest_timestamp,
      GROUP_CONCAT(DISTINCT p.name) AS parameters
    FROM sensors s
    INNER JOIN users u ON s.user_id = u.id
    INNER JOIN sites ON s.site_id = sites.id
    LEFT JOIN parameter_sensor ps ON s.id = ps.sensor_id
    LEFT JOIN parameters p ON ps.parameter_id = p.id
    LEFT JOIN (
      SELECT a.*
      FROM allsensordata a
      INNER JOIN (
        SELECT sensor_id, MAX(timestamp) AS latest
        FROM allsensordata
        GROUP BY sensor_id
      ) AS latestData ON a.sensor_id = latestData.sensor_id AND a.timestamp = latestData.latest
    ) AS ad ON ad.sensor_id = s.id
    WHERE s.user_id = ?
    GROUP BY s.id
    ORDER BY s.id DESC;
  `;

  db.all(query, [userId], (err, rows) => {
    if (err) {
      return callback({ error: 'Failed to fetch sensors for user', details: err.message }, null);
    }

    const processedRows = rows.map(row => {
      let parameterValues = {};
      if (row.raw_payload) {
        try {
          const payload = JSON.parse(row.raw_payload);
          if (row.parameters) {
            const params = row.parameters.split(',');
            params.forEach(paramName => {
              parameterValues[paramName] = payload[paramName] ?? null;
            });
          }
        } catch (error) {
          console.error('Failed to parse payload', error);
        }
      }

      return {
        ...row,
        parameterValues,
      };
    });

    callback(null, processedRows);
  });
};

  

  const generateSensorReport = (userId, startDatetime, endDatetime, callback) => {
    const query = `
      SELECT
        s.id AS sensor_id,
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
        sites.room,
        dataInRange.raw_payload,
        dataInRange.timestamp AS data_timestamp,
        GROUP_CONCAT(DISTINCT p.name) AS parameters
      FROM sensors s
      INNER JOIN users u ON s.user_id = u.id
      INNER JOIN sites ON s.site_id = sites.id
      LEFT JOIN parameter_sensor ps ON s.id = ps.sensor_id
      LEFT JOIN parameters p ON ps.parameter_id = p.id
      LEFT JOIN (
        SELECT 
          sensor_id, 
          raw_payload, 
          timestamp
        FROM allsensordata
        WHERE timestamp BETWEEN ? AND ?
      ) AS dataInRange ON dataInRange.sensor_id = s.id
      WHERE s.user_id = ?
      GROUP BY s.id, dataInRange.timestamp
      ORDER BY dataInRange.timestamp DESC;
    `;
  
    db.all(query, [startDatetime, endDatetime, userId], (err, rows) => {
      if (err) {
        return callback({ error: 'Failed to generate report', details: err.message }, null);
      }
  
      const processedRows = rows.map(row => {
        let parameterValues = {};
        if (row.raw_payload) {
          try {
            const payload = JSON.parse(row.raw_payload);
            if (row.parameters) {
              const params = row.parameters.split(',');
              params.forEach(paramName => {
                parameterValues[paramName] = payload[paramName] ?? null;
              });
            }
          } catch (error) {
            console.error('Failed to parse payload', error);
          }
        }
        return {
          ...row,
          parameterValues,
        };
      });
  
      callback(null, processedRows);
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
    getAllByUserId,
    generateSensorReport
};
