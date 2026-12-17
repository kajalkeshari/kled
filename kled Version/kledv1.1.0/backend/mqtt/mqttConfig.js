const mqtt = require('mqtt');
const sqlite3 = require('sqlite3').verbose();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const nodemailer = require('nodemailer');
const cors = require("cors"); 

const path = require('path');
// require('dotenv').config({ path: path.join(__dirname, '../.env') });

const baseURL = process.env.ALERT_API;
console.log('Base URL:', baseURL);

// Initialize Express app and HTTP server
const app = express();
const server = http.createServer(app);
app.use(express.json());
app.use(cors());

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});


let client = null;
let currentBroker = null;  
let currentTopic = null;






// SQLite Database setup
const db = new sqlite3.Database('./database/kled.sqlite', (err) => {
  if (err) {
    console.error('Error connecting to SQLite:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    db.run(`
    CREATE TABLE IF NOT EXISTS sensor_data_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deviceName TEXT,  
    battery REAL,
    co2 REAL,
    data TEXT,
    devEUI TEXT,
    humidity REAL,
    light_level REAL,
    pir TEXT,
    pressure REAL,
    rssi REAL,
    snr REAL,
    temperature REAL,
    tvoc REAL,
    o3 REAL,                -- New column for O₃
    pm10 REAL,              -- New column for PM10
    pm2_5 REAL,             -- New column for PM2.5
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    value TEXT,
    assignedUser INTEGER, 
    FOREIGN KEY (assignedUser) REFERENCES users(id) ON DELETE SET NULL
);

   
   
   
   
   
       `);
  }
});

// Email alert setup





// Function to send alert email
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS 
  }
});













app.post('/connect/mqttserver', (req, res) => {
    const { brokerUrl, topic } = req.body;

    if (!brokerUrl) {
        return res.status(400).json({ message: 'Broker URL is required' });
    }

    // Disconnect the previous client if it exists
    if (client) {
        client.end();
        console.log('🔌 Disconnected from previous broker');
    }

    // Connect to the new MQTT broker
    client = mqtt.connect(brokerUrl);

    let isResponseSent = false; // Prevent multiple responses

    // Handle successful connection
    client.on('connect', () => {
        console.log(`✅ Connected to MQTT broker: ${brokerUrl}`);
        currentBroker = brokerUrl;
        currentTopic = topic;

        client.subscribe(currentTopic, (err) => {
            if (err) {
                console.log('❌ Subscription error:', err);
                if (!isResponseSent) {
                    res.status(500).json({ message: 'Subscription error', error: err.message });
                    isResponseSent = true;
                }
            } else {
                console.log(`✅ Subscribed to topic: ${currentTopic}`);
                if (!isResponseSent) {
                    res.status(200).json({ message: 'Connected to new MQTT broker', brokerUrl, topic });
                    isResponseSent = true;
                }
            }
        });
    });

    // Handle connection failure
    client.on('error', (err) => {
        console.log('❌ Error connecting to MQTT broker:', err.message);
        client.end(); // Ensure we close the faulty connection
        if (!isResponseSent) {
            res.status(500).json({ message: 'Error connecting to MQTT broker', error: err.message });
            isResponseSent = true;
        }
    });

      client.on('message', (topic, message) => {
    if (brokerUrl === currentBroker) {
      handleMqttMessage(topic, message);
    }
  });

    // Handle connection timeout
    client.on('offline', () => {
        console.log('❌ MQTT Broker is offline');
        client.end();
        if (!isResponseSent) {
            res.status(500).json({ message: 'MQTT Broker is offline' });
            isResponseSent = true;
        }
    });
});



















const sendAlertEmail = async (devEUI, deviceName, value, type) => {

  
  


  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.ALERT_EMAIL, // Admin email
    subject: `🚨 Sensor Alert: ${type} Threshold Exceeded!`,
    text: `Sensor ID: ${devEUI || 'N/A'}\nSensor Name: ${deviceName || 'Unknown'}\nType: ${type}\nValue: ${value || 'N/A'}\nAlert: Value is too high or low!`
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Alert email sent successfully.');
  } catch (error) {
    console.error('Error sending alert email:', error);
  }
};


// MQTT Message Handling Function
function handleMqttMessage(topic, message) {

 

  try {

    const Sensordata = JSON.parse(message.toString());
    const {
      value, deviceName, battery, co2, data,
    devEUI, humidity, light_level, pir, pressure, timestamp,
    rssi, snr, temperature, tvoc, history, o3, pm10, pm2_5
  } = Sensordata;

  // console.log('sensordata',Sensordata)

  if (!Sensordata.devEUI) {
    console.error("Error:  is missing in received data:", Sensordata);
    return; // Don't insert if  is missing
} if (Sensordata.devEUI) {
  mqttSensorIds.add(Sensordata.devEUI);  // Store only valid devEUI
}



    // mqttSensorIds.add(Sensordata.devEUI);
    const currentTimestamp = new Date().toISOString();
    console.log('Received MQTT message:', Sensordata);

    // Save main sensor data
    db.run(
      `INSERT INTO sensor_data_new (value, deviceName, battery, co2, data, devEUI, humidity, light_level, pir, pressure, rssi, snr, temperature, tvoc,  timestamp,  o3, pm10, pm2_5) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? , ?, ?, ?)`,
      [
        Sensordata.value || null,
        Sensordata.deviceName || null,
        Sensordata.battery || null,
        Sensordata.co2 || null,
        Sensordata.data || null,
        Sensordata.devEUI || null,
        Sensordata.humidity || null,
        Sensordata.light_level || null,
        Sensordata.pir || null,
        Sensordata.pressure || null,
        Sensordata.rssi || null,
        Sensordata.snr || null,
        Sensordata.temperature || null,
        Sensordata.tvoc || null,
        
        currentTimestamp,
        Sensordata.o3 || null,
        Sensordata.pm10 || null,
        Sensordata.pm2_5 || null,
      ],
      
      (err) => {
        if (err) console.error('Error inserting main data:', err.message);
        else console.log('✅ Main data inserted successfully.');
      }
      
    );

    // // Save history data if available
    // if (Sensordata.history && Array.isArray(Sensordata.history)) {
    //   Sensordata.history.forEach((item) => {
    //     const historyTimestamp = new Date().toISOString();
    //     db.run(
    //       `INSERT INTO sensor_history (devEUI, deviceName, co2, humidity, light_level, pir, pressure, temperature, tvoc, timestamp) 
    //        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    //       [
    //         Sensordata.devEUI || null,
    //         Sensordata.deviceName || null,
    //         item.co2 || null,
    //         item.humidity || null,
    //         item.light_level || null,
    //         item.pir || null,
    //         item.pressure || null,
    //         item.temperature || null,
    //         item.tvoc || null,
    //         historyTimestamp
    //       ],
    //       (err) => {
    //         if (err) console.error('Error inserting history data:', err.message);
    //         else console.log('✅ History data inserted successfully.');
    //       }
    //     );
    //   });
    // }

    // Emit data to frontend clients
    // io.emit('sensorData', Sensordata);

    // // Threshold checks for alerts
    // if (Sensordata.temperature !== undefined && (Sensordata.temperature > 40 || Sensordata.temperature < 10)) {
    //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.temperature, 'Temperature');
    // }
    // if (Sensordata.humidity !== undefined && (Sensordata.humidity > 80 || Sensordata.humidity < 20)) {
    //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.humidity, 'Humidity');
    // }
    // if (Sensordata.co2 !== undefined && Sensordata.co2 > 1000) {
    //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.co2, 'CO2');
    // }
    // if (Sensordata.tvoc !== undefined && Sensordata.tvoc > 500) {
    //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.tvoc, 'TVOC');
    // }
    // const thresholdHigh = 40, thresholdLow = 20;
    // if (Sensordata.value !== undefined && (Sensordata.value > thresholdHigh || Sensordata.value < thresholdLow)) {
    //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.value, 'General');
    // }

    checkSensorAlerts(Sensordata);
    // checkSensorAlertsEmail(Sensordata);
    // checkSensorAudioAlerts(Sensordata);

  } catch (error) {
    console.error('❌ Error processing MQTT message:', error);
  }
}




app.post('/publish', (req, res) => {
  const { topic, message } = req.body;

  if (!topic || !message) {
      return res.status(400).json({ message: 'Topic and message are required' });
  }

  if (!client || client.connected === false) {
      return res.status(500).json({ message: 'Not connected to MQTT broker' });
  }

  // Publish message to the topic
  client.publish(topic, message, (err) => {
      if (err) {
          console.error('❌ Error publishing message:', err.message);
          return res.status(500).json({ message: 'Error publishing message', error: err.message });
      }
      console.log(`✅ Message published to topic: ${topic}`);
      res.json({ message: 'Message published successfully', topic, message });
  });
});




app.get('/sensor-report', (req, res) => {
  const { startDateTime, endDateTime } = req.query;

  if (!startDateTime || !endDateTime) {
      return res.status(400).json({ error: 'Start date and end date with time are required.' });
  }

  const query = `SELECT * FROM sensor_data_new WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp DESC`;

  db.all(query, [startDateTime, endDateTime], (err, rows) => {
      if (err) {
          return res.status(500).json({ error: 'Failed to fetch sensor report.' });
      }
      if (rows.length === 0) {
          return res.status(404).json({ message: 'No data found for the selected date and time range.' });
      }
      res.json({ sensorData: rows });
  });
});





// app.get("/user-sensor-report", (req, res) => {
//   const { userId, startDateTime, endDateTime } = req.query;

//   if (!userId || !startDateTime || !endDateTime) {
//     return res.status(400).json({ error: "User ID, start date, and end date with time are required." });
//   }

//   // Convert to proper format if needed
//   const formattedStart = new Date(startDateTime).toISOString();
//   const formattedEnd = new Date(endDateTime).toISOString();
// console.log(formattedStart,formattedEnd)
//   const query = `
//     SELECT sd.*, s.user_id AS assignedUser
//     FROM sensor_data_new sd
//     INNER JOIN sensors s ON sd.devEUI = s.device_id
//     WHERE s.user_id = ? 
//       AND sd.timestamp >= ? 
//       AND sd.timestamp <= ?
//     ORDER BY sd.timestamp DESC;
//   `;

//   db.all(query, [userId, formattedStart, formattedEnd], (err, rows) => {
//     if (err) {
//       return res.status(500).json({ error: "Failed to fetch sensor report." });
//     }
//     if (rows.length === 0) {
//       return res.status(404).json({ message: "No data found for the selected date and time range." });
//     }
//     res.json({ sensorData: rows });
//   });
// });

app.get('/user-sensor-report', (req, res) => {
  let { startDateTime, endDateTime } = req.query;

  if (!startDateTime || !endDateTime) {
      return res.status(400).json({ error: 'Start date and end date with time are required.' });
  }

  // Convert ISO DateTime to 'YYYY-MM-DD HH:MM:SS' format
  const formattedStart = new Date(startDateTime).toISOString().replace('T', ' ').split('.')[0];
  const formattedEnd = new Date(endDateTime).toISOString().replace('T', ' ').split('.')[0];

  // console.log("Converted Start DateTime:", formattedStart);
  // console.log("Converted End DateTime:", formattedEnd);

  const query = `SELECT * FROM sensor_data_new WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp DESC`;

  db.all(query, [formattedStart, formattedEnd], (err, rows) => {
      if (err) {
          console.error("Database Query Error:", err);
          return res.status(500).json({ error: 'Failed to fetch sensor report.' });
      }
      if (rows.length === 0) {
          console.log("No data found for:", formattedStart, "to", formattedEnd);
          return res.status(404).json({ message: 'No data found for the selected date and time range.' });
      }
      res.json({ sensorData: rows });
  });
});



app.io = io;

// Fetch Sensor Data for Last 1 Hour (GET)
app.get('/sensor-data-recent', async (req, res) => {
  try {
    const sql = `SELECT * FROM sensor_data_new 
                 WHERE timestamp >= datetime('now', '-1 hour') 
                 ORDER BY timestamp DESC`;

    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ sensorData: rows });
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});







// Fetch Sensor Data (GET)
app.get('/sensor-data-all', async (req, res) => {
  try {
    const sql = 'SELECT * FROM sensor_data_new ORDER BY timestamp DESC';
    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ sensorData: rows });
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// app.get('/sensor-data', (req, res) => {
//   const { page = 1, limit = 10 } = req.query;
//   const offset = (page - 1) * limit;

//   const sql = `SELECT * FROM sensor_data_new ORDER BY timestamp DESC LIMIT ? OFFSET ?`;
//   db.all(sql, [parseInt(limit), parseInt(offset)], (err, rows) => {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json({ page, limit, sensorData: rows });
//   });
// });


// Add Sensor Data (POST)
// app.post('/sensor-data', async (req, res) => {
//   const { , value } = req.body;

//   if (! || !value) {
//     return res.status(400).json({ error: ' and value are required' });
//   }

//   try {
//     const fetchQuery = SELECT deviceName,  FROM sensors WHERE id = ?;
//     db.get(fetchQuery, [], (err, row) => {
//       if (err) return res.status(500).json({ error: err.message });
//       if (!row) return res.status(404).json({ error: 'Sensor not found' });

//       const { deviceName,  } = row;
//       const insertQuery = INSERT INTO sensor_data_new (, value, deviceName, ) VALUES (?, ?, ?, ?);

//       db.run(insertQuery, [, value, deviceName, ], (err) => {
//         if (err) return res.status(500).json({ error: err.message });
//         res.json({ message: 'Data saved successfully' });
//       });
//     });
//   } catch (error) {
//     res.status(500).json({ error: 'Internal Server Error' });
//   }
// });

// Update Sensor Data (PUT)
// app.put('/sensor-data/:id', async (req, res) => {
//   const sensorId = req.params.id;
//   const { , value, deviceName,  } = req.body;

//   if (!) {
//     return res.status(400).json({ error: ' is required' });
//   }

//   try {
//     const updateQuery = `
//       UPDATE sensor_data_new 
//       SET  = ?, value = ?, deviceName = ?,  = ? 
//       WHERE id = ?`;

//     db.run(updateQuery, [, value || '', deviceName || '',  || '', sensorId], function (err) {
//       if (err) return res.status(500).json({ error: 'Failed to update sensor data' });
//       res.json({ message: 'Sensor data updated successfully' });
//     });
//   } catch (error) {
//     res.status(500).json({ error: 'Internal Server Error' });
//   }
// });


// Dashboard Data Counts (GET)


app.get("/dashboard", async (req, res) => {
  const queries = {
    users: "SELECT COUNT(*) AS count FROM users",
    sites: "SELECT COUNT(*) AS count FROM sites",
    licenses: "SELECT COUNT(*) AS count FROM licenses",
    sensors: "SELECT COUNT(*) AS count FROM sensors",
    plans: "SELECT COUNT(*) AS count FROM plans",
    subscriptions: "SELECT COUNT(*) AS count FROM subscriptions",
  };

  let results = {};
  let completedQueries = 0;
  const totalQueries = Object.keys(queries).length;

  for (const [key, query] of Object.entries(queries)) {
    db.get(query, (err, row) => {
      results[key] = err ? { error: "Failed to fetch data" } : row.count || 0;
      completedQueries++;
      if (completedQueries === totalQueries) res.json(results);
    });
  }
});

// Socket.IO for Admin Alerts
io.on('connection', (socket) => {
  console.log('Admin connected via socket');

  socket.emit('welcome', { message: 'Welcome Admin' });

  socket.on('sendAlert', (data) => io.emit('newAlert', data));
  socket.on('welcome', (data) => console.log('Received from server:', data));
  socket.emit('newAlert', { message: 'New alert triggered' });

  socket.on('disconnect', () => console.log('Admin disconnected'));
});


// WebSocket Connection
io.on('connection', (socket) => {
  console.log('New WebSocket connection established');
});

app.get('/sensor-data-filter', (req, res) => {
  const query = `
    SELECT sd.*, s.device_id
FROM sensor_data_new sd
LEFT JOIN sensors s ON sd.devEUI = s.device_id;

  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Database error:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    res.json({ sensorData: rows });
  });
});




app.get('/user-sensors/:user_id', (req, res) => {
  const userId = req.params.user_id;

  // Step 1: Fetch sensor details along with site details using JOIN
  const sensorQuery = `
    SELECT s.device_id, s.site_id, s.model_id, s.sensor_name,
           st.site_name AS site_name, st.address, 
           st.campus_zone, st.building, st.floor, st.room
    FROM sensors s
    LEFT JOIN sites st ON s.site_id = st.id
    WHERE s.user_id = ?`;


  db.all(sensorQuery, [userId], (err, sensors) => {
      if (err) {
          console.error("Error fetching sensors:", err);
          return res.status(500).json({ error: "Database error while fetching sensors", details: err.message });
      }

      if (sensors.length === 0) {
          return res.status(404).json({ message: "No sensors found for this user" });
      }

      // Extract device IDs and prepare sensor list
      const sensorDataList = sensors.map(s => ({
        device_id: s.device_id ? s.device_id.trim() : null,
        model_id: s.model_id ? s.model_id.trim() : null,
        sensor_name: s.sensor_name ? s.model_id.trim() : null,
          site: {
              site_id: s.site_id,
              site_name: s.site_name || null,
              address: s.address || null,
              campus_zone: s.campus_zone || null,
              building: s.building || null,
              floor: s.floor || null,
              room: s.room || null
          }
      }));

      const deviceIds = sensorDataList.map(s => s.device_id);

      // console.log("Sensor Data with Site Details:", sensorDataList);

      // Step 2: Fetch sensor data using device_id
      if (deviceIds.length === 0) {
          return res.json({ sensors: sensorDataList });
      }

      const placeholders = deviceIds.map(() => '?').join(','); // Create ?,?,? for query
      const dataQuery = `SELECT * FROM sensor_data_new WHERE TRIM(devEUI) IN (${placeholders}) ORDER BY timestamp DESC`;

      db.all(dataQuery, deviceIds, (err, sensorData) => {
          if (err) {
              console.error("Error fetching sensor data:", err);
              return res.status(500).json({ error: "Database error while fetching sensor data", details: err.message });
          }

          // Merge sensor and sensor_data
          const mergedResponse = sensorDataList.map(sensor => ({
              ...sensor,
              sensor_data: sensorData.filter(data => data.devEUI.trim() === sensor.device_id)
          }));

          res.json({ sensors: mergedResponse });
      });
  });
});



// app.get('/user-sensor-report', (req, res) => {
//   const { userId, startDateTime, endDateTime } = req.query;
//   console.log(req.body)

//   if (!userId || !startDateTime || !endDateTime) {
//       return res.status(400).json({ error: "User ID, start date, and end date are required." });
//   }

//   // Step 1: Fetch all sensor details linked to the user
//   const sensorQuery = `
//       SELECT s.device_id, s.site_id, s.model_id,
//              st.site_name, st.address, 
//              st.campus_zone, st.building, st.floor, st.room
//       FROM sensors s
//       LEFT JOIN sites st ON s.site_id = st.id
//       WHERE s.user_id = ?`;

//   db.all(sensorQuery, [userId], (err, sensors) => {
//       if (err) {
//           console.error("Error fetching sensors:", err);
//           return res.status(500).json({ error: "Database error while fetching sensors", details: err.message });
//       }

//       if (sensors.length === 0) {
//           return res.status(404).json({ message: "No sensors found for this user." });
//       }

//       // Extract device IDs and prepare sensor list
//       const sensorDataList = sensors.map(s => ({
//           device_id: s.device_id ? s.device_id.trim() : null,
//           model_id: s.model_id ? s.model_id.trim() : null,
//           site: {
//               site_id: s.site_id,
//               site_name: s.site_name || null,
//               address: s.address || null,
//               campus_zone: s.campus_zone || null,
//               building: s.building || null,
//               floor: s.floor || null,
//               room: s.room || null
//           }
//       }));

//       const deviceIds = sensorDataList.map(s => s.device_id).filter(Boolean);

//       if (deviceIds.length === 0) {
//           return res.json({ sensors: sensorDataList });
//       }

//       // Step 2: Fetch sensor data for these sensors within the given date range
//       const placeholders = deviceIds.map(() => '?').join(',');
//       const dataQuery = `
//           SELECT * FROM sensor_data_new 
//           WHERE TRIM(devEUI) IN (${placeholders}) 
//           AND timestamp BETWEEN ? AND ?
//           ORDER BY timestamp DESC`;

//       db.all(dataQuery, [...deviceIds, startDateTime, endDateTime], (err, sensorData) => {
//           if (err) {
//               console.error("Error fetching sensor data:", err);
//               return res.status(500).json({ error: "Database error while fetching sensor data", details: err.message });
//           }

//           // Merge sensor and sensor_data
//           const mergedResponse = sensorDataList.map(sensor => ({
//               ...sensor,
//               sensor_data: sensorData.filter(data => data.devEUI.trim() === sensor.device_id)
//           }));

//           res.json({ sensors: mergedResponse });
//       });
//   });
// });







const mqttSensorIds = new Set();


app.get('/sensor_data_admin', async (req, res) => {
  try {
    const sql = `
      SELECT * FROM sensor_data_new 
      WHERE devEUI IN (${Array.from(mqttSensorIds).map(() => '?').join(',')})
      ORDER BY timestamp DESC 
      LIMIT 1`;

    db.all(sql, [...mqttSensorIds], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ sensorData: rows });
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});




// Single Sensor Data Delete
app.delete('/sensor-data/:id', async (req, res) => {
  const sensorId = req.params.id;

  db.run('DELETE FROM sensor_data_new WHERE id = ?', [sensorId], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to delete sensor data' });
      if (this.changes === 0) return res.status(404).json({ message: 'Sensor data not found' });
      res.json({ message: 'Sensor data deleted successfully' });
  });
});


app.delete('/sensor-data', async (req, res) => {
  const { ids } = req.body; // Expecting an array of IDs

  if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'Invalid request, provide an array of IDs' });
  }

  const placeholders = ids.map(() => '?').join(',');
  const query = `DELETE FROM sensor_data_new WHERE id IN (${placeholders})`;

  db.run(query, ids, function (err) {
      if (err) return res.status(500).json({ error: 'Failed to delete sensor data' });
      if (this.changes === 0) return res.status(404).json({ message: 'No sensor data found for the given IDs' });
      res.json({ message: `Deleted ${this.changes} records successfully` });
  });
});


app.get('/combined-sensor-data/:user_id', (req, res) => {
  const user_id = req.params.user_id; // Correct way to access user_id

  const query = `
    SELECT 
      sites.site_name,
      sites.location,
      sites.address,
      sites.campus_zone,
      sites.room,
      sites.floor,
      sites.building,
      sensors.sensor_name,
      sensors.device_id,
      sensors.model_id,
      sensor_data_new.temperature,
      sensor_data_new.humidity,
      sensor_data_new.battery,
      sensor_data_new.light_level,
      sensor_data_new.pir,
      sensor_data_new.pressure,
      sensor_data_new.rssi,
      sensor_data_new.snr,
      sensor_data_new.tvoc,
      sensor_data_new.o3,
      sensor_data_new.pm10,
      sensor_data_new.pm2_5,
      sensor_data_new.deviceName,
      sensor_data_new.co2,
      sensor_data_new.timestamp
    FROM sensor_data_new
    JOIN sensors ON sensor_data_new.devEUI = sensors.device_id
    JOIN sites ON sensors.site_id = sites.id
    WHERE sensors.user_id = ?
    ORDER BY sensor_data_new.timestamp DESC
    LIMIT 100
  `;

  db.all(query, [user_id], (err, rows) => {
    if (err) {
      console.error('Error fetching filtered sensor data:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }

    res.json(rows);
  });
});



app.get("/sensor-info", (req, res) => {
  const fixedSensorTypes = [
    "battery",
    "co2",
    "humidity",
    "light_level",
    "pir",
    "pressure",
    "rssi",
    "snr",
    "temperature",
    "tvoc",
    "o3",
    "pm10",
    "pm2_5"
  ];

  const sensorQuery = `SELECT sensor_name, device_id FROM sensors;`;

  db.all(sensorQuery, [], (err, sensors) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json({
      sensors,
      sensor_types: fixedSensorTypes
    });
  });
});

const { promisify } = require('util');
const axios = require('axios');

// Use correct database reference
const dbAll = promisify(db.all).bind(db);

const sensorFields = [
  'temperature', 'humidity', 'co2', 'tvoc', 'pm10', 'pm2_5',
  'o3', 'pressure', 'light_level', 'rssi', 'snr', 'pir', 'battery',

];



















// console.log("Base URL for alerts:", baseURL);


const checkSensorAlerts = async (Sensordata) => {  
  const device_id = Sensordata.devEUI || Sensordata.device_id || Sensordata.deviceName;

  if (!device_id) {
    console.error("❌ Device ID missing from sensor data");
    return;
  }

  try {
    const alerts = await dbAll(`SELECT * FROM sensor_alerts WHERE device_id = ?`, [device_id]);
    // console.log("Alerts for device:", alerts);

    if (!Array.isArray(alerts) || alerts.length === 0) {
      console.warn(`⚠️ No alert settings found for device ${device_id}`);
      return;
    }

    const alert_time = new Date().toISOString().slice(0, 19).replace('T', ' ');

    for (const alert of alerts) {
      const paramName = alert.parameter;

      if (!sensorFields.includes(paramName)) continue;
      if (!(paramName in Sensordata)) continue;

      const sensorValue = parseFloat(Sensordata[paramName]);
      const min = parseFloat(alert.min_value);
      const max = parseFloat(alert.max_value);

      if (isNaN(sensorValue)) continue;

      if (sensorValue < min || sensorValue > max) {

      


        console.log(`🚨 ALERT for ${device_id} - ${paramName}: ${sensorValue} (Limit: ${min}-${max})`);

        // Check if contact number exists
        if (!alert.number) {
          console.warn(`⚠️ No contact number found for device ${device_id}, skipping SMS alert.`);
          continue;
        }

if(alert.is_alert_type_email === 1){


  try {
    await axios.post(`${baseURL}/send-email`, {
      toEmail: alert.email,
      toName: alert.username || "User",
      subject: `🚨 ${paramName} Alert from ${device_id}`,
      temperature: sensorValue,
      container: device_id
    });
    console.log("Base URL:", baseURL);
console.log("Email Payload:", {
  toEmail: alert.email,
  toName: alert.username || "User",
  subject: `🚨 ${paramName} Alert from ${device_id}`,
  temperature: sensorValue,
  container: device_id
});


    console.log(`✅ Email sent to ${alert.email} for ${paramName}`);
  } catch (emailErr) {
    console.error('❌ Email sending failed:', emailErr.response?.data || emailErr.message);
  }






}

if(alert.is_enabled === 1){

try {
  await axios.post(`${baseURL}/play-audio`, {
    device: device_id,
    parameter: paramName,
    value: sensorValue,
    limit: `${min}-${max}`,
    time: alert_time
  });
  console.log("🔔 Audio alert triggered successfully");
} catch (audioErr) {
  console.error("❌ Audio alert error:", audioErr.message || audioErr);
}

}









if(alert.is_alert_type_sms === 1){
        try {
          await axios.post(`${baseURL}/send-sms`, {
            name: device_id,
            parameter: paramName,
            value: sensorValue,
            alert_time,
            number: alert.number
          });

          console.log(`✅ SMS sent to ${alert.number} for ${paramName}`);
        } catch (smsErr) {
          console.error("❌ SMS sending failed:", smsErr.message || smsErr);
        }
      }
    }
  }
  } catch (err) {
    console.error("❌ DB error in checkSensorAlerts:", err.message || err);
  }
};
























// Export instances
module.exports = { app, server, io, mqttSensorIds};
