const mqtt = require('mqtt');
const sqlite3 = require('sqlite3').verbose();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const nodemailer = require('nodemailer');
const cors = require("cors"); 
// require('dotenv').config();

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
  CREATE TABLE IF NOT EXISTS allsensordata (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER NOT NULL,
    sensor_name TEXT,
    raw_payload TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sensor_id) REFERENCES sensors(id)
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
      try {
            const payload = JSON.parse(message.toString());
            io.emit('sensor-update', payload); // 🚀 auto-refresh trigger
            console.log("📡 MQTT -> Frontend:", payload);
        } catch (err) {
            console.log("❌ Invalid JSON in MQTT message");
        }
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



















// const sendAlertEmail = async (devEUI, deviceName, value, type) => {

  
  


//   const mailOptions = {
//     from: process.env.EMAIL_USER,
//     to: process.env.ALERT_EMAIL, // Admin email
//     subject: `🚨 Sensor Alert: ${type} Threshold Exceeded!`,
//     text: `Sensor ID: ${devEUI || 'N/A'}\nSensor Name: ${deviceName || 'Unknown'}\nType: ${type}\nValue: ${value || 'N/A'}\nAlert: Value is too high or low!`
//   };

//   try {
//     await transporter.sendMail(mailOptions);
//     console.log('Alert email sent successfully.');
//   } catch (error) {
//     console.error('Error sending alert email:', error);
//   }
// };




// MQTT Message Handling Function
// function handleMqttMessage(topic, message) {

 

//   try {

//     const Sensordata = JSON.parse(message.toString());
//     const {
//       value, deviceName, battery, co2, data,
//     devEUI, humidity, light_level, pir, pressure, timestamp,
//     rssi, snr, temperature, tvoc, history, o3, pm10, pm2_5
//   } = Sensordata;

//   // console.log('sensordata',Sensordata)

//   if (!Sensordata.devEUI) {
//     console.error("Error:  is missing in received data:", Sensordata);
//     return; // Don't insert if  is missing
// } if (Sensordata.devEUI) {
//   mqttSensorIds.add(Sensordata.devEUI);  // Store only valid devEUI
// }



//     // mqttSensorIds.add(Sensordata.devEUI);
//     const currentTimestamp = new Date().toISOString();
//     console.log('Received MQTT message:', Sensordata);

    

//     db.run(
//       `INSERT INTO sensor_data_new (
//           value, deviceName, battery, co2, data, devEUI, humidity, light_level, pir,
//           pressure, rssi, snr, temperature, tvoc, timestamp, o3, pm10, pm2_5, sensor_name
//         ) 
//         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         Sensordata.value || null,
//         Sensordata.deviceName || null,
//         Sensordata.battery || null,
//         Sensordata.co2 || null,
//         Sensordata.data || null,
//         Sensordata.devEUI || null,
//         Sensordata.humidity || null,
//         Sensordata.light_level || null,
//         Sensordata.pir || null,
//         Sensordata.pressure || null,
//         Sensordata.rssi || null,
//         Sensordata.snr || null,
//         Sensordata.temperature || null,
//         Sensordata.tvoc || null,
//         currentTimestamp,
//         Sensordata.o3 || null,
//         Sensordata.pm10 || null,
//         Sensordata.pm2_5 || null,
//         getSensorName(Sensordata.devEUI)  // 👈 function to generate name
//       ],
//       (err) => {
//         if (err) console.error('Error inserting main data:', err.message);
//         else console.log('✅ Main data inserted successfully.');
//       }
//     );
    

//     // // Save history data if available
//     // if (Sensordata.history && Array.isArray(Sensordata.history)) {
//     //   Sensordata.history.forEach((item) => {
//     //     const historyTimestamp = new Date().toISOString();
//     //     db.run(
//     //       `INSERT INTO sensor_history (devEUI, deviceName, co2, humidity, light_level, pir, pressure, temperature, tvoc, timestamp) 
//     //        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//     //       [
//     //         Sensordata.devEUI || null,
//     //         Sensordata.deviceName || null,
//     //         item.co2 || null,
//     //         item.humidity || null,
//     //         item.light_level || null,
//     //         item.pir || null,
//     //         item.pressure || null,
//     //         item.temperature || null,
//     //         item.tvoc || null,
//     //         historyTimestamp
//     //       ],
//     //       (err) => {
//     //         if (err) console.error('Error inserting history data:', err.message);
//     //         else console.log('✅ History data inserted successfully.');
//     //       }
//     //     );
//     //   });
//     // }

//     // Emit data to frontend clients
//     // io.emit('sensorData', Sensordata);

//     // // Threshold checks for alerts
//     // if (Sensordata.temperature !== undefined && (Sensordata.temperature > 40 || Sensordata.temperature < 10)) {
//     //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.temperature, 'Temperature');
//     // }
//     // if (Sensordata.humidity !== undefined && (Sensordata.humidity > 80 || Sensordata.humidity < 20)) {
//     //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.humidity, 'Humidity');
//     // }
//     // if (Sensordata.co2 !== undefined && Sensordata.co2 > 1000) {
//     //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.co2, 'CO2');
//     // }
//     // if (Sensordata.tvoc !== undefined && Sensordata.tvoc > 500) {
//     //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.tvoc, 'TVOC');
//     // }
//     // const thresholdHigh = 40, thresholdLow = 20;
//     // if (Sensordata.value !== undefined && (Sensordata.value > thresholdHigh || Sensordata.value < thresholdLow)) {
//     //   sendAlertEmail(Sensordata.devEUI, Sensordata.deviceName || Sensordata.value, 'General');
//     // }

//     checkSensorAlerts(Sensordata);
   

//   } catch (error) {
//     console.error('❌ Error processing MQTT message:', error);
//   }
// }


function handleMqttMessage(topic, message) {
  try {
    const Sensordata = JSON.parse(message.toString());
    const { devEUI } = Sensordata;

    if (!devEUI) {
      console.error("❌ devEUI missing in message:", Sensordata);
      return;
    }

    mqttSensorIds.add(devEUI);  // Store only valid devEUI

    console.log('📩 Received MQTT message:', Sensordata);

    const currentTimestamp = new Date().toISOString();
    const raw_payload = JSON.stringify(Sensordata); // Save entire data

    db.get(
      `SELECT id, sensor_name FROM sensors WHERE device_id = ?`,
      [devEUI],
      (err, row) => {
        if (err) {
          console.error("❌ Error fetching sensor details:", err.message);
          return;
        }

        if (!row) {
          console.warn(`⚠️ No sensor found with device_id: ${devEUI}`);
          return;
        }

        const sensor_id = row.id;
        const sensor_name = row.sensor_name;

        console.log(`✅ Sensor found → ID: ${sensor_id}, Name: ${sensor_name}`);

        db.run(
          `INSERT INTO allsensordata (sensor_id, sensor_name, raw_payload, timestamp) VALUES (?, ?, ?, ?)`,
          [sensor_id, sensor_name, raw_payload, currentTimestamp],
          (insertErr) => {
            if (insertErr) {
              console.error("❌ Error inserting data:", insertErr.message);
            } else {
              console.log("✅ Data inserted into allsensordata.");
            }
          }
        );

       

        // Now call alert checking function
        checkSensorAlerts(Sensordata);
      }
    );
  } catch (error) {
    console.error("❌ Error processing message:", error);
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

  const query = `SELECT * FROM allsensordata WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp DESC`;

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

// app.get('/user-sensor-report', (req, res) => {
//   let { startDateTime, endDateTime } = req.query;

//   if (!startDateTime || !endDateTime) {
//       return res.status(400).json({ error: 'Start date and end date with time are required.' });
//   }

//   // Convert ISO DateTime to 'YYYY-MM-DD HH:MM:SS' format
//   const formattedStart = new Date(startDateTime).toISOString().replace('T', ' ').split('.')[0];
//   const formattedEnd = new Date(endDateTime).toISOString().replace('T', ' ').split('.')[0];

//   // console.log("Converted Start DateTime:", formattedStart);
//   // console.log("Converted End DateTime:", formattedEnd);

//   const query = `SELECT * FROM sensor_data WHERE timestamp BETWEEN ? AND ? ORDER BY timestamp DESC`;

//   db.all(query, [formattedStart, formattedEnd], (err, rows) => {
//       if (err) {
//           console.error("Database Query Error:", err);
//           return res.status(500).json({ error: 'Failed to fetch sensor report.' });
//       }
//       if (rows.length === 0) {
//           console.log("No data found for:", formattedStart, "to", formattedEnd);
//           return res.status(404).json({ message: 'No data found for the selected date and time range.' });
//       }
//       res.json({ sensorData: rows });
//   });
// });



app.io = io;

// Fetch Sensor Data for Last 1 Hour (GET)
app.get('/sensor-data-recent', async (req, res) => {
  try {
    const sql = `SELECT * FROM allsensordata 
                 WHERE timestamp >= datetime('now', '-1 hour') 
                 ORDER BY timestamp DESC LIMIT 1`;

    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ sensorData: rows });
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});









app.get('/sensor-data-all', async (req, res) => {
  try {
    const sql = `
      SELECT *
      FROM allsensordata
      WHERE timestamp IN (
        SELECT MAX(timestamp)
        FROM allsensordata
        GROUP BY sensor_id
      )
    `;
    db.all(sql, [], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ sensorData: rows });
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
});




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
    // licenses: "SELECT COUNT(*) AS count FROM licenses",
    sensors: "SELECT COUNT(*) AS count FROM sensors",
    plans: "SELECT COUNT(*) AS count FROM plans",
    subscriptions: "SELECT COUNT(*) AS count FROM subscriptions",
    mqtt_config: "SELECT COUNT(*) AS count FROM mqtt_config",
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














const mqttSensorIds = new Set();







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
  const query = `DELETE FROM allsensordata WHERE id IN (${placeholders})`;

  db.run(query, ids, function (err) {
      if (err) return res.status(500).json({ error: 'Failed to delete sensor data' });
      if (this.changes === 0) return res.status(404).json({ message: 'No sensor data found for the given IDs' });
      res.json({ message: `Deleted ${this.changes} records successfully` });
  });
});


// app.get('/combined-sensor-data/:user_id', (req, res) => {
//   const user_id = req.params.user_id; // Correct way to access user_id

//   const query = `
//     SELECT 
//       sites.site_name,
//       sites.location,
//       sites.address,
//       sites.campus_zone,
//       sites.room,
//       sites.floor,
//       sites.building,
//       sensors.sensor_name,
//       sensors.device_id,
//       sensors.model_id,
//       sensor_data_new.temperature,
//       sensor_data_new.humidity,
//       sensor_data_new.battery,
//       sensor_data_new.light_level,
//       sensor_data_new.pir,
//       sensor_data_new.pressure,
//       sensor_data_new.rssi,
//       sensor_data_new.snr,
//       sensor_data_new.tvoc,
//       sensor_data_new.o3,
//       sensor_data_new.pm10,
//       sensor_data_new.pm2_5,
//       sensor_data_new.deviceName,
//       sensor_data_new.co2,
//       sensor_data_new.timestamp
//     FROM sensor_data_new
//     JOIN sensors ON sensor_data_new.devEUI = sensors.device_id
//     JOIN sites ON sensors.site_id = sites.id
//     WHERE sensors.user_id = ?
//     ORDER BY sensor_data_new.timestamp DESC
//     LIMIT 100
//   `;

//   db.all(query, [user_id], (err, rows) => {
//     if (err) {
//       console.error('Error fetching filtered sensor data:', err);
//       return res.status(500).json({ error: 'Internal Server Error' });
//     }

//     res.json(rows);
//   });
// });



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


async function getSensorFieldsFromDB() {
  return new Promise((resolve, reject) => {
    db.all(`PRAGMA table_info(sensor_data)`, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        // Extract the column names
        const columns = rows.map(row => row.name);
        resolve(columns);
      }
    });
  });
}

const sensorFields = [
  'temperature', 'humidity', 'co2', 'tvoc', 'pm10', 'pm2_5',
  'o3', 'pressure', 'light_level', 'rssi', 'snr', 'pir', 'battery',

];




// const checkSensorAlerts = async (Sensordata) => {
//   const device_id = Sensordata.devEUI ;
//   // console.log('checkSensorAlerts',Sensordata)

//   if (!device_id) {
//     console.error('❌ Device ID missing from sensor data');
//     return;
//   }

//   try {
//     // Fetch alerts from database
//     const alerts = await dbAll('SELECT * FROM sensor_alerts WHERE device_id = ?', [device_id]);
//     if (!Array.isArray(alerts) || alerts.length === 0) {
//       console.warn(`⚠️ No alert settings found for device ${device_id}`);
//       return;
//     }

//     const alert_time = new Date().toISOString().slice(0, 19).replace('T', ' ');
//     const alertPromises = [];

//     for (const alert of alerts) {
//       const paramName = alert.parameter;
//       if (!sensorFields.includes(paramName) || !(paramName in Sensordata)) {
//         continue;
//       }

//       const sensorValue = parseFloat(Sensordata[paramName]);
//       const min = parseFloat(alert.min_value);
//       const max = parseFloat(alert.max_value);

//       if (isNaN(sensorValue) || isNaN(min) || isNaN(max)) {
//         console.warn(`⚠️ Invalid values for ${paramName}: sensor=${sensorValue}, min=${min}, max=${max}`);
//         continue;
//       }

//       if (sensorValue < min || sensorValue > max) {
//         console.log(`🚨 ALERT for ${device_id} - ${paramName}: ${sensorValue} (Limit: ${min}-${max})`);

//         // Prepare alert actions concurrently
//         if (alert.is_alert_type_email === 1 && alert.email) {
//           alertPromises.push(
//             axios
//               .post('http://klediot:5000/api/v1/send-email', {
//                 toEmail: alert.email,
//                 toName: alert.username || 'User',
//                 subject: `🚨 ${paramName} Alert from ${device_id}`,
//                 temperature: sensorValue,
//                 container: device_id,
//               })
//               .then(() => console.log(`✅ Email sent to ${alert.email} for ${paramName}`))
//               .catch((err) =>
//                 console.error('❌ Email sending failed:', err.response?.data || err.message)
//               )
//           );
//         } else if (alert.is_alert_type_email === 1) {
//           console.warn(`⚠️ No email found for device ${device_id}, skipping email alert`);
//         }

//         if (alert.is_enabled === 1) {
//           alertPromises.push(
//             axios
//               .post('http://klediot:5000/api/v1/play-audio', {
//                 device: device_id,
//                 parameter: paramName,
//                 value: sensorValue,
//                 limit: `${min}-${max}`,
//                 time: alert_time,
//               })
//               .then(() => console.log('🔔 Audio alert triggered successfully'))
//               .catch((err) => console.error('❌ Audio alert error:', err.message || err))
//           );
//         }

//         if (alert.is_alert_type_sms === 1 && alert.number) {
//           alertPromises.push(
//             axios
//               .post('http://klediot:5000/api/v1/send-sms', {
//                 name: device_id,
//                 parameter: paramName,
//                 value: sensorValue,
//                 alert_time,
//                 number: alert.number,
//               })
//               .then(() => console.log(`✅ SMS sent to ${alert.number} for ${paramName}`))
//               .catch((err) => console.error('❌ SMS sending failed:', err.message || err))
//           );
//         } else if (alert.is_alert_type_sms === 1) {
//           console.warn(`⚠️ No contact number found for device ${device_id}, skipping SMS alert`);
//         }
//       }
//     }

//     // Execute all alerts concurrently
//     if (alertPromises.length > 0) {
//       await Promise.allSettled(alertPromises).then((results) => {
//         results.forEach((result, index) => {
//           if (result.status === 'rejected') {
//             console.error(`❌ Alert ${index + 1} failed:`, result.reason);
//           }
//         });
//       });
//     }
//   } catch (err) {
//     console.error('❌ DB error in checkSensorAlerts:', err.message || err);
//   }
// };


const checkSensorAlerts = async (Sensordata) => {
  const device_id = Sensordata.devEUI;

  if (!device_id) {
    console.error('❌ Device ID missing from sensor data');
    return;
  }

  try {
    const alerts = await dbAll('SELECT * FROM sensor_alerts WHERE device_id = ?', [device_id]);

    if (!Array.isArray(alerts) || alerts.length === 0) {
      console.warn(`⚠️ No alert settings found for device ${device_id}`);
      return;
    }

    const alert_time = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const alertPromises = [];

    for (const alert of alerts) {
      const paramName = alert.parameter;

      if (!sensorFields.includes(paramName) || !(paramName in Sensordata)) {
        continue;
      }

      const sensorValue = parseFloat(Sensordata[paramName]);
      const min = parseFloat(alert.min_value);
      const max = parseFloat(alert.max_value);

      if (isNaN(sensorValue) || isNaN(min) || isNaN(max)) {
        console.warn(`⚠️ Invalid values for ${paramName}: sensor=${sensorValue}, min=${min}, max=${max}`);
        continue;
      }

      if (sensorValue < min || sensorValue > max) {
  console.log(`🚨 ALERT for ${device_id} - ${paramName}: ${sensorValue} (Limit: ${min}-${max})`);

  // Split multiple emails and phone numbers
  const emails = alert.email?.split(',').map(e => e.trim()).filter(Boolean) || [];
  const phoneNumbers = alert.number?.split(',').map(n => n.trim()).filter(Boolean) || [];

  // Send Email Alerts
  if (alert.is_alert_type_email === 1 && emails.length > 0) {
    emails.forEach(email => {
      alertPromises.push(
        axios.post('http://klediot:5000/api/v1/send-email', {
          toEmail: email,
          toName: alert.username || 'User',
          subject: `🚨 ${paramName} Alert from ${device_id}`,
          temperature: sensorValue,
          container: device_id,
        })
        .then(() => console.log(`✅ Email sent to ${email} for ${paramName}`))
        .catch((err) =>
          console.error(`❌ Email sending failed to ${email}:`, err.response?.data || err.message)
        )
      );
    });
  } else {
    console.warn(`⚠️ No valid emails found for device ${device_id}`);
  }


        // ✅ Audio Alert
        if (alert.is_enabled === 1) {
          alertPromises.push(
            axios.post('http://klediot:5000/api/v1/play-audio', {
              device: device_id,
              parameter: paramName,
              value: sensorValue,
              limit: `${min}-${max}`,
              time: alert_time,
            }).then(() => console.log('🔔 Audio alert triggered successfully'))
              .catch(err => console.error('❌ Audio alert error:', err.message || err))
          );
        }

        // ✅ SMS Alert
        // Send SMS Alerts
  if (alert.is_alert_type_sms === 1 && phoneNumbers.length > 0) {
    phoneNumbers.forEach(number => {
      alertPromises.push(
        axios.post('http://klediot:5000/api/v1/send-sms', {
          name: device_id,
          parameter: paramName,
          value: sensorValue,
          alert_time,
          number,
        })
        .then(() => console.log(`✅ SMS sent to ${number} for ${paramName}`))
        .catch((err) =>
          console.error(`❌ SMS sending failed to ${number}:`, err.message || err)
        )
      );
    });
  } else {
    console.warn(`⚠️ No valid phone numbers found for device ${device_id}`);
  }
      }
    }


    if (alertPromises.length > 0) {
      await Promise.allSettled(alertPromises).then(results => {
        results.forEach((result, index) => {
          if (result.status === 'rejected') {
            console.error(`❌ Alert ${index + 1} failed:`, result.reason);
          }
        });
      });
    }
  } catch (err) {
    console.error('❌ DB error in checkSensorAlerts:', err.message || err);
  }
};



// const checkSensorAlertsmqtt = async (Sensordata) => {
//   const device_id = Sensordata.devEUI;

//   if (!device_id) {
//     console.error('❌ Device ID missing from sensor data');
//     return;
//   }

//   try {
//     const alerts = await dbAll('SELECT * FROM sensor_alerts WHERE device_id = ?', [device_id]);
//     if (!Array.isArray(alerts) || alerts.length === 0) {
//       console.warn(`⚠️ No alert settings found for device ${device_id}`);
//       return;
//     }

//     const alert_time = new Date().toISOString().slice(0, 19).replace('T', ' ');
//     const alertPromises = [];

//     for (const alert of alerts) {
//       const paramName = alert.parameter;
//       if (!sensorFields.includes(paramName) || !(paramName in Sensordata)) {
//         continue;
//       }

//       const sensorValue = parseFloat(Sensordata[paramName]);
//       const min = parseFloat(alert.min_value);
//       const max = parseFloat(alert.max_value);

//       if (isNaN(sensorValue) || isNaN(min) || isNaN(max)) {
//         console.warn(`⚠️ Invalid values for ${paramName}: sensor=${sensorValue}, min=${min}, max=${max}`);
//         continue;
//       }

//       if (sensorValue < min || sensorValue > max) {
//         console.log(`🚨 ALERT for ${device_id} - ${paramName}: ${sensorValue} (Limit: ${min}-${max})`);

//         // 📤 MQTT STOP message publish
//         const mqttMessage = {
//           device_id,
//           parameter: paramName,
//           value: sensorValue,
//           limit: { min, max },
//           command: 'STOP',
//           reason: 'Value out of range',
//           time: alert_time,
//         };

//         mqttClient.publish(`alerts/${device_id}/stop`, JSON.stringify(mqttMessage), {}, (err) => {
//           if (err) console.error('❌ MQTT publish failed:', err.message);
//           else console.log(`📡 MQTT STOP published for ${device_id} → Topic: alerts/${device_id}/stop`);
//         });

//         // 📧 Email alert
//         if (alert.is_alert_type_email === 1 && alert.email) {
//           alertPromises.push(
//             axios.post('http://klediot:5000/api/v1/send-email', {
//               toEmail: alert.email,
//               toName: alert.username || 'User',
//               subject: `🚨 ${paramName} Alert from ${device_id}`,
//               temperature: sensorValue,
//               container: device_id,
//             }).then(() => console.log(`✅ Email sent to ${alert.email} for ${paramName}`))
//               .catch((err) =>
//                 console.error('❌ Email sending failed:', err.response?.data || err.message)
//               )
//           );
//         }

//         // 🔔 Audio alert
//         if (alert.is_enabled === 1) {
//           alertPromises.push(
//             axios.post('http://klediot:5000/api/v1/play-audio', {
//               device: device_id,
//               parameter: paramName,
//               value: sensorValue,
//               limit: `${min}-${max}`,
//               time: alert_time,
//             }).then(() => console.log('🔔 Audio alert triggered successfully'))
//               .catch((err) => console.error('❌ Audio alert error:', err.message || err))
//           );
//         }

//         // 📱 SMS alert
//         if (alert.is_alert_type_sms === 1 && alert.number) {
//           alertPromises.push(
//             axios.post('http://klediot:5000/api/v1/send-sms', {
//               name: device_id,
//               parameter: paramName,
//               value: sensorValue,
//               alert_time,
//               number: alert.number,
//             }).then(() => console.log(`✅ SMS sent to ${alert.number} for ${paramName}`))
//               .catch((err) => console.error('❌ SMS sending failed:', err.message || err))
//           );
//         }
//       }
//     }

//     if (alertPromises.length > 0) {
//       await Promise.allSettled(alertPromises).then((results) => {
//         results.forEach((result, index) => {
//           if (result.status === 'rejected') {
//             console.error(`❌ Alert ${index + 1} failed:`, result.reason);
//           }
//         });
//       });
//     }
//   } catch (err) {
//     console.error('❌ DB error in checkSensorAlerts:', err.message || err);
//   }
// };

















// Export instances
module.exports = { app, server, io, mqttSensorIds};
