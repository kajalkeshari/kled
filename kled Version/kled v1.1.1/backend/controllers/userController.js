const jwt = require('jsonwebtoken');
// const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

require('dotenv').config();

const SECRET_KEY = process.env.JWT_SECRET || "659788767865";

const FRONTEND_URL = process.env.FRONTEND_URL; // Frontend URL for password reset link
// Secret key for JWT

const CryptoJS = require("crypto-js");

const  nodemailer = require ('nodemailer');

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






const createUser = async (req, res) => {
  try {
    const { name, email, number, password, role, permissions } = req.body;

    if (!password || password.trim() === "") {
      return res.status(400).json({ error: "Password is required" });
    }

    // Encrypt password using AES
    const encryptedPassword = CryptoJS.AES.encrypt(password, SECRET_KEY).toString();
    // console.log("Encrypted Password from DB:", password);

    

    const roleValue = ["admin", "user", "superadmin"].includes(role) ? role : "user";

    userModel.createUser(
      { name, email, number, password: encryptedPassword, role: roleValue, permissions },
      (err, userId) => {
        if (err) {
          return res.status(500).json({ error: "Failed to create user", details: err.message });
        }
        res.status(201).json({ message: "User created successfully", userId });
      }
    );
  } catch (err) {
    res.status(500).json({ error: "An error occurred", details: err.message });
  }
};



// Controller to login and set a cookie with token
const loginUser = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password cannot be empty" });
  }

  userModel.getUserByEmail(email, async (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: "User not found. Please register first." });
    }

    // 🛡️ Extra safety: check if stored password exists
    if (!user.password) {
      console.error("User found but password is missing in DB");
      return res.status(500).json({ error: "Password data corrupted. Contact support." });
    }

    try {
      const bytes = CryptoJS.AES.decrypt(user.password, SECRET_KEY);
      const decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);

      // 🔍 Check if decryption worked
      if (!decryptedPassword) {
        console.error("Decryption failed. Possibly wrong key or corrupted password.");
        return res.status(500).json({ error: "Could not verify password. Please try again." });
      }

      if (password !== decryptedPassword) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      const token = jwt.sign(
        { userid: user.email },
        SECRET_KEY,
        { expiresIn: "60h" }
      );

      res.cookie("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 1000 * 60,
      });

      res.status(200).json({ message: "Login successful", token, user });
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
};


// Controller to get user by ID
// const getUserById = (req, res) => {
//   const token = req.cookies?.auth_token;
//   if (!token) {
//     return res.status(401).json({ message: "Access Denied. Please try again..." });
//   }

//   jwt.verify(token, SECRET_KEY, (err, decoded) => {
//     if (err) {
//       return res.status(403).json({ message: "Invalid or expired token." });
//     }

//     userid = decoded.userid; // Store user details in req.user
//     console.log(userid);
//   });
//   userModel.getUserByEmail(userid, (err, user) => {
//     if (err || !user) {
//       return res.status(404).json({ error: "User not found" });
//     }

//     res.json({ token, user }); // Return user details along with the token
//   });
// };



const getUserById = (req, res) => {
  const token = req.cookies?.auth_token;

  if (!token) {
    return res.status(401).json({ message: "Access Denied. Please try again..." });
  }

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token." });
    }

    const userid = decoded.userid;

    userModel.getUserByEmail(userid, (err, user) => {
      if (err || !user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.status(200).json({ message: "User fetched successfully", user });
    });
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



const getDecryptedPassword = (req, res) => {
  const { email } = req.body;

  userModel.getUserByEmail(email, (err, user) => {
    if (err || !user) {
      return res.status(404).json({ message: "User not found" });
    }

    try {
      console.log("Encrypted Password from DB:", user.password);

      const secret = SECRET_KEY;
      const bytes = CryptoJS.AES.decrypt(user.password, secret);
      const decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);

      if (!decryptedPassword) {
        return res.status(400).json({ success: false, message: "Failed to decrypt" });
      }

      res.json({ success: true, password: decryptedPassword });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to decrypt password" });
    }
  });
};


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


 const forgotPassword = (req, res) => {
  const { email } = req.body;

  userModel.getUserByEmail(email, (err, user) => {
    if (err || !user) {
      return res.status(404).json({ message: "User not found" });
    }

    const resetToken = CryptoJS.lib.WordArray.random(32).toString();
    const expire = Date.now() + 3600000; // 1 hour

    userModel.setResetToken(email, resetToken, expire, async (err) => {
      if (err) return res.status(500).json({ message: "Failed to set token" });

      const secret = process.env.JWT_SECRET;
      const encryptedToken = CryptoJS.AES.encrypt(resetToken, secret).toString();
      const resetLink = `${FRONTEND_URL}/reset-password/${encodeURIComponent(encryptedToken)}`;


      try {
        await transporter.sendMail({
          to: email,
          subject: "🔐 Reset Your Password - KLED IoT",
          html: `
          <div style="max-width: 600px; margin: auto; padding: 20px; font-family: Arial, sans-serif; background-color: #f9f9f9; border-radius: 8px; border: 1px solid #ddd;">
            <h2 style="color: #1976d2;">KLED IoT - Password Reset Request</h2>
            <p>Hi <strong>${user.name || "User"}</strong>,</p>
            <p>We received a request to reset your password. Click the button below to set a new password. This link is valid for <strong>1 hour</strong>.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" style="background-color: #1976d2; color: #fff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: bold;">
                Reset Password
              </a>
            </div>
            
            <p>If you didn’t request this, you can safely ignore this email. Your current password will remain unchanged.</p>
        
            <p style="margin-top: 30px;">Thanks,<br/>The KLED IoT Team</p>
            <hr/>
            <p style="font-size: 12px; color: #777;">This is an automated message. Please do not reply to this email.</p>
          </div>
          `,
        });
        

        res.json({
          success: true,
          message: "Reset Password link sent to the registered email successfully!",
          resetLink,
        });
      } catch (emailErr) {
        console.error(emailErr);
        res.status(500).json({ message: "Failed to send email" });
      }
    });
  });
};

const resetPassword = async (req, res) => {
    const { token } = req.params;
  const { password } = req.body;

  console.log("Password Reset Request Body:", req.body);


  const secret = process.env.JWT_SECRET ;

  try {
console.log("Received encrypted token:", token);

const bytes = CryptoJS.AES.decrypt(token, secret);
const decryptedToken = bytes.toString(CryptoJS.enc.Utf8);

console.log("Decrypted token:", decryptedToken);


    if (!bytes || bytes.sigBytes === 0 || !decryptedToken) {
      return res.status(400).json({ success: false, message: "Invalid or tampered token" });
    }

    userModel.getUserByResetToken(decryptedToken, async (err, user) => {
      if (err || !user ) {
        return res.status(400).json({ success: false, message: "Invalid or expired token" });
      }

      if (user.tokenExpire < Date.now()) {
        return res.status(400).json({ success: false, message: "Token expired" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      userModel.updatePassword(user.email, hashedPassword, (err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to update password" });
        }

        res.json({ success: true, message: "Password reset successfully" , hashedPassword });
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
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
  deleteUser,
  getDecryptedPassword,
  forgotPassword,
  resetPassword,
};
