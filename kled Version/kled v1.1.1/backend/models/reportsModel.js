const db = require("../database/db");

const Report = {
    getAll(callback) {
        db.all(
            `SELECT reports.*, sensors.sensor_type as sensorType
             FROM reports
             JOIN sensors ON reports.sensorId = sensors.id`,
            [],
            callback
        );
    },

    getById(id, callback) {
        db.get(
            `SELECT reports.*, sensors.sensor_type as sensorType
             FROM reports
             JOIN sensors ON reports.sensorId = sensors.id
             WHERE reports.id = ?`,
            [id],
            callback
        );
    },

    create({ reportType, startDate, endDate, startTime, endTime, sensorId, value, status }, callback) {
        db.run(
            `INSERT INTO reports (reportType, startDate, endDate, startTime, endTime, sensorId, value, status, createdTime, updatedTime)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [reportType, startDate, endDate, startTime, endTime, sensorId, value, status],
            function (err) {
                callback(err, { id: this.lastID, reportType, startDate, endDate, startTime, endTime, sensorId, value, status });
            }
        );
    },

    update(id, { reportType, startDate, endDate, startTime, endTime, sensorId, value, status }, callback) {
        db.run(
            `UPDATE reports 
             SET reportType = ?, startDate = ?, endDate = ?, startTime = ?, endTime = ?, sensorId = ?, value = ?, status = ?, updatedTime = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [reportType, startDate, endDate, startTime, endTime, sensorId, value, status, id],
            callback
        );
    },

    delete(id, callback) {
        db.run(`DELETE FROM reports WHERE id = ?`, [id], callback);
    }
};

module.exports = Report;
