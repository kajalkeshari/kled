const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const SECRET_KEY = process.env.JWT_SECRET || "your_secret_key";
// Secret key for JWT
const JWT_SECRET = process.env.JWT_SECRET // Replace with a strong secret key

// Helper to generate JWT token
// const generateToken = (user) => {
//   return jwt.sign(
//     { id: user.id, email: user.email, role: user.role },
//     JWT_SECRET,
//     { expiresIn: '1h' } // Token expires in 1 hour
//   );
// };






// Utility function to validate password
const validatePassword = (password) => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
  return passwordRegex.test(password);
};

// Utility function to validate other fields (optional)
const validateUserInput = ({ name, email, number, password }) => {
  if (!name || name.trim().length === 0) return "Name is required.";
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email address.";
  if (!number || !/^\d{10}$/.test(number)) return "Invalid phone number. Must be 10 digits.";
  if (!validatePassword(password)) {
    return "Password must be at least 8 characters long, include one uppercase letter, one lowercase letter, one number, and one special character.";
  }
  return null; // No validation errors
};





const createUser = async (req, res) => {
  try {
      const { name, email, number, password, role, permissions } = req.body;

      if (!password || password.trim() === '') {
          return res.status(400).json({ error: "Password is required" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const roleValue = ["admin", "user", "superadmin"].includes(role) ? role : "user";

      userModel.createUser({ name, email, number, password: hashedPassword, role: roleValue, permissions }, (err, userId) => {
          if (err) {
              return res.status(500).json({ error: "Failed to create user", details: err.message });
          }
          res.status(201).json({ message: "User created successfully", userId });
      });
  } catch (err) {
      res.status(500).json({ error: "An error occurred", details: err.message });
  }
};



// Controller to login and set a cookie with token
const loginUser = (req, res) => {
  const { email, password } = req.body;

  // Validate email and password
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password cannot be empty" });
  }

  // Find the user by email
  userModel.getUserByEmail(email, async (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    try {
      // Compare password using bcrypt
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
// console.log(user.email);
      // Generate JWT token
      const token = jwt.sign(
        { userid: user.email },
        SECRET_KEY,
        { expiresIn: "60h" } // Token expires in 1 hour
      );

      // Set token in a cookie
      res.cookie("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // Use secure cookies in production
        maxAge: 60 * 60 * 1000*60, // 60 hour
      });

      // Respond with success message and user data
      res.status(200).json({ message: "Login successful", token, user });
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
};


// Controller to get user by ID
const getUserById = (req, res) => {
  const token = req.cookies?.auth_token;
  if (!token) {
    return res.status(401).json({ message: "Access Denied. Please try again..." });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token." });
    }

    userid = decoded.userid; // Store user details in req.user
    console.log(userid);
  });
  userModel.getUserByEmail(userid, (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ token, user }); // Return user details along with the token
  });
};

const updateUser = (req, res) => {
  const userId = req.params.id;
  const { name, email, number, role } = req.body;

  if (!name || !email || !number || !role) {
    return res.status(400).json({ error: "All fields (name, email, number, role) are required" });
  }

  userModel.updateUser(userId, { name, email, number, role }, (err, changes) => {
    if (err) {
      console.error("Update Error:", err);
      return res.status(500).json({ error: "Failed to update user" });
    }
    if (changes === 0) {
      return res.status(404).json({ error: "User not found or no changes made" });
    }
    res.json({ message: "User updated successfully" });
  });
};



const countUsers = (req, res) => {
  userModel.countUsers((err, total) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Error counting users',
        error: err.message,
      });
    }
    res.status(200).json({
      success: true,
      message: 'Total users count fetched successfully',
      totalUsers: total,
    });
  });
};

// Controller to get all users
const getAllUsers = (req, res) => {
  userModel.getAllUsers((err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to fetch users' });
    }

    res.json(users);
  });
};

// Controller to log out a user by clearing the token cookie
const logoutUser = (req, res) => {
  // Clearing the 'auth_token' cookie
  res.clearCookie('auth_token', { path: '/' });

  // Sending a response after logout
  res.json({ message: 'Logout successful' });
};




// Middleware to verify the JWT token
const verifyToken = (req, res, next) => {
  const token = req.cookies.auth_token || req.headers.authorization?.split(' ')[1]; // Check cookies or Authorization header

  if (!token) {
    return res.status(401).json({ error: 'No token provided, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, 'your_secret_key'); // Use the same secret key
    req.user = decoded; // Attach decoded user data to request object
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Controller to load the authenticated user's details
const loadUser = (req, res) => {
  const userId = req.user.id; // Extract user ID from decoded token

  userModel.getUserById(userId, (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user); // Return user details
  });
};


const deleteUser = (req, res) => {
  const { id } = req.params; // Get user ID from request parameters

  if (!id) {
    return res.status(400).json({ error: "User ID is required" });
  }

  userModel.deleteUser(id, (err, changes) => {
    if (err) {
      console.error("Error deleting user:", err);
      return res.status(500).json({ error: "Failed to delete user", details: err.message });
    }

    if (changes === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  });
};

module.exports = {
  createUser,
  loginUser,
  getUserById,
  countUsers,
  updateUser,
  getAllUsers,
  logoutUser,
  verifyToken,
  loadUser,
  deleteUser
};
