const express = require('express');
const router = express.Router();
const controller = require('../controllers/sensorDataController');

router.get('/sensor-data', controller.getAll);
router.get('/sensor-data/:id', controller.getById);
router.post('/sensor-data', controller.create);
router.put('/sensor-data/:id', controller.update);
router.delete('/sensor-data/:id', controller.delete);

module.exports = router;
