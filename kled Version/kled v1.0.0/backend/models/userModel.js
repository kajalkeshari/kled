// models/userModel.js
const db = require('../database/db');

const createUser = (userData, callback) => {
  const { name, email, number, password,  role, permissions } = userData;
  const query = `
    INSERT INTO users (name, email, number, password,  role, permissions)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  // Using db.run to insert the user into the database
  db.run(query, [name, email, number, password,  role || 'user', permissions], [], (err) =>{
    if (err) {
      // If an error occurs during query execution, pass the error to the callback
      return callback(err, null);
    }

    // If successful, return the last inserted ID using the correct context
    callback(null, this.lastID); // 'this' refers to the context of db.run
    
    

  });
};


const getUserByEmail = (email, callback) => {
  const query = 'SELECT * FROM users WHERE email = ?';
  db.get(query, [email], (err, row) => {
    callback(err, row); // Return the user record if found
  });
};

const getUserById = (userId, callback) => {
  const query = 'SELECT * FROM users WHERE id = ?';
  db.get(query, [userId], (err, row) => {
    callback(err, row); // Return the user record by ID
  });
};

const updateUser = (userId, userData, callback) => {
  const { name, email, number, role } = userData;

  console.log("User ID:", userId);
  console.log("User Data:", userData);

  // SQL Query
  const query = `
    UPDATE users SET name = ?, email = ?, number = ?, role = ? WHERE id = ?
  `;

  // Execute the query
  db.run(query, [name, email, number, role, userId], function (err) {
    if (err) {
      console.error("Database Update Error:", err);
      return callback(err, null);
    }
    
    console.log("Rows Updated:", this.changes); // Check how many rows were updated
    callback(null, this.changes); // Return number of rows affected
  });
};


const countUsers = (callback) => {
  const query = 'SELECT COUNT(*) AS total FROM users'; // Query to count total users
  db.get(query, [], (err, row) => {
    if (err) {
      return callback(err, null); // Return error if query fails
    }
    callback(null, row.total); // Return the total count
  });
};


const getAllUsers = (callback) => {
  const query = 'SELECT * FROM users'; // Fetch specific fields
  db.all(query, [], (err, rows) => {
    callback(err, rows); // Return all user records
  });
};

const deleteUser = (userId, callback) => {
  const sql = `DELETE FROM users WHERE id = ?`;
  db.run(sql, [userId], function (err) {
    if (err) {
      return callback(err); // Return error to the caller
    }
    callback(null, this.changes); // `this.changes` indicates rows affected
  });
};


module.exports = {
  createUser,
  getUserByEmail,
  deleteUser,
  countUsers,
  getUserById,
  updateUser,
  getAllUsers
};
