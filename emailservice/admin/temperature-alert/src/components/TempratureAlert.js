import React, { useState } from "react";
import { Box, TextField, Button, Typography, Alert } from "@mui/material";
import axios from "axios";

const TemperatureAlert = () => {
  const [temperature, setTemperature] = useState("");
  const [responseMessage, setResponseMessage] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!temperature || isNaN(temperature)) {
      setError(true);
      setResponseMessage("Please enter a valid temperature.");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/temperature", {
        temperature: parseFloat(temperature),
      });
      setResponseMessage(res.data);
      setError(false);
    } catch (err) {
      setResponseMessage("Failed to save temperature. Try again.");
      setError(true);
    }

    setTemperature(""); // Clear the input
  };

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 400,
        margin: "auto",
        padding: 3,
        mt: 5,
        boxShadow: 3,
        borderRadius: 2,
        textAlign: "center",
      }}
    >
      <Typography variant="h5" mb={2}>
        Temperature Logger
      </Typography>

      {responseMessage && (
        <Alert severity={error ? "error" : "success"} sx={{ mb: 2 }}>
          {responseMessage}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <TextField
          label="Enter Temperature (°C)"
          variant="outlined"
          fullWidth
          value={temperature}
          onChange={(e) => setTemperature(e.target.value)}
          sx={{ mb: 2 }}
        />

        <Button type="submit" variant="contained" color="primary" fullWidth>
          Submit Temperature
        </Button>
      </form>
    </Box>
  );
};

export default TemperatureAlert;
