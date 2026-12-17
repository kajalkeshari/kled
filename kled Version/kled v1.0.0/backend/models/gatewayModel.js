// models/gatewayModel.js
const db = require('../database/db');

const createGateway = (gatewayData, callback) => {
    const { gateway_id, gateway_name, status } = gatewayData;
    console.log('Received Data:', gatewayData);

    // Corrected INSERT query without extra comma
    const insertQuery = `
        INSERT INTO gateways (gateway_id, gateway_name, status)
        VALUES (?, ?, ?)
    `;

    db.run(insertQuery, [gateway_id, gateway_name, status], function (err) {
        if (err) {
            console.error('Error while creating gateway:', err.message);
            return callback(new Error('Failed to create gateway.'), null);
        }
        console.log('Gateway Created with ID:', this.lastID);
        callback(null, this.lastID);
    });
};


// ✅ Get All Gateways
const getAllGateways = (callback) => {
    const query = `SELECT * FROM gateways`;
    db.all(query, [], (err, rows) => {
        if (err) {
            return callback(new Error('Failed to retrieve gateways.'), null);
        }
        callback(null, rows);
    });
};

// ✅ Get Gateway by ID
const getGatewayById = (id, callback) => {
    const query = `SELECT * FROM gateways WHERE id = ?`;
    db.get(query, [id], (err, row) => {
        if (err) {
            return callback(new Error('Failed to retrieve gateway.'), null);
        }
        callback(null, row);
    });
};

// ✅ Update Gateway
const updateGateway = (id, gatewayData, callback) => {
    const { gateway_id, gateway_name,  status } = gatewayData;

    const updateQuery = `
        UPDATE gateways
        SET gateway_id = ?, gateway_name = ?,  status = ?
        WHERE id = ?
    `;

    db.run(updateQuery, [gateway_id, gateway_name,  status, id], function (err) {
        if (err) {
            return callback(new Error('Failed to update gateway.'), null);
        }
        callback(null, this.changes);
    });
};

// ✅ Delete Gateway
const deleteGateway = (id, callback) => {
    const deleteQuery = `DELETE FROM gateways WHERE id = ?`;

    db.run(deleteQuery, [id], function (err) {
        if (err) {
            return callback(new Error('Failed to delete gateway.'), null);
        }
        callback(null, this.changes);
    });
};

module.exports = {
    createGateway,
    getAllGateways,
    getGatewayById,
    updateGateway,
    deleteGateway
};
