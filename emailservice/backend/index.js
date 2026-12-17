// server.js
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const cron = require("node-cron");
const nodemailer = require("nodemailer");

dotenv.config();
const app = express();
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const Temperature = require("./temprature");

// Route: Save Temperature Data
app.post("/api/temperature", async (req, res) => {
  const { temperature } = req.body;
  try {
    const temp = new Temperature({ temperature });
    await temp.save();
    console.log("Temperature saved:", temperature);
    res.status(200).send("Temperature saved successfully");
  } catch (error) {
    console.error("Error saving temperature:", error);
    res.status(500).send("Error saving temperature");
  }
});

// Function to Calculate Max, Min, Avg and Send Email
const calculateAndSendSummary = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const temperatures = await Temperature.find({
      timestamp: { $gte: today, $lt: tomorrow },
    });

    if (temperatures.length > 0) {
      const temps = temperatures.map((t) => t.temperature);
      const maxTemp = Math.max(...temps);
      const minTemp = Math.min(...temps);
      const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;

      console.log(`Max: ${maxTemp}, Min: ${minTemp}, Avg: ${avgTemp.toFixed(2)}`);

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: process.env.CLIENT_EMAIL,
        subject: "Daily Temperature Summary",
        text: `Today's Temperature Summary:\nMax: ${maxTemp}°C\nMin: ${minTemp}°C\nAverage: ${avgTemp.toFixed(2)}°C`,
      };

      // Attempt to send the email
      try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent:", info.response);
      } catch (emailError) {
        console.error("Error sending email:", emailError);
      }
    } else {
      console.log("No temperature data for today.");
    }
  } catch (error) {
    console.error("Error calculating or sending summary:", error);
  }
};

// Test Route to Verify Email Sending
app.get("/api/test-email", async (req, res) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.CLIENT_EMAIL,
    subject: "Test Email",
    text: "This is a test email to verify the email functionality.",
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Test email sent:", info.response);
    res.status(200).send(`Test email sent successfully: ${info.response}`);
  } catch (error) {
    console.error("Error sending test email:", error);
    res.status(500).send("Error sending test email");
  }
});

// Cron Job: Run Daily at Midnight
cron.schedule("0 0 * * *", () => {
  console.log("Running daily temperature summary task...");
  calculateAndSendSummary();
});

// Start the Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
