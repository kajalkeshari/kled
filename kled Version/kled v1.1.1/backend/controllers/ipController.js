const os = require("os");
const { getIP, addIP, deleteIP, getAllIPs } = require("../models/ipModel.js");

// 🔹 Get Local System IP
const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  for (let key in interfaces) {
    for (let iface of interfaces[key]) {
      if (iface.family === "IPv4" && !iface.internal) return iface.address;
    }
  }
  return "127.0.0.1"; // Default fallback
};

// 🔹 Check System IP Automatically
exports.checkIP = (req, res) => {
  const systemIP = getLocalIP();
  console.log("🔍 System IP:", systemIP);

  getIP(systemIP, (err, row) => {
    if (err) {
      console.error("❌ Database Error:", err);
      return res.status(500).json({ message: "Database Error" });
    }
    if (row) {
      return res.json({ success: true, message: "✅ IP Matched, Redirecting..." });
    }
    return res.status(403).json({ success: false, message: "❌ Unauthorized System!" });
  });
};

// 🔹 Check User Input IP for Login
exports.checkIPWithUserInput = (req, res) => {
  const { ip } = req.body;
  if (!ip) return res.status(400).json({ message: "⚠️ Please enter your IP address!" });

  getIP(ip, (err, row) => {
    if (err) return res.status(500).json({ message: "❌ Database Error!" });

    if (row) {
      return res.json({ success: true, message: "✅ IP Matched, Redirecting..." });
    }
    return res.status(403).json({ success: false, message: "❌ Unauthorized System!" });
  });
};

// 🔹 Add New IP to Database
exports.addNewIP = (req, res) => {
  const { ip } = req.body;
  if (!ip) return res.status(400).json({ message: "⚠️ IP is required!" });

  addIP(ip, (err) => {
    if (err) {
      if (err.message.includes("UNIQUE constraint failed")) {
        return res.status(400).json({ message: "⚠️ IP Already Exists!" });
      }
      return res.status(500).json({ message: "❌ Database Error!" });
    }
    res.json({ message: "✅ IP Added Successfully!" });
  });
};

// 🔹 Delete IP from Database
exports.deleteIPController = (req, res) => {
  const { ip } = req.body;
  if (!ip) return res.status(400).json({ message: "⚠️ IP is required!" });

  deleteIP(ip, (err, result) => {
    if (err) return res.status(500).json({ message: "❌ Database Error!" });
    res.json({ message: "✅ IP Deleted Successfully!", result });
  });
};

// 🔹 Get All IPs
exports.getAllIPsController = (req, res) => {
  getAllIPs((err, rows) => {
    if (err) return res.status(500).json({ message: "❌ Database Error!" });
    res.json({rows});
  });
};
