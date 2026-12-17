const db = require('../database/db');
const mqtt = require('mqtt');
const WebSocket = require('ws');








// 📌 **1️⃣ Create MQTT Config**
exports.createConfig = (req, res) => {
  const { broker_url, port, username, password, new_topic, is_connected } = req.body;

  db.run(
    `INSERT INTO mqtt_config (broker_url, port, username, password, new_topic, is_connected) VALUES (?, ?, ?, ?, ?, ?)`,
    [broker_url, port, username, password, new_topic, is_connected ? 1 : 0],
    function (err) {
      if (err) return res.status(500).json({ error: "Failed to save config", details: err.message });
      res.status(201).json({ message: "MQTT Config saved successfully", id: this.lastID });
    }
  );
};

// 📌 **2️⃣ Get Latest MQTT Config**
exports.getConfig = (req, res) => {
  db.get(`SELECT * FROM mqtt_config ORDER BY id DESC LIMIT 1`, (err, row) => {
    if (err) return res.status(500).json({ error: "Failed to fetch config", details: err.message });
    if (!row) return res.status(404).json({ error: "No MQTT config found" });
    res.json(row);
  });
};

// 📌 **3️⃣ Get All MQTT Configs**
exports.getConfigAll = (req, res) => {
  db.all(`SELECT * FROM mqtt_config`, (err, rows) => {
    if (err) return res.status(500).json({ error: "Failed to fetch config", details: err.message });
    if (!rows || rows.length === 0) return res.status(404).json({ error: "No MQTT config found" });
    res.json(rows);
  });
};

// 📌 **4️⃣ Update MQTT Config**
exports.updateConfig = (req, res) => {
  const { id } = req.params;
  const { broker_url, port,  new_topic, is_connected } = req.body;

  db.run(
    `UPDATE mqtt_config SET broker_url = ?, port = ?,  new_topic = ?, is_connected = ? WHERE id = ?`,
    [broker_url, port,  new_topic, is_connected ? 1 : 0, id],
    function (err) {
      if (err) return res.status(500).json({ error: "Failed to update config", details: err.message });
      if (this.changes === 0) return res.status(404).json({ error: "Config not found" });
      res.json({ message: "MQTT Config updated successfully" });
    }
  );
};

// 📌 **5️⃣ Delete MQTT Config**
exports.deleteConfig = (req, res) => {
  const { id } = req.params;

  db.run(`DELETE FROM mqtt_config WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json({ error: "Failed to delete config", details: err.message });
    if (this.changes === 0) return res.status(404).json({ error: "Config not found" });
    res.json({ message: "MQTT Config deleted successfully" });
  });
};



const socketIo = require("socket.io");

let mqttClient = null;
let io = null;

// 📌 **Initialize Socket.IO**
exports.initSocket = (server) => {
  io = socketIo(server, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    console.log("⚡ Client Connected to WebSocket");

    socket.on("disconnect", () => {
      console.log("❌ Client Disconnected");
    });
  });
};

// 📌 **Connect to MQTT**
const connectToMQTT = (config) => {
  if (mqttClient) mqttClient.end();

  const options = {
    username: config.username,
    password: config.password,
  };

  mqttClient = mqtt.connect(`mqtt://${config.broker_url}:${config.port}`, options);

  mqttClient.on("connect", () => {
    console.log("✅ MQTT Connected");
    if (config.new_topic) mqttClient.subscribe(config.new_topic);
  });

  mqttClient.on("message", (topic, message) => {
    const receivedMessage = { topic, message: message.toString() };
    console.log("📩 Received:", receivedMessage);

    // 🔥 **Emit real-time data to frontend via WebSocket**
    if (io) io.emit("mqtt_message", receivedMessage);

    // 💾 **Save message to database**
    db.run(
      `INSERT INTO mqtt_messages (topic, message) VALUES (?, ?)`,
      [topic, receivedMessage.message],
      (err) => {
        if (err) console.error("❌ Error saving message:", err.message);
      }
    );
  });

  mqttClient.on("error", (err) => console.error("❌ MQTT Error:", err));
};

// 📌 **API to Save & Connect**
exports.saveConfig = (req, res) => {
  const { broker_url, port, username, password, new_topic } = req.body;

  db.get(
    `SELECT * FROM mqtt_config WHERE broker_url = ? AND port = ?`,
    [broker_url, port],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });

      if (row) {
        return res.status(200).json({ message: "Config already exists!" });
      }

      db.run(
        `INSERT INTO mqtt_config (broker_url, port, username, password, new_topic, is_connected) VALUES (?, ?, ?, ?, ?, ?)`,
        [broker_url, port, username, password, new_topic, 0],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });

          connectToMQTT({ broker_url, port, username, password, new_topic });
          res.json({ message: "Config saved and MQTT connection established!" });
        }
      );
    }
  );
};

// 📌 **8️⃣ Publish MQTT Message**
exports.publishMessage = (req, res) => {
  const { topic, message } = req.body;
  if (mqttClient) {
    mqttClient.publish(topic, message);
    res.json({ message: `Message sent to ${topic}` });
  } else {
    res.status(400).json({ error: 'MQTT Client not connected' });
  }
};


// 📌 **9️⃣ Get Received MQTT Messages**
exports.getReceivedMessages = (req, res) => {
  db.all(`SELECT * FROM mqtt_messages ORDER BY received_at DESC`, (err, rows) => {
    if (err) return res.status(500).json({ error: "Failed to fetch messages", details: err.message });
    res.json(rows);
  });
};





exports.setActiveConfig = (req, res) => {
  const { id } = req.params; // जिस config को active करना है

  db.run(`UPDATE mqtt_config SET is_connected = 0`, (err) => {
    if (err) return res.status(500).json({ error: "Failed to disconnect all", details: err.message });

    db.run(`UPDATE mqtt_config SET is_connected = 1 WHERE id = ?`, [id], function (err) {
      if (err) return res.status(500).json({ error: "Failed to set active config", details: err.message });
      if (this.changes === 0) return res.status(404).json({ error: "Config not found" });
      res.json({ message: "Active config set successfully!" });
    });
  });
};


exports.getAllBrokerConfigs = (req, res) => {
  db.all(`SELECT id, broker_url, is_connected FROM mqtt_config`, (err, rows) => {
    if (err) return res.status(500).json({ error: "Failed to fetch broker configs", details: err.message });

    res.json({
      message: "Broker configs fetched successfully",
      data: rows,
    });
  });
};
