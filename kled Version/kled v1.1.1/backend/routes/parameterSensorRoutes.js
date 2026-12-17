const express = require('express');
const router = express.Router();
const controller = require('../controllers/parameterSensorController');

router.get('/parameter-sensor', controller.getAll);
router.post('/parameter-sensor', controller.link);
router.delete('/parameter-sensor/:id', controller.deleteLink);

module.exports = router;
