const db = require('../database/db');

// Create a new support request
const createSupportRequest = (name, email, subject, message, callback) => {
  const sql = 'INSERT INTO support_requests (name, email, subject, message) VALUES (?, ?, ?, ?)';
  db.run(sql, [name, email, subject, message], function (err) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, { id: this.lastID, name, email, subject, message });
    }
  });
};

// Get all support requests
const getSupportRequests = (callback) => {
  const sql = 'SELECT * FROM support_requests';
  db.all(sql, [], (err, rows) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, rows);
    }
  });
};

// Add a response to a support request
const addResponse = (supportRequestId, response, callback) => {
  const sql = 'INSERT INTO responses (support_request_id, response) VALUES (?, ?)';
  db.run(sql, [supportRequestId, response], function (err) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, { id: this.lastID, supportRequestId, response });
    }
  });
};

// Get responses for a specific support request
const getResponsesForRequest = (supportRequestId, callback) => {
  const sql = 'SELECT * FROM responses WHERE support_request_id = ?';
  db.all(sql, [supportRequestId], (err, rows) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, rows);
    }
  });
};

// Function to delete a support request from the database
const deleteSupportRequestFromDB = (supportRequestId, callback) => {
  const sql = 'DELETE FROM support_requests WHERE id = ?';
  db.run(sql, [supportRequestId], function (err) {
    if (err) {
      callback(err, null);
    } else if (this.changes === 0) {
      callback(new Error("Support request not found"), null);
    } else {
      callback(null, { message: "Support request deleted successfully", id: supportRequestId });
    }
  });
};

module.exports = { createSupportRequest, getSupportRequests, addResponse, getResponsesForRequest,deleteSupportRequestFromDB };
