// supportRoutes.js
const express = require('express');
const router = express.Router();
const { handleCreateSupportRequest, handleGetSupportRequests,respondToSupportRequest,getResponses, deleteSupportRequest } = require('../controllers/supportController');

// Create a support request
router.post('/support', handleCreateSupportRequest);

// Get all support requests (for admin or support team)
router.get('/support', handleGetSupportRequests);

// Route to get responses for a specific support request
router.get('/support/:id/responses', getResponses);

// Route to add a response to a specific support request
router.post('/support/:id/response', respondToSupportRequest);

router.delete('/support/:id', deleteSupportRequest);

module.exports = router;
