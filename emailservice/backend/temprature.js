// models/Temperature.js
const mongoose = require("mongoose");

const TemperatureSchema = new mongoose.Schema({
  temperature: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }, // Current timestamp
});

module.exports = mongoose.model("Temperature", TemperatureSchema);
