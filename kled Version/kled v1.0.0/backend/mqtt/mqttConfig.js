const mqtt = require('mqtt');
const sqlite3 = require('sqlite3').verbose();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const nodemailer = require('nodemailer');
const cors = require("cors"); 
require('dotenv').config();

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
let currentBroker = "";
let currentTopic = "";






// SQLite Database setup
const db = new sqlite3.Database('./database/kled.sqlite', (err) => {
  if (err) {
    console.error('Error connecting to SQLite:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    db.run(
      `CREATE TABLE IF NOT EXISTS sensor_data_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
     TEXT,
     TEXT,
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
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    value TEXT,
    deviceName TEXT);`
    );
  }
});

// Email alert setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS 
  }
});



app.post('/connect/mqttserver', (req, res) => {
  const { brokerUrl, topic } = req.body;

  try {
    if (!brokerUrl) {
      return res.status(404).json({ message: 'Broker URL is required' });
    }

    // Disconnect the previous client if it exists
    if (client) {
      client.end();
      console.log('🔌 Disconnected from previous broker');
    }

    

    // Connect to the new MQTT broker
    client = mqtt.connect(brokerUrl);
    currentBroker = brokerUrl;
    currentTopic = topic;

    client.on('connect', () => {
      console.log(`✅ Connected to MQTT broker: ${currentBroker}`);
      currentTopic = topic;


  // Handle incoming messages only from the current broker
  client.on('message', (topic, message) => {
    if (brokerUrl === currentBroker) {
      handleMqttMessage(topic, message);
    }
  });


      // Subscribe to the new topic
      client.subscribe(currentTopic, (err) => {
        if (err) {
          console.log('❌ Subscription error:', err);
        } else {
          console.log(`✅ Subscribed to topic: ${currentTopic}`);
        }
      });
    });

    // Respond to the client after connecting
    console.log('connected to new broker')
    res.json({ message: 'Connected to new MQTT broker', brokerUrl: currentBroker, topic: currentTopic });
  } catch (error) {
    console.log('❌ Error connecting to MQTT broker:', error);
    res.status(500).json({ message: 'Error connecting to MQTT broker', error });
  }
});










// Function to send alert email
const sendAlertEmail = async (devEUI, deviceName, value, type) => {

  // const alertMessage = `Sensor ID: ${ || 'N/A'} | Sensor Name: ${deviceName || 'Unknown'} | Type: ${type} | Value: ${value} | Alert: Value is too high or low!`;

  // // Save alert to database
  // db.run(
  //   `INSERT INTO alerts (, user_id, deviceName, type, value, threshold_value, message, status, visualAlarm, audioAlarm, emailNotification, smsNotification, escalationRule)
  //    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  //   [
  //      || null,
  //     // user_id || null,
  //     deviceName || 'Unknown',
  //     type || 'General',
  //     value ?? null,
  //     threshold_value ?? 0,        // Default to 0 if missing
  //     `Alert for ${deviceName} - ${type}: ${value}`,
  //     'active',
  //     false,
  //     false,
  //     true,
  //     false,
  //     ''
  //   ],
  //   (err) => {
  //     if (err) {
  //       console.error('Error saving alert to database:', err.message);
  //     } else {
  //       console.log('Alert saved successfully.');
  //     }
  //   }
  // );
  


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

// Handling incoming MQTT messages
// MQTT Message Handling Function
function handleMqttMessage(topic, message) {

 

  try {

    const Sensordata = JSON.parse(message.toString());
    const {
      value, deviceName, battery, co2, data,
    devEUI, humidity, light_level, pir, pressure, timestamp,
    rssi, snr, temperature, tvoc, history
  } = Sensordata;

  console.log('sensordata',Sensordata)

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
      `INSERT INTO sensor_data_new (value, deviceName, battery, co2, data, devEUI, humidity, light_level, pir, pressure, rssi, snr, temperature, tvoc, timestamp) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        currentTimestamp
      ],
      (err) => {
        if (err) console.error('Error inserting main data:', err.message);
        else console.log('✅ Main data inserted successfully.');
      }
    );

    // Save history data if available
    if (Sensordata.history && Array.isArray(Sensordata.history)) {
      Sensordata.history.forEach((item) => {
        const historyTimestamp = new Date().toISOString();
        db.run(
          `INSERT INTO sensor_history (devEUI, deviceName, co2, humidity, light_level, pir, pressure, temperature, tvoc, timestamp) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            Sensordata.devEUI || null,
            Sensordata.deviceName || null,
            item.co2 || null,
            item.humidity || null,
            item.light_level || null,
            item.pir || null,
            item.pressure || null,
            item.temperature || null,
            item.tvoc || null,
            historyTimestamp
          ],
          (err) => {
            if (err) console.error('Error inserting history data:', err.message);
            else console.log('✅ History data inserted successfully.');
          }
        );
      });
    }

    // Emit data to frontend clients
    io.emit('sensorData', Sensordata);

    // Threshold checks for alerts
    if (Sensordata.temperature !== undefined && (Sensordata.temperature > 40 || Sensordata.temperature < 10)) {
      sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.temperature, 'Temperature');
    }
    if (Sensordata.humidity !== undefined && (Sensordata.humidity > 80 || Sensordata.humidity < 20)) {
      sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.humidity, 'Humidity');
    }
    if (Sensordata.co2 !== undefined && Sensordata.co2 > 1000) {
      sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.co2, 'CO2');
    }
    if (Sensordata.tvoc !== undefined && Sensordata.tvoc > 500) {
      sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.tvoc, 'TVOC');
    }
    const thresholdHigh = 40, thresholdLow = 20;
    if (Sensordata.value !== undefined && (Sensordata.value > thresholdHigh || Sensordata.value < thresholdLow)) {
      sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.value, 'General');
    }

  } catch (error) {
    console.error('❌ Error processing MQTT message:', error);
  }
}




app.post('/publish', (req, res) => {
  const {   value, deviceName, battery, co2, data, devEUI, humidity, timestamp, light_level, pir, pressure, rssi, snr, temperature, tvoc } = req.body;

  if (! devEUI|| !value) {
    return res.status(400).json({ message: ' devEUI and value are required.' });
  }

  const testMessage = JSON.stringify({
      value, deviceName, battery, co2, data, devEUI, humidity, timestamp, light_level, pir, pressure, rssi, snr, temperature, tvoc
  });

  client.publish(topic, testMessage, (err) => {
    if (err) {
      return res.status(500).json({ message: 'MQTT Publish Error', error: err.message });
    }
    console.log('Test message published:', testMessage);
    res.json({ message: 'Test message published successfully' });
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


app.get("/user-sensor-report", (req, res) => {
  const { userId, startDateTime, endDateTime } = req.query;

  if (!userId || !startDateTime || !endDateTime) {
    return res.status(400).json({ error: "User ID, start date, and end date with time are required." });
  }

  const query = `
    SELECT sd.*, s.user_id AS assignedUser
    FROM sensor_data_new sd
    INNER JOIN sensors s ON sd.devEUI = s.device_id
    WHERE s.user_id = ? AND sd.timestamp BETWEEN ? AND ?
    ORDER BY sd.timestamp DESC;
  `;

  db.all(query, [userId, startDateTime, endDateTime], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Failed to fetch sensor report." });
    }
    if (rows.length === 0) {
      return res.status(404).json({ message: "No data found for the selected date and time range." });
    }
    res.json({ sensorData: rows });
  });
});



app.io = io;

// Fetch Sensor Data for Last 1 Hour (GET)
app.get('/sensor-data-recent', async (req, res) => {
  try {
    const sql = `SELECT * FROM sensor_data_new 
                 WHERE timestamp >= datetime('now', '-7 hour') 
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

app.get('/sensor-data', (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  const sql = `SELECT * FROM sensor_data_new ORDER BY timestamp DESC LIMIT ? OFFSET ?`;
  db.all(sql, [parseInt(limit), parseInt(offset)], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ page, limit, sensorData: rows });
  });
});


// Add Sensor Data (POST)
// app.post('/sensor-data', async (req, res) => {
//   const { , value } = req.body;

//   if (! || !value) {
//     return res.status(400).json({ error: ' and value are required' });
//   }

//   try {
//     const fetchQuery = `SELECT deviceName,  FROM sensors WHERE id = ?`;
//     db.get(fetchQuery, [], (err, row) => {
//       if (err) return res.status(500).json({ error: err.message });
//       if (!row) return res.status(404).json({ error: 'Sensor not found' });

//       const { deviceName,  } = row;
//       const insertQuery = `INSERT INTO sensor_data_new (, value, deviceName, ) VALUES (?, ?, ?, ?)`;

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

// Delete Sensor Data (DELETE)
// app.delete('/sensor-data/:id', async (req, res) => {
//   const sensorId = req.params.id;

//   try {
//     db.run(`DELETE FROM sensor_data_new WHERE id = ?`, [sensorId], function (err) {
//       if (err) return res.status(500).json({ error: 'Failed to delete sensor data' });
//       if (this.changes === 0) return res.status(404).json({ message: 'Sensor data not found' });
//       res.json({ message: 'Sensor data deleted successfully' });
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
    SELECT sd.* 
    FROM sensor_data_new sd
    INNER JOIN sensors s ON sd.devEUI = s.device_id;
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Database error:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }

    res.json({ sensorData: rows });
  });
});

app.get("/user-sensors/:userId", (req, res) => {
  const { userId } = req.params;

  const query = `
    SELECT 
      sd.*, 
      s.user_id AS assignedUser, 
      st.address, 
      st.building, 
      st.room, 
      st.floor, 
      st.site_name
    FROM sensor_data_new sd
    INNER JOIN sensors s ON sd.devEUI = s.device_id
    INNER JOIN sites st ON s.site_id = st.id
    WHERE s.user_id = ?;
  `;

  db.all(query, [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ sensors: rows });
  });
});





const mqttSensorIds = new Set();




app.get('/sensor-data-admin', async (req, res) => {
  try {
    const sql = `SELECT * FROM sensor_data_new 
                 WHERE timestamp >= datetime('now', '-7 hour') 
                 ORDER BY timestamp DESC`;

    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      // Filter only those sensor data where devEUI matches an admin-added sensor ID
      const filteredData = rows.filter((row) => mqttSensorIds.has(row.devEUI));

      res.json({ sensorData: filteredData });
    });

  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Export instances
module.exports = { app, server, io, mqttSensorIds  };
