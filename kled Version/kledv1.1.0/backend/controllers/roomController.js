const RoomModel = require('../models/roomModel');

// Fetch all rooms
const fetchRooms = (req, res) => {
  RoomModel.getAllRooms((err, rows) => {
    // console.log("rows",rows);
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
};

// Map sensor to room
const mapSensorToRoom = (req, res) => {
  const { sensorId } = req.body;

  if (!sensorId) {
    return res.status(400).json({ message: 'Sensor ID is required.' });
  }

  RoomModel.getRoomBySensor(sensorId, (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (row) {
      res.json({ room: row.room_name });
    } else {
      res.status(404).json({ message: 'Sensor not found in any room.' });
    }
  });
};

module.exports = { fetchRooms, mapSensorToRoom };
