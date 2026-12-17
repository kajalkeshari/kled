// routes/gatewayRoutes.js
const  express = require( 'express');
const {
 createGateway,
 getAllGateways,
 updateGateway,
 deleteGateway
} = require ('../controllers/gatewayController.js');

const router = express.Router();

router.get('/gateways', getAllGateways);
router.post('/gateways', createGateway);
router.put('/gateways/:id', updateGateway);
router.delete('/gateways/:id', deleteGateway);

module.exports = router;
