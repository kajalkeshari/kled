const  express = require ("express");
const  { checkIP, addNewIP , deleteIPController,
    getAllIPsController,checkIPWithUserInput} =require ("../controllers/ipController.js");

const router = express.Router();

router.get("/get-ip", checkIP);
router.post("/add-ip", addNewIP);
// 🔹 Delete IP Route
router.delete("/delete-ip", deleteIPController);

// 🔹 Get All IPs Route
router.get("/get-all-ips", getAllIPsController);

router.post("/check-ip", checkIPWithUserInput);




module.exports = router;
