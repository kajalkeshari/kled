const subscriptionsModel = require('../models/subscriptionsModel');
const  nodemailer = require ('nodemailer');
const Alert = require('../models/alertModel');
const path = require('path');
const fs = require('fs'); 
const db = require('../database/db');
const { getPlanById } = require('../models/plansModel');
const crypto = require("crypto");
const licensePath = path.join(process.cwd(), "license.key");



// Create a new subscription
const createSubscription = (req, res) => {
  const {
      user_id,
      plan_id,
      plan_name,
      features,
      subscription_start,
      subscription_end,
      status,
      request_date,
      admin_comments,
      approved_date,
      price,
  } = req.body;

  console.log('Received Data:', req.body);

  if (!user_id || !plan_id || !plan_name) {
      return res.status(400).json({ error: 'Missing required fields' });
  }

  const subscriptionData = {
      user_id,
      plan_id,
      plan_name,
      price,
      features,
      subscription_start,
      subscription_end,
      status: status || 'pending',
      request_date: request_date || new Date().toISOString(),
      admin_comments: admin_comments || null,
      approved_date: approved_date || null
  };

  console.log('subscripbitondata', subscriptionData)

  subscriptionsModel.createSubscription(subscriptionData, (err, result) => {
      if (err) {
          console.error('Error creating subscription:', err);
          return res.status(500).json({ error: 'Failed to create subscription.', details: err.message });
      }

     
      res.status(201).json({ message: 'Subscription created successfully!', subscriptionId: result.insertId });
  });
};







// // Create a new subscription
// const createSubscription = (req, res) => {
//   const { user_id, plan_id, subscription_start, subscription_end, status } = req.body;

//   // Call the createSubscription function from the model
//   subscriptionsModel.createSubscription(
//     { user_id, plan_id, subscription_start, subscription_end, status },
//     (err, subscriptionId) => {
//       if (err) {
//         console.error("Error in creating subscription:", err); // Log the error from model
//         return res.status(500).json({ message: 'Error creating subscription', err , subscriptionId});
//       }

//       // Define the email transporter (Gmail in this case)
//       const transporter = nodemailer.createTransport({
//         service: 'gmail',
//         secure: true,
//         port: 465,
//         auth: {
//           user: 'kesharikajal1094@gmail.com', // Your email
//           pass: 'ygdr rlad tgiv uuhq', // Your email password (or use OAuth2 for better security)
//         },
//       });

//       // Function to send an email notification to the admin
//       const sendAdminNotification = (user_id, plan_id, subscription_start, subscription_end, email, status) => {
//         const mailOptions = {
//           from: 'kesharikajal1094@gmail.com', // Sender's email
//           to: email, // Admin's email (dynamically passed)
//           subject: 'New Subscription Created',
//           text: `
// A new user has subscribed to a plan.
// User ID: ${user_id}
// Plan ID: ${plan_id}
// Subscription Start Date: ${subscription_start}
// Subscription End Date: ${subscription_end}
// Status: ${status}
//           `,
//         };

//         // Send the email
//         transporter.sendMail(mailOptions, (err, info) => {
//           if (err) {
//             console.error('Error sending email:', err);
//           } else {
//             console.log('Email sent:', info.response);
//             // Store notification in database
//             const notificationData = {
//               type: 'Subscription',
//               message: `New subscription created by user ${user_id} for plan ${plan_id}. Start: ${subscription_start}, End: ${subscription_end}, Status: ${status}`,
//               adminEmail: email,
//               timestamp: new Date(), // current timestamp
//             };
//             Alert.createAlert(notificationData, (err, notificationId) => {
//               if (err) {
//                 console.error("Error storing notification:", err);
//               } else {
//                 console.log("Notification stored with ID:", notificationId);
//               }
//             });
//           }
//         });
//       };

//       // Send the email notification to the admin
//       const adminEmail = 'kledadmin@gmail.com'; // Replace with actual admin email
//       sendAdminNotification(user_id, plan_id, subscription_start, subscription_end, adminEmail, status);

//       // Return success response to the frontend
//       res.status(200).json({ message: 'Subscription created and admin notified' , });
//     }
//   );
// };




// Get all subscriptions
const getAllSubscriptions = (req, res) => {
  subscriptionsModel.getAllSubscriptions((err, subscriptions) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch subscriptions', details: err.message });
    }
    res.status(200).json(subscriptions);
  });
};
// Get all subscriptions
const SubscriptionsApprove = (req, res) => {
  const { subscriptionId } = req.params; // Get subscription ID from URL parameters
  console.log(subscriptionId);

  if (!subscriptionId) {
    return res.status(400).json({ message: 'Subscription ID is required' });
  }


  subscriptionsModel.approveSubscription(subscriptionId, (err, changes) => {
    if (err) {
      return res.status(500).json({ message: 'Error approving subscription', error: err });
    }

    // if (changes === 0) {
    //   return res.status(404).json({ message: 'Subscription not found or already approved' });
    // }

    return res.status(200).json({ message: 'Subscription approved successfully' });
  });
}




// Get only approved subscriptions
const getApprovedSubscriptions = (req, res) => {
  const { subscription_id } = req.body;
  const system_id = crypto.randomUUID(); // Generate random system ID

  const { encrypted, iv } = encrypt(system_id);

  // Save to file
  fs.writeFileSync(
    licensePath,
    JSON.stringify({ encrypted, iv: IV.toString("hex") })
  );

  console.log("License file written at:", licensePath);


  subscriptionsModel.getApproved((err, subscriptions) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch approved subscriptions', details: err.message });
    }
    res.status(200).json(subscriptions);
  });
};



// Get subscriptions by user ID
const getSubscriptionsByUserId = (req, res) => {
  const { userId } = req.params;
  console.log(userId);

  subscriptionsModel.getByUserId(userId, (err, subscriptions) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch subscriptions', details: err.message });
    }
    res.status(200).json(subscriptions);
  });
};

const getPlanByIdController = (req, res) => {
  const { id } = req.params;

  getPlanById(id, (err, plan) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch plan', details: err.message });
    }
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    res.status(200).json(plan);
  });
};



const ENCRYPTION_KEY = Buffer.from("12345678901234567890123456789012"); // 32-byte key
const IV = Buffer.from("1234567890123456"); // 16-byte IV

function encrypt(text) {
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, IV);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return encrypted;
}

const updateSubscription = (req, res) => {
  const { subscriptionId } = req.params;
  const subscriptionData = req.body;

  // 🔒 If status is being approved, generate system_id
  if (subscriptionData.status === "approved") {
    const system_id = crypto.randomUUID();
    subscriptionData.system_id = system_id;

    // 🔐 Encrypt system_id and save license file
    const encrypted = encrypt(system_id);
    fs.writeFileSync(
      licensePath,
      JSON.stringify({ encrypted, iv: IV.toString("hex") })
    );
    
    console.log("License written to:", licensePath);
  }
  console.log('Received Data:', subscriptionData);

  subscriptionsModel.updateSubscription(subscriptionId, subscriptionData, (err, changes) => {
    if (err) {
      console.error("Database Update Error:", err);
      return res.status(500).json({ error: "Failed to update subscription", details: err.message });
    }

    if (!changes) {
      console.warn("Subscription not found:", subscriptionId);
      return res.status(404).json({ error: "Subscription not found" });
    }

    console.log("Subscription updated successfully:", subscriptionId);
    res.status(200).json({ message: "Subscription updated successfully" ,system_id: subscriptionData.system_id});
  });
};






// const updateSubscription = (req, res) => {
//   const { id } = req.params;
//   const subscriptionData = req.body;

//   checkSubscriptionExists(id, (err, exists) => {
//     if (err) {
//       console.error("Database Error:", err);
//       return res.status(500).json({ error: "Database error", details: err.message });
//     }

//     if (!exists) {
//       console.warn("Subscription not found:", id);
//       return res.status(404).json({ error: "Subscription not found" });
//     }

//     // Proceed with update
//     subscriptionsModel.updateSubscription(id, subscriptionData, (err, changes) => {
//       if (err) {
//         console.error("Database Update Error:", err);
//         return res.status(500).json({ error: "Failed to update subscription", details: err.message });
//       }

//       console.log("Subscription updated successfully:", id);
//       res.status(200).json({ message: "Subscription updated successfully" });
//     });
//   });
// };



const cancelSubscription = (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ error: "Subscription ID is required." });
  }



    // Cancel the subscription
    subscriptionsModel.cancelSubscription(id, (err, changes) => {
      if (err) {
        console.error("Cancel Subscription Error:", err);
        return res.status(500).json({ error: "Failed to cancel subscription", details: err.message });
      }

      

      res.status(200).json({ message: "Subscription cancelled successfully.", id });
    });
  }
// );
// };


// Delete a subscription
const deleteSubscription = (req, res) => {
  const { subscriptionId } = req.params;
  console.log('id', subscriptionId)

  subscriptionsModel.deleteSubscription(subscriptionId, (err, changes) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete subscription', details: err.message });
    }
    if (!changes) {
      return res.status(404).json({ error: 'Subscription not found' });
    }
    res.status(200).json({ message: 'Subscription deleted successfully' });
  });
};


function decrypt(encryptedText, ivHex) {
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENCRYPTION_KEY,
    Buffer.from(ivHex, "hex")
  );
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

const runExecutable = (req, res) => {
  const userId = req.params.user_id;

  const today = new Date().toISOString().split("T")[0];

  // Update expired subscriptions before proceeding
  db.run(
    `UPDATE subscriptions 
     SET status = 'expired' 
     WHERE subscription_end < ? AND LOWER(status) = 'approved'`,
    [today],
    function (err) {
      if (err) console.error("Error updating expired subscriptions:", err.message);
    }
  );
  

  if (!fs.existsSync(licensePath)) {
    return res.status(401).json({ valid: false, message: "License file not found" });
  }
  

  const { encrypted, iv } = JSON.parse(fs.readFileSync(licensePath, "utf8"));
  const system_id_from_file = decrypt(encrypted, iv);

  db.get(
    `SELECT * FROM subscriptions WHERE user_id = ? AND LOWER(status) = 'approved' 
     AND system_id = ? ORDER BY subscription_end DESC LIMIT 1`,
    [userId, system_id_from_file],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });

      console.log("Fetched Subscription Row:", row);

      if (!row) {
        return res.status(403).json({
          valid: false,
          message: "No approved subscription found. Redirect to login/plan.",
        });
      }

      const subscriptionEnd = row.subscription_end;
      const dbSystemId = row.system_id;

      // Date comparison
      if (subscriptionEnd < today) {
        return res.status(403).json({
          valid: false,
          message: `Subscription expired on ${subscriptionEnd}. Please renew your plan.`,
          subscription_end: subscriptionEnd,
        });
      }

      if (dbSystemId !== system_id_from_file) {
        return res.status(403).json({
          valid: false,
          message: "System mismatch. Please use on the approved system.",
        });
      }

      // All checks passed
      const exePath = path.join(__dirname, "../runfile.txt");
      if (fs.existsSync(exePath)) {
        const content = fs.readFileSync(exePath, "utf8");
        return res.json({
          valid: true,
          message: "Executable ran successfully!",
          output: content,
          subscription_status: "active",
          subscription_end: subscriptionEnd,
          status: row.status,
        });
      } else {
        return res.status(404).json({
          valid: true,
          message: "Executable file not found",
          subscription_status: "active",
          subscription_end: subscriptionEnd,
        });
      }
    }
  );
};





module.exports = {
  createSubscription,
  runExecutable,
  getAllSubscriptions,
  getApprovedSubscriptions,
  SubscriptionsApprove,
  cancelSubscription,
  getSubscriptionsByUserId,
  getPlanByIdController,
  updateSubscription,
  deleteSubscription,
};
