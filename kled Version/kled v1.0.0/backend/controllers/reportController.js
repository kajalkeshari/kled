const Report = require("../models/reportsModel");
const { Parser } = require("json2csv");
const ExcelJS = require("exceljs");
// const PDFDocument = require("pdfkit");
const fs = require("fs");
const nodemailer = require("nodemailer");
require("dotenv").config();

exports.getReports = (req, res) => {
    Report.getAll((err, reports) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(reports);
    });
};

exports.getReportById = (req, res) => {
    Report.getById(req.params.id, (err, report) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!report) return res.status(404).json({ message: "Report not found" });
        res.json(report);
    });
};

exports.createReport = (req, res) => {
    const {reportType, startDate, endDate, startTime, endTime, sensorId, value, status } = req.body;

    if (!reportType || !startDate || !endDate || !startTime || !endTime || !sensorId) {
        return res.status(400).json({ message: "Report Type, Time Range, Date, and Sensor ID are required" });
    }

    const reportData = { reportType, startDate, endDate, startTime, endTime, sensorId, value: value || null, status: status || "Active" };

    Report.create(reportData, (err, report) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json(report);
    });
};

exports.updateReport = (req, res) => {
    const { reportType, startDate, endDate, startTime, endTime, sensorId, value, status } = req.body;

    if (!reportType || !startDate || !endDate || !startTime || !endTime || !sensorId) {
        return res.status(400).json({ message: "Report Type, Time Range, Date, and Sensor ID are required" });
    }

    const updatedData = { reportType, startDate, endDate, startTime, endTime, sensorId, value: value || null, status: status || "Active" };

    Report.update(req.params.id, updatedData, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Report updated successfully" });
    });
};


exports.deleteReport = (req, res) => {
    Report.delete(req.params.id, (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Report deleted successfully" });
    });
};

exports.downloadCSV = (req, res) => {
    Report.getAll((err, reports) => {
        if (err) return res.status(500).json({ error: err.message });

        try {
            const fields = ["id", "reportType",  "startDate", "endDate", "startTime", "endTime",  "sensorId", "value", "status"];
            const json2csvParser = new Parser({ fields });
            const csv = json2csvParser.parse(reports);

            res.setHeader("Content-Type", "text/csv");
            res.setHeader("Content-Disposition", 'attachment; filename="reports.csv"');
            res.status(200).send(csv);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
};


exports.downloadExcel = async (req, res) => {
    try {
        const reports = await new Promise((resolve, reject) => {
            Report.getAll((err, data) => (err ? reject(err) : resolve(data)));
        });

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Reports");

        worksheet.columns = [
            { header: "ID", key: "id", width: 10 },
            { header: "Report Type", key: "reportType", width: 20 },
            { header: "Time Range", key: "timeRange", width: 20 },
            { header: "Date", key: "date", width: 15 },
            { header: "Sensor ID", key: "sensorId", width: 15 },
            { header: "Value", key: "value", width: 15 },
            { header: "Status", key: "status", width: 15 },
        ];

        reports.forEach((report) => worksheet.addRow(report));

        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        res.setHeader("Content-Disposition", 'attachment; filename="reports.xlsx"');

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// exports.downloadPDF = (req, res) => {
//     Report.getAll((err, reports) => {
//         if (err) return res.status(500).json({ error: err.message });

//         const doc = new PDFDocument();
        
//         // Set headers for direct download
//         res.setHeader("Content-Disposition", 'attachment; filename="reports.pdf"');
//         res.setHeader("Content-Type", "application/pdf");

//         // Pipe the PDF directly to response
//         doc.pipe(res);

//         // PDF Title
//         doc.fontSize(18).text("Reports", { align: "center" }).moveDown(2);

//         // Add reports data
//         reports.forEach((report, index) => {
//             doc.fontSize(12)
//                 .text(`Report #${index + 1}`)
//                 .text(`ID: ${report.id}`)
//                 .text(`Report Type: ${report.reportType}`)
//                 .text(`Time Range: ${report.timeRange}`)
//                 .text(`Date: ${report.date}`)
//                 .text(`Sensor ID: ${report.sensorId}`)
//                 .text(`Value: ${report.value || "N/A"}`)
//                 .text(`Status: ${report.status || "Unknown"}`)
//                 .moveDown(1.5);
//         });

//         // End PDF
//         doc.end();
//     });
// }


exports.sendReportEmail = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: "Email is required" });
        }

        const reports = await new Promise((resolve, reject) => {
            Report.getAll((err, data) => (err ? reject(err) : resolve(data)));
        });

        // Convert reports to CSV format
        const fields = ["id", "reportType", "timeRange", "date", "sensorId", "value", "status"];
        const json2csvParser = new Parser({ fields });
        const csvData = json2csvParser.parse(reports);
        const filePath = "reports.csv";
        fs.writeFileSync(filePath, csvData);

        // Email Configuration
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Report Details",
            text: "Please find the attached report file.",
            attachments: [{ filename: "reports.csv", path: filePath }],
        };

        await transporter.sendMail(mailOptions);

        // Delete the temporary file after sending
        fs.unlinkSync(filePath);

        res.json({ message: "Report emailed successfully!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


