const express = require('express');
const router = express.Router();
const plansController = require('../controllers/plansController');

router.post('/plans', plansController.createPlan);
router.get('/plans', plansController.getAllPlans);
router.get('/plans/:id', plansController.getPlanById);
router.put('/plans/:id', plansController.updatePlan);
router.delete('/plans/:id', plansController.deletePlan);

module.exports = router;
