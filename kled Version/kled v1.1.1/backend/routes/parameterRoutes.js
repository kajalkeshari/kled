const express = require('express');
const router = express.Router();
const ParameterController = require('../controllers/parameterController');

router.get('/parameters', ParameterController.getAll);
router.get('/parameters/:id', ParameterController.getById);
router.post('/parameters', ParameterController.create);
router.put('/parameters/:id', ParameterController.update);
router.delete('/parameters/:id', ParameterController.delete);

module.exports = router;
