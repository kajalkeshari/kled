const db = require("../database/db");

// 🔹 Get IP from Database
exports.getIP = (ip, callback) => {
  db.get("SELECT * FROM allowed_ips WHERE ip_address = ?", [ip], (err, row) => {
    if (err) {
      console.error("❌ Database Error (Fetching IP):", err.message);
      callback(err, null);
    } else {
      console.log("✅ IP Fetched:", row);
      callback(null, row);
    }
  });
};

// 🔹 Add New IP in Database
exports.addIP = (ip, callback) => {
  db.run(
    "INSERT INTO allowed_ips (ip_address) VALUES (?)",
    [ip],
    function (err) {
      if (err) {
        console.error("❌ Database Error (Adding IP):", err.message);
        callback(err);
      } else {
        console.log("✅ IP Added Successfully! ID:", this.lastID);
        callback(null);
      }
    }
  );
};

// 🔹 Delete IP from Database
exports.deleteIP = (ip, callback) => {
  db.run(
    "DELETE FROM allowed_ips WHERE ip_address = ?",
    [ip],
    function (err) {
      if (err) {
        console.error("❌ Database Error (Deleting IP):", err.message);
        callback(err);
      } else {
        if (this.changes > 0) {
          console.log("✅ IP Deleted Successfully!");
          callback(null, { message: "IP Deleted Successfully!" });
        } else {
          console.log("⚠️ IP Not Found!");
          callback(null, { message: "IP Not Found!" });
        }
      }
    }
  );
};

// 🔹 Get All IPs from Database
exports.getAllIPs = (callback) => {
  db.all("SELECT * FROM allowed_ips", [], (err, rows) => {
    if (err) {
      console.error("❌ Database Error (Fetching All IPs):", err.message);
      callback(err, null);
    } else {
      console.log("✅ All IPs Fetched:", rows);
      callback(null, rows);
    }
  });
};
