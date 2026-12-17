const ip = require('ip'); // ip library for easier IP handling


const checkIp = (req, res, next) => {
  let userIP = req.ip;

  // Normalize the IP address (convert IPv6 to IPv4 if possible)
  if (ip.isV4Format(userIP)) {
    userIP = ip.toString(userIP); // Convert IPv6 to IPv4 (if possible)
  }

  console.log('User IP:', userIP);  // Log the IP to make sure it's correctly captured
  const allowedIps = process.env.ALLOWED_IPS.split(',');

  // Check if the IP is a loopback address
  if (allowedIps.includes(userIP)) {
    return next(); // Allow the request if IP matches
  }

  // Proceed with checking the database for other IP addresses
  db.get("SELECT * FROM allowed_ips WHERE ip_address = ?", [userIP], (err, row) => {
    if (err) {
      console.log('Database error:', err);  // Log any DB errors
      return res.status(500).json({ message: 'Error checking IP in the database.' });
    }

    if (row) {
      // IP is allowed, proceed with the request
      console.log('IP matched:', row);  // Log successful IP match
      return next();
    } else {
      // IP not allowed, deny access
      console.log('IP not matched:', userIP);  // Log denied IPs
      return res.status(403).json({ message: 'Access Denied: Invalid IP address.' });
    }
  });
};

module.exports = checkIp;
