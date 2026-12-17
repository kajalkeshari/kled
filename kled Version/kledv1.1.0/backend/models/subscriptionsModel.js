const db = require('../database/db');
const cron = require("node-cron");

const today = new Date().toISOString().split("T")[0];

cron.schedule("0 0 * * *", () => {
  db.run(
    `UPDATE subscriptions 
     SET status = 'expired' 
     WHERE subscription_end < ? AND LOWER(status) = 'approved'`,
    [today],
    function (err) {
      if (err) return console.error("Cron Error:", err.message);
      console.log("Expired subscriptions updated automatically.");
    }
  );
});




const createSubscription = (subscriptionData) => {
  return new Promise((resolve, reject) => {
    const { user_id, plan_id, subscription_start, plan_name,  subscription_end, status, request_date, admin_comments, approved_date } = subscriptionData;

    const validStatuses = ['pending', 'approved', 'rejected', 'cancelled', 'expired'];
    if (!validStatuses.includes(status)) {
      return reject(new Error(`Invalid status: ${status}. Allowed values are 'pending', 'approved', or 'rejected'.`));
    }

    const query = `INSERT INTO subscriptions (user_id, plan_id, plan_name,  request_date, status, approved_date, subscription_start, subscription_end, admin_comments)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(
      query,
      [user_id, plan_id, plan_name,   request_date, status, approved_date, subscription_start, subscription_end, admin_comments],
      function (err) {
        if (err) {
          return reject(err); // Reject the promise if an error occurs
        }
        resolve({ id: this.lastID }); // Resolve the promise with the last inserted ID
      }
    );
  });
};


// ✅ Get all approved subscriptions
const getApproved = (callback) => {
  const query = 'SELECT * FROM subscriptions WHERE status = "approved"';
  db.all(query, [], callback);
};


// ✅ Get all pending subscriptions for admin
const getAll = (callback) => {
  const query = `
    SELECT 
      s.id AS subscription_id,
      u.id AS user_id,
      u.name AS user_name,
      u.email,
      u.number,
      u.created_at AS user_created_at,
      p.id AS plan_id,
      p.plan_name,
      p.price,
      p.duration,
      p.features,
      p.sensor_limit,
      s.subscription_start,
      s.subscription_end,
      s.status
    FROM subscriptions s
    INNER JOIN users u ON s.user_id = u.id
    INNER JOIN plans p ON s.plan_id = p.id
    WHERE s.status = 'pending'
  `;
  db.all(query, [], callback);
};


const getPendingAndApproved = (callback) => {
  const query = `
    SELECT 
      s.id AS subscription_id,
      u.id AS user_id,
      u.name AS user_name,
      u.email,
      u.number,
      u.created_at AS user_created_at,
      p.id AS plan_id,
      p.plan_name,
      p.price,
      p.duration,
      p.features,
      p.sensor_limit,
      s.subscription_start,
      s.subscription_end,
      s.status
    FROM subscriptions s
    INNER JOIN users u ON s.user_id = u.id
    INNER JOIN plans p ON s.plan_id = p.id
    WHERE s.status IN ('pending', 'approved')
  `;
  db.all(query, [], callback);
};


// ✅ Get subscriptions by user ID
const getByUserId = (user_id, callback) => {
  const query = `
    SELECT 
      s.id,
      u.name AS user_name,
      u.email,
      p.plan_name,
      s.subscription_start,
      s.subscription_end,
      s.status
    FROM subscriptions s
    INNER JOIN users u ON s.user_id = u.id
    INNER JOIN plans p ON s.plan_id = p.id
    WHERE s.user_id = ?
  `;
  db.all(query, [user_id], callback);
};


// ✅ Get plan by ID
const getPlanById = (planId, callback) => {
  db.get("SELECT * FROM plans WHERE id = ?", [planId], callback);
};


const getAllSubscriptions = (callback) => {
  const query = `
    SELECT s.*, p.plan_name, p.price, p.duration, p.features, p.sensor_limit, u.name AS user_name
    FROM subscriptions s
    JOIN plans p ON s.plan_id = p.id
    LEFT JOIN users u ON s.user_id = u.id
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("Database error:", err.message);
      callback(err, null);
    } else {
      callback(null, rows);
    }
  });
};



// ✅ Approve a subscription
const approveSubscription = (subscriptionId,system_id, callback) => {
  const query = `UPDATE subscriptions SET status = 'approved', system_id = ? WHERE id = ?`;
  db.run(query, [subscriptionId, system_id], function (err) {
    callback(err, this?.changes);
  });
};


const updateSubscription = (subscriptionId, subscriptionData, callback) => {
  const {
    plan_id,
    user_id,
    subscription_start,
    subscription_end,
    status,
    request_date,
    admin_comments,
    approved_date
  } = subscriptionData;

  const query = `
    UPDATE subscriptions
    SET plan_id = ?, user_id = ?, subscription_start = ?, subscription_end = ?, 
        status = ?, request_date = ?, admin_comments = ?, approved_date = ?, system_id = ?
    WHERE id = ?
  `;

  db.run(
    query,
    [
      plan_id,
      user_id,
      subscription_start,
      subscription_end,
      status,
      request_date || new Date().toISOString(),
      admin_comments || null,
      approved_date || new Date().toISOString(),
      subscriptionData.system_id || null,
      subscriptionId
    ],
    function (err) {
      if (err) {
        console.error("Database Error:", err);
        return callback(err, null);
      }

      console.log("Database Changes:", this.changes);
      callback(null, this.changes); // Returns number of updated rows
    }
  );
};


const cancelSubscription = (subscriptionId, callback) => {
  const query = `UPDATE subscriptions SET status = ? , cancellation_date = ? WHERE id = ?`;
  db.run(query, ["cancelled", new Date().toISOString(), subscriptionId], function (err) {
    if (err) {
      return callback(err, null);
    }
    callback(null, this.changes); // Number of rows changed
  });

};

const checkSubscriptionExists = (subscriptionId, callback) => {
  db.get("SELECT id FROM subscriptions WHERE id = ?", [subscriptionId], (err, row) => {
    if (err) return callback(err, null);
    callback(null, !!row); // Returns `true` if exists, `false` otherwise
  });
};
 
// Fetch Subscription by ID
const findById = (subscriptionId, callback) => {
  const query = `SELECT * FROM subscriptions WHERE id = ?`;
  db.get(query, [subscriptionId], callback);
};

// ✅ Delete subscription
const deleteSubscription = (subscriptionId, callback) => {
  db.run("DELETE FROM subscriptions WHERE id = ?", [subscriptionId], function (err) {
    callback(err, this?.changes);
  });
};


module.exports = {
  createSubscription,
  getPendingAndApproved,
  getByUserId,
  checkSubscriptionExists,
  approveSubscription,
  cancelSubscription,
  getAll,
  findById,
  getPlanById,
  getApproved,
  getAllSubscriptions,
  updateSubscription,
  deleteSubscription,
};
