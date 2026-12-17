const express = require('express');
const bodyParser = require('body-parser');
const cors = require("cors");
const path = require('path');
const cookieParser = require('cookie-parser');
const socketIo = require('socket.io');
require('dotenv').config();

const { app, server, io} = require('./mqtt/mqttConfig');
// const db = require('./database/db'); 
// require('./database/createTables');

// Environment Variables
const PORT = process.env.PORT || 5000;
const HOST = "klediot";
// const HOST = "localhost";

// Middleware
app.use(cors({
  origin: "*" ,
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Authorization", "Content-Type"]
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve Static Files (Frontend Build)
app.use(express.static(path.join(__dirname, './frontend/build')));
// Global Error Handling Middleware


// Routes
const routes = [
  { path: '/api/v1/', route: require('./routes/sensorRoute') },
  { path: '/api/v1/auth/', route: require('./routes/userRoute') },
  { path: '/api/v1/', route: require('./routes/roomRoute') },
  { path: '/api/v1/', route: require('./routes/siteRoute') },
  { path: '/api/v1/', route: require('./routes/licenseRoute') },
  { path: '/api/v1/', route: require('./routes/SupportRoute') },
  { path: '/api/v1/', route: require('./routes/plansRoutes') },
  { path: '/api/v1/', route: require('./routes/subscriptionsRoutes') },
  { path: '/api/v1/', route: require('./routes/backupRoutes') },
  { path: '/api/v1/', route: require('./routes/alertRoutes') },
  { path: '/api/v1/', route: require('./routes/mqttRoutes') },
  { path: '/api/v1/', route: require('./routes/ipRoutes') },
  { path: '/api/v1/', route: require('./routes/reportRoutes') },
  { path: '/api/v1/', route: require('./routes/gatewayRoute') }
];


// Apply Routes
routes.forEach(({ path, route }) => app.use(path, route));

// Catch-All Route (For React SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, './frontend/build/index.html'));
});
app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'frontend', 'build', 'index.html'));
});




// Start Server
server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});

module.exports = { server, io };

