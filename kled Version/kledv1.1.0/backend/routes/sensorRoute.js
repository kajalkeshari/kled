// routes/sensors.js
const express = require('express');
const router = express.Router();
const sensorsController = require('../controllers/sensorController');
// const checkIp = require('../middleware/checkIpMiddleware');

// Route to create a new sensor
router.post('/sensors', sensorsController.createSensor);

// Route to get all sensors
router.get('/sensors', sensorsController.getAllSensors);

// Route to get sensors by user ID
router.get('/sensors/user/:userId', sensorsController.getSensorsByUserId);

router.get('/total-sensors', sensorsController.getTotalSensorCount);

// Route to update a sensor by ID
router.put('/sensors/:id', sensorsController.updateSensor);

// Route to delete a sensor by ID
router.delete('/sensors/:id', sensorsController.deleteSensor);

router.post("/assign-sensor", sensorsController.assignSensor);

// Route to get sensors assigned to a user
router.get("/user-sensors/:userId", sensorsController.getUserSensors);

router.get("/sensors/:id", sensorsController.getDevicesBySiteId);

module.exports = router;
