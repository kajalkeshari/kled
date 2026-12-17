const express = require('express');
const userController = require('../controllers/userController');
// const { authenticateUser } = require('../middleware/auth');
// const { authenticateUser, checkRole } = require('../middleware/auth');

const router = express.Router();


// const isAdmin = (req, res, next) => {
//     if (req.user && req.user.role === "admin") {
//         next();
//     } else {
//         return res.status(403).json({ error: "Access denied. Admins only!" });
//     }
//   };

router.post('/register', userController.createUser);
router.post('/login', userController.loginUser);
router.post('/logout', userController.logoutUser);
router.get('/loaduser', userController.getUserById);
router.put('/update_user/:id', userController.updateUser);
router.get('/get_user', userController.getAllUsers);

router.delete('/users/:id', userController.deleteUser);
router.get('/users/count', userController.countUsers);
router.post('/users/add_user', userController.createUser);
router.post("/get-password",  userController.getDecryptedPassword);
router.post("/forgot-password", userController.forgotPassword);
router.post("/reset-password/:token", userController.resetPassword);






module.exports = router;
