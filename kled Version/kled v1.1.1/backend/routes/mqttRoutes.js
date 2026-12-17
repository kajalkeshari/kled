const express = require('express');
const router = express.Router();
const mqttController = require('../controllers/mqttController');

router.post('/mqtt-config', mqttController.createConfig);
router.get('/mqtt-config', mqttController.getConfig);
router.get('/all', mqttController.getConfigAll);
router.put('/mqtt-config/:id', mqttController.updateConfig);
router.put('/set-active-config/:id', mqttController.setActiveConfig);
router.delete('/mqtt-config/:id', mqttController.deleteConfig);

router.post('/config', mqttController.saveConfig);
router.get('/config', mqttController.getConfig);
router.post('/publish', mqttController.publishMessage);
router.get('/mqtt-configs', mqttController.getAllBrokerConfigs);

module.exports = router;
