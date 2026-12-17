const express = require('express');

const subscriptionsController = require('../controllers/subscriptionsController');
// const checkIp = require('../middleware/checkIpMiddleware');

const router = express.Router();

// Create a new subscription
router.post('/subscribe', subscriptionsController.createSubscription);

// Get all subscriptions
router.get('/subscriptions', subscriptionsController.getAllSubscriptions);

// Get subscriptions by user ID
router.get('/subscriptions/user/:userId', subscriptionsController.getSubscriptionsByUserId);

// router.get('/subscriptions/plans/:id', subscriptionsController.getPlanByIdController);

// Update a subscription
router.put('/subscriptions/:subscriptionId', subscriptionsController.updateSubscription);

router.put('/subscriptions/:subscriptionId/approve', subscriptionsController.SubscriptionsApprove);
router.put('/subscriptions/cancel/:id', subscriptionsController.cancelSubscription);

// Delete a subscription
router.delete('/subscriptions/:subscriptionId', subscriptionsController.deleteSubscription);

router.get('/subscriptions/approved', subscriptionsController.getApprovedSubscriptions);

router.get("/run-exe/:user_id", subscriptionsController.runExecutable);



// Backend code example using Express.js

// // Get all subscriptions that are pending approval
// router.get('/api/v1/subscriptions/pending', async (req, res) => {
//     try {
//       const subscriptions = await Subscription.find({ status: "pending" });
//       res.json(subscriptions);
//     } catch (error) {
//       res.status(500).json({ message: "Error fetching subscriptions." });
//     }
//   });
  
//   // Update subscription status (approve or reject)
//   router.patch('/api/v1/subscriptions/:id', async (req, res) => {
//     const { status } = req.body;
//     const { id } = req.params;
    
//     try {
//       const subscription = await Subscription.findById(id);
//       if (!subscription) {
//         return res.status(404).json({ message: "Subscription not found." });
//       }
      
//       subscription.status = status; // Set status to "approved" or "rejected"
//       await subscription.save();
      
//       res.json(subscription);
//     } catch (error) {
//       res.status(500).json({ message: "Error updating subscription status." });
//     }
//   });
  


module.exports = router;
