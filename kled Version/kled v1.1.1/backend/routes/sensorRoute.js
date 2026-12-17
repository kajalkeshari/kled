// routes/sensors.js
const express = require('express');
const router = express.Router();
const sensorsController = require('../controllers/sensorController');
const sensorModel = require('../models/sensorModel');

// const checkIp = require('../middleware/checkIpMiddleware');

// Route to create a new sensor
router.post('/sensors', sensorsController.createSensor);

// Route to get all sensors
router.get('/sensors', sensorsController.getAllSensors);

router.get('/sensors/user/:userId', sensorsController.getSensorsByUser);

router.get('/user-sensor-report', (req, res) => {
    const { userId, startDatetime, endDatetime } = req.query;
  
    if (!userId || !startDatetime || !endDatetime) {
      return res.status(400).json({ error: 'userId, startDatetime, and endDatetime are required' });
    }
  sensorModel.generateSensorReport(userId, startDatetime, endDatetime, (err, report) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.json(report);
    });
  });
  

// Route to get sensors by user ID
// router.get('/sensors/user/:userId', sensorsController.getSensorsByUserId);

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
