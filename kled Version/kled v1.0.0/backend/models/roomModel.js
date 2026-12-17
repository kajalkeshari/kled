const db = require('../database/db');

const RoomModel = {
  // Fetch all rooms
  getAllRooms: (callback) => {
    db.all("SELECT * FROM rooms", [], (err, rows) => {
      if (err) {
        console.error('Error fetching rooms:', err);
        return callback(err);
      }
      // Format the sensor field to an array if needed
      rows.forEach(row => {
        row.sensors = row.sensors.split(','); // Convert comma-separated sensors to an array
      });
      callback(null, rows);
    });
  },

  // Fetch room by sensor
  getRoomBySensor: (sensorId, callback) => {
    db.get(
      "SELECT room_name FROM rooms WHERE sensors LIKE ?",
      [`%${sensorId}%`],
      callback
    );
  },
};

module.exports = RoomModel;
