const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");

router.get("/reports", reportController.getReports);
router.get("/reports/:id", reportController.getReportById);
router.post("/reports", reportController.createReport);
router.put("/reports/:id", reportController.updateReport);
router.delete("/reports/:id", reportController.deleteReport);
router.get("/download/csv", reportController.downloadCSV);
router.get("/download/excel", reportController.downloadExcel);
// router.get("/download/pdf", reportController.downloadPDF);
router.post("/send-email", reportController.sendReportEmail);
// router.get("/history", reportController.getReportHistory);


module.exports = router;
