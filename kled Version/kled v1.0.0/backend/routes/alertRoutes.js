// routes/alertRoutes.js
const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');


// CRUD routes for alerts
router.post('/alerts', alertController.createAlert);
router.get('/alerts', alertController.getAllAlerts);
router.get('/alerts/:id', alertController.getAlertById);
router.put('/alerts/:id', alertController.updateAlert);
router.delete('/alerts/:id', alertController.deleteAlert);
router.get('/user/:userId', alertController.getAlertsByUser);
router.get('/user/:userId/ids', alertController.getAlertIdsByUser);

module.exports = router;
