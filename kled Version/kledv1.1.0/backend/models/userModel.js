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
  db.get("SELECT * FROM users WHERE email = ?", [email], (err, row) => {
    callback(err, row);
  });
  
};

const getUserById = (userId, callback) => {
  const query = 'SELECT * FROM users WHERE id = ?';
  db.get(query, [userId], (err, row) => {
    callback(err, row); 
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





// 🔹 Get user by resetToken
 const getUserByResetToken = (token, callback) => {
  db.get("SELECT * FROM users WHERE resetToken = ?", [token], callback);
};

// 🔹 Update reset token and expiry
 const setResetToken = (email, token, expire, callback) => {
  db.run(
    "UPDATE users SET resetToken = ?, tokenExpire = ? WHERE email = ?",
    [token, expire, email],
    callback
  );
};

// 🔹 Update password and clear token
 const updatePassword  = (userId, hashedPassword, callback) => {
  db.run(
    "UPDATE users SET password = ?, resetToken = NULL, tokenExpire = NULL WHERE id = ?",
    [hashedPassword, userId],
    callback
  );
  console.log("Password update result:", hashedPassword);
};



const countUsers = (callback) => {
  const query = 'SELECT COUNT(*) AS total FROM users'; 
  db.get(query, [], (err, row) => {
    if (err) {
      return callback(err, null); 
    }
    callback(null, row.total); 
  });
};


const getAllUsers = (callback) => {
  const query = 'SELECT * FROM users'; 
  db.all(query, [], (err, rows) => {
    callback(err, rows); 
  });
};

const deleteUser = (userId, callback) => {
  const sql = `DELETE FROM users WHERE id = ?`;
  db.run(sql, [userId], function (err) {
    if (err) {
      return callback(err); 
    }
    callback(null, this.changes); 
  });
};


module.exports = {
  createUser,
  getUserByEmail,
  deleteUser,
  countUsers,
  getUserById,
  updateUser,
  getAllUsers,
  getUserByResetToken,
  setResetToken,
  updatePassword,

 

};
