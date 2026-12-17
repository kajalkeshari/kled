// const mqtt = require('mqtt'); // MQTT library
// const sqlite3 = require('sqlite3').verbose(); // SQLite library
// const express = require('express');
// const bodyParser = require('body-parser');
// const http = require('http'); // Required for Socket.IO
// const { Server } = require('socket.io'); // Socket.IO

// // Express and Socket.IO Setup
// const app = express();
// const server = http.createServer(app);
// const io = new Server(server);

// app.use(bodyParser.json());

// // MQTT Configuration
// const Topic = '/kled/uplink/'; // Subscribe to all topics
// const Broker_URL = 'broker.hivemq.com';

// const options = {
//     clientId: 'ASD1234',
//     port: 1883,
//     keepalive: 60,
//     clean: true,
//     protocol: 'mqtt',
//     reconnectPeriod: 1000,
//     connectTimeout: 4000,
//     autoUseTopicAlias: true,
//     autoAssignTopicAlias: true,
//     debug: true,
// };

// const client = mqtt.connect(Broker_URL, options);
// client.on('connect', mqtt_connect);
// client.on('reconnect', mqtt_reconnect);
// client.on('error', mqtt_error);
// client.on('message', mqtt_messageReceived);
// client.on('close', mqtt_close);


// // Define the mqtt_messageReceived function
// function mqtt_messageReceived(topic, message, packet) {
//     const messageStr = message.toString().trim(); // Convert byte array to string and trim

//     // If message contains commas, assume it should be split into clientID and message
//     if (messageStr.includes(',')) {
//         const messageArr = messageStr.split(",");
//         if (messageArr.length !== 2) {
//             console.error("Invalid payload received:", messageStr);
//         } else {
//             insert_message(topic, messageStr, packet);
//         }
//     } else {
//         // If no comma, treat it as a plain message and insert
//         insert_message(topic, messageStr, packet);
//     }
// }


// function mqtt_connect() {
//     console.log("Connected to MQTT Broker");
//     client.subscribe(Topic, { qos: 0 }, mqtt_subscribe);
// }

// function mqtt_subscribe(err, granted) {
//     if (err) {
//         console.error("Subscription error:", err);
//     } else {
//         console.log("Subscribed to topic:", Topic);
//     }
// }

// function mqtt_reconnect() {
//     console.log("Reconnecting to MQTT broker...");
//     client.subscribe(Topic, { qos: 0, retain: false });
// }

// function mqtt_error(err) {
//     console.error("MQTT Error:", err);
// }

// function mqtt_close() {
//     console.log("MQTT connection closed");
// }

// // SQLite Setup
// const dbPath = "./database/kled.sqlite";
// const db = new sqlite3.Database(dbPath, (err) => {
//     if (err) {
//         console.error("Error connecting to SQLite database:", err.message);
//     } else {
//         console.log("Connected to SQLite database at", dbPath);
//     }
// });

// // Create table if it doesn't exist
// db.serialize(() => {
//     db.run(`CREATE TABLE IF NOT EXISTS sensor_data (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         clientID TEXT,
//         topic TEXT,
//         message TEXT,
//         timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
//     )`, (err) => {
//         if (err) {
//             console.error("Error creating table:", err.message);
//         } else {
//             console.log("Table 'sensor_data' is ready.");
//         }
//     });
// });

// function insert_message(topic, messageStr, packet) {
//     const messageArr = extract_string(messageStr); // Split string into an array
//     const clientID = messageArr[0];
//     const message = messageArr[1];

//     const sql = `INSERT INTO sensor_data (clientID, topic, message) VALUES (?, ?, ?)`;
//     db.run(sql, [clientID, topic, message], function (err) {
//         if (err) {
//             console.error("Error inserting message into database:", err.message);
//         } else {
//             console.log(`Message added (ID: ${this.lastID}):`, messageStr);

//             // Emit the message to connected clients via Socket.IO
//             console.log("Emitting message:", { // Debugging the emitted message
//                 id: this.lastID,
//                 clientID,
//                 topic,
//                 message,
//                 timestamp: new Date(),
//             });
//             io.emit('new_message', {
//                 id: this.lastID,
//                 clientID,
//                 topic,
//                 message,
//                 timestamp: new Date(),
//             });
//         }
//     });
// }


// // Publish Function
// function publish_message(topic, message) {
//     if (client.connected) {
//         client.publish(topic, message, { retain: false }, (err) => {
//             if (err) {
//                 console.error('Error publishing message:', err);
//             } else {
//                 console.log(`Message published to topic "${topic}":`, message);
//             }
//         });
//     } else {
//         console.error('MQTT client is not connected. Unable to publish message.');
//     }
// }

// // Split a string into an array of substrings
// function extract_string(messageStr) {
//     return messageStr.split(",");
// }



// // Handle Socket.IO connections
// io.on('connection', (socket) => {
//     console.log('A client connected:', socket.id);

//     // Handle disconnection
//     socket.on('disconnect', () => {
//         console.log('A client disconnected:', socket.id);
//     });
// });

// // GET all messages
// app.get('/messages', (req, res) => {
//     const sql = `SELECT * FROM sensor_data ORDER BY timestamp DESC`;
//     db.all(sql, [], (err, rows) => {
//         if (err) {
//             return res.status(500).json({ error: err.message });
//         }
//         res.json({ messages: rows });
//     });
// });

// // POST to save message to the database
// app.post('/messages', (req, res) => {
//     const { clientID, device_name, topic, message } = req.body;
//     const sql = `INSERT INTO sensor_data (clientID, topic, message) VALUES (?, ?, ?)`;

//     db.run(sql, [clientID, topic, message], function (err) {
//         if (err) {
//             return res.status(500).json({ error: err.message });
//         }
//         res.status(201).json({ id: this.lastID, message: 'Message saved successfully!' });
//     });
// });

// // POST to publish a message via MQTT
// app.post('/publish', (req, res) => {
//     const { topic, message } = req.body;
//     publish_message(topic, message);
//     res.json({ message: 'Message published to MQTT' });
// });



// module.exports = {
//     db, // SQLite database connection
//     insert_message, // Function to insert messages into the database
//     client, // MQTT client instance
//     mqtt_connect, // Function to handle MQTT connection
//     publish_message,
//     mqtt_messageReceived, // Message processing function
//     io, // Socket.IO instance
// };
