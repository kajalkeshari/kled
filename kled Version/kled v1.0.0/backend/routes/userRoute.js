const express = require('express');
const userController = require('../controllers/userController');
// const { authenticateUser } = require('../middleware/auth');
// const { authenticateUser, checkRole } = require('../middleware/auth');

const router = express.Router();

router.post('/register', userController.createUser);
router.post('/login', userController.loginUser);
router.post('/logout', userController.logoutUser);
router.get('/loaduser', userController.getUserById);
router.put('/update_user/:id', userController.updateUser);
router.get('/get_user', userController.getAllUsers);
// router.get('/loaduser',  userController.verifyToken, userController.loadUser);
router.delete('/users/:id', userController.deleteUser);
router.get('/users/count', userController.countUsers);
router.post('/users/add_user', userController.createUser);

// router.get("/admin/dashboard", authenticateUser, checkRole(["admin", "superadmin"]), (req, res) => {
//     res.json({ message: "Admin Dashboard" });
// });

// router.get("/user/dashboard", authenticateUser, checkRole(["user"]), (req, res) => {
//     res.json({ message: "User Dashboard" });
// });



module.exports = router;
