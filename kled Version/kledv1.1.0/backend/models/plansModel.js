const db = require('../database/db');

const createPlan = (planData, callback) => {
  const { plan_name, price, description, features, duration , sensor_limit} = planData;

  const featuresStr = JSON.stringify(features);

  const query = `
    INSERT INTO plans (plan_name, price, description, features, duration,sensor_limit)
   VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(query, [plan_name, price, description, featuresStr, duration, sensor_limit], function (err) {
    callback(err, this?.lastID);
  });
};

const getAllPlans = (callback) => {
  const query = `SELECT * FROM plans`;
  db.all(query, [], (err, rows) => {
    callback(err, rows);
  });
};

const getPlanById = (planId, callback) => {
  const query = `SELECT * FROM plans WHERE id = ?`;
  db.get(query, [planId], (err, row) => {
    callback(err, row);
  });
};

const updatePlan = (planId, planData, callback) => {
  const { plan_name, price, description, features, duration, sensor_limit } = planData;

  const featuresStr = JSON.stringify(features);

  const query = `
    UPDATE plans 
    SET plan_name = ?, price = ?, description = ?, features = ?, duration = ? ,sensor_limit= ?
    WHERE id = ?
  `;
  db.run(query, [plan_name, price, description, featuresStr, duration, sensor_limit, planId], function (err) {
    callback(err, this?.changes);
  });
};

const deletePlan = (planId, callback) => {
  const query = `DELETE FROM plans WHERE id = ?`;
  db.run(query, [planId], function (err) {
    callback(err, this?.changes);
  });
};

module.exports = {
  createPlan,
  getAllPlans,
  getPlanById, // Exporting the new function
  updatePlan,
  deletePlan,
};
