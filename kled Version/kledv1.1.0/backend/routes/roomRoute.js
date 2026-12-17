const express = require("express");
const { fetchRooms, mapSensorToRoom } = require("../controllers/roomController");

const router = express.Router();

// Route to fetch all rooms
router.get("/rooms", fetchRooms);

// Route to map a sensor to a room
router.post("/map-sensor", mapSensorToRoom);

module.exports = router;
