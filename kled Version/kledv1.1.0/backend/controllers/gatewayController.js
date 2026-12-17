const gatewayModel = require('../models/gatewayModel');

// ➕ Create Gateway
exports.createGateway = (req, res) => {
    const gatewayData = req.body;
    gatewayModel.createGateway(gatewayData, (err, gatewayId) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }
        res.status(201).json({ message: 'Gateway created successfully.', gatewayId });
    });
};

// 📄 Get All Gateways
exports.getAllGateways = (req, res) => {
    gatewayModel.getAllGateways((err, gateways) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }
        res.status(200).json(gateways);
    });
};

// 🖊️ Update Gateway
exports.updateGateway = (req, res) => {
    const { id } = req.params;
    const gatewayData = req.body;

    gatewayModel.updateGateway(id, gatewayData, (err, changes) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }
        if (changes) {
            res.json({ message: 'Gateway updated successfully.' });
        } else {
            res.status(404).json({ message: 'Gateway not found.' });
        }
    });
};

// ❌ Delete Gateway
exports.deleteGateway = (req, res) => {
    const { id } = req.params;

    gatewayModel.deleteGateway(id, (err, changes) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }
        if (changes) {
            res.json({ message: 'Gateway deleted successfully.' });
        } else {
            res.status(404).json({ message: 'Gateway not found.' });
        }
    });
};
