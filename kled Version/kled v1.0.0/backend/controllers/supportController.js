// supportController.js
const { createSupportRequest, getSupportRequests, addResponse,getResponsesForRequest ,deleteSupportRequestFromDB } = require('../models/SupportModel');

// Handle creating a support request
const handleCreateSupportRequest = (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  createSupportRequest(name, email, subject, message, (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to create support request' });
    }
    res.status(201).json({ message: 'Support request created', data: result });
  });
};

// Handle getting all support requests
const handleGetSupportRequests = (req, res) => {
  getSupportRequests((err, requests) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to retrieve support requests' });
    }
    res.status(200).json({ data: requests });
  });
};


// Controller for adding a response to a support request
const respondToSupportRequest = (req, res) => {
  const supportRequestId = req.params.id; // Support request ID from URL parameter
  const { response } = req.body; // Response from the admin in the request body

  if (!response || response.trim() === '') {
    return res.status(400).json({ message: 'Response is required' });
  }

  addResponse(supportRequestId, response, (err, result) => {
    if (err) {
      console.error('Error adding response:', err);
      return res.status(500).json({ message: 'Error adding response' });
    }
    res.status(200).json({ message: 'Response added successfully', data: result });
  });
};

// Controller for fetching all responses for a support request
const getResponses = (req, res) => {
  const supportRequestId = req.params.id; // Support request ID from URL parameter

  getResponsesForRequest(supportRequestId, (err, responses) => {
    if (err) {
      console.error('Error fetching responses:', err);
      return res.status(500).json({ message: 'Error fetching responses' });
    }
    res.status(200).json({ data: responses });
  });
};


// Express route handler for deleting a support request
const deleteSupportRequest = (req, res) => {
  const { id } = req.params; // Extract ID from request parameters

  if (!id) {
    return res.status(400).json({ error: "Support request ID is required" });
  }

  deleteSupportRequestFromDB(id, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(result);
  });
};
module.exports = { handleCreateSupportRequest,deleteSupportRequest, handleGetSupportRequests, respondToSupportRequest, getResponses };
