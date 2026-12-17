// routes/alertRoutes.js
const express = require('express');
const db = require('../database/db'); // Assuming you have a db.js file for SQLite connection
const router = express.Router();
const alertController = require('../controllers/alertController');
const axios = require('axios');
const util = require('util');
const path=require('path');
const alertSoundPath = path.join(__dirname, '../database', 'alert_audio.mp3');
const { AUTH_KEY, AUTH_TOKEN, SENDER_ID, url, Authentication } = process.env; 
const fs = require('fs');
const player = require('play-sound')();
// CRUD routes for alerts
router.post('/alerts', alertController.createAlert);
router.get('/alerts', alertController.getAllAlerts);
router.get('/alerts/:id', alertController.getAlertById);
router.put('/alerts/:id', alertController.updateAlert);
router.delete('/alerts/:id', alertController.deleteAlert);
router.get('/user/:userId', alertController.getAlertsByUser);
router.get('/user/:userId/ids', alertController.getAlertIdsByUser);


// In Express backend route
router.get('/sms', async (req, res) => {
    try {
      const response = await axios.get(`https://restapi.smscountry.com/v0.1/Accounts/${AUTH_KEY}/SMSes`, {
        headers: {
          Authorization: `Basic ${Buffer.from(`${AUTH_KEY}:${AUTH_TOKEN}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
      });
      res.json(response.data);
    } catch (error) {
        console.error('❌ SMS fetching error:', error.response?.data || error.message);
        res.status(500).json({
          error: 'Failed to fetch SMS',
          err: error.response?.data || error.message,
        });
    }
  });
  




 
  
  router.post('/send-sms', async (req, res) => {
    const { name, parameter, value, alert_time, number } = req.body;
  
    // 1. Compose the message using the template
    const messageTemplate = `🚨 Alert from Kled IoT ${name} - ${parameter} Alert! ${parameter}: ${value} Time: ${alert_time} Please take necessary action. - Kled`;
  
    try {
      const response = await axios.post(
        `https://restapi.smscountry.com/v0.1/Accounts/${AUTH_KEY}/SMSes/`,
        {
          Text: messageTemplate,
          Number: number,
          SenderId: SENDER_ID,
          DRNotifyUrl: 'https://www.domainname.com/notifyurl',
          DRNotifyHttpMethod: 'POST',
          Tool: 'API',
        },
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${AUTH_KEY}:${AUTH_TOKEN}`).toString('base64')}`,
            'Content-Type': 'application/json',
          },
        }
      );
  
      res.json(response.data);
    } catch (error) {
      console.error('❌ Error:', error.response?.data || error.message);
      res.status(500).json({
        error: 'Failed to fetch SMS',
        err: error.response?.data || error.message,
      });
    }
  });
  

  
  
// 2. Route to send email (using SendGrid or similar service)



router.post('/send-email', async (req, res) => {
  const { toEmail, toName, subject, temperature, container } = req.body;

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; font-size: 14px;">
        <h2 style="color:red;">🚨 Temperature Alert</h2>
        <p><strong>Cold Container:</strong> ${container}</p>
        <p><strong>Current Temperature:</strong> ${temperature}°C</p>
        <p style="color: gray; font-size: 12px;">Please take appropriate action immediately.</p>
    </div>
  `;

  const payload = {
    from: { address: "noreply@klediotcloud.in" },
    to: [
      {
        email_address: {
          address: toEmail,
          name: toName
        }
      }
    ],
    subject: subject || "🚨 Temperature Alert: Threshold Exceeded! 🚨",
    htmlbody: htmlBody
  };

  const headers = {
    accept: "application/json",
    "content-type": "application/json",
    authorization: Authentication 
  };

  try {
    const response = await axios.post(url, payload, { headers });
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.response?.data || error.message });
  }
});



router.post('/set-alerts', (req, res) => {
  const {
    device_id,
    sensor_name,
    parameters,
    number,
    email,
    is_enabled,
    is_alert_type_email,
    is_alert_type_sms,
    interval
  } = req.body;

  if (!device_id || !sensor_name || !number || !Array.isArray(parameters)) {
    return res.status(400).json({ message: 'Invalid input' });
  }

  // First, delete existing records for this device_id and sensor_name
  const deleteQuery = `DELETE FROM sensor_alerts WHERE device_id = ? AND sensor_name = ?`;

  db.run(deleteQuery, [device_id, sensor_name], function (err) {
    if (err) {
      return res.status(500).json({ message: 'Error checking existing device', error: err });
    }

    // Insert new values
    const stmt = db.prepare(`INSERT INTO sensor_alerts 
      (device_id, sensor_name, parameter, min_value, max_value, number, email, is_enabled, is_alert_type_email, is_alert_type_sms, interval) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

    parameters.forEach(param => {
      stmt.run(
        device_id,
        sensor_name,
        param.name,
        param.min,
        param.max,
        number,
        email,
        is_enabled,
        is_alert_type_email,
        is_alert_type_sms,
        interval
      );
    });

    stmt.finalize(err => {
      if (err) {
        return res.status(500).json({ message: 'Error saving alerts', error: err });
      }

      res.json({
        message: 'Alert parameters saved successfully',
        device_id,
        sensor_name,
        parameters
      });
    });
  });
});



const dbAll = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};


const dbRun = util.promisify(db.run).bind(db);


router.get('/sensor-alerts', async (req, res) => {
  try {
    const alerts = await dbAll(`SELECT * FROM sensor_alerts`);
    res.status(200).json( alerts );
  } catch (error) {
    console.error("❌ Error fetching alerts:", error.message || error);
    res.status(500).json({ message: "Failed to fetch sensor alerts" });
  }
});


router.delete('/sensor-alerts', async (req, res) => {
  try {
    const { ids } = req.body; // expecting an array of ids

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "No IDs provided for deletion" });
    }

    const placeholders = ids.map(() => '?').join(', ');
    await dbRun(`DELETE FROM sensor_alerts WHERE id IN (${placeholders})`, ids);

    res.status(200).json({ message: "Alerts deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting alerts:", error.message || error);
    res.status(500).json({ message: "Failed to delete sensor alerts" });
  }
});




router.put('/sensor-alerts/:id', (req, res) => {
  const { id } = req.params;
  const { device_id, sensor_name, parameter, min_value, max_value, number, email, is_enabled } = req.body;

  if (!device_id || !sensor_name || !parameter) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const query = `
    UPDATE sensor_alerts 
    SET device_id = ?, sensor_name = ?, parameter = ?, min_value = ?, max_value = ?, 
        number = ?, email = ?, is_enabled = ?
    WHERE id = ?
  `;

  db.run(
    query,
    [device_id, sensor_name, parameter, min_value, max_value, number, email, is_enabled, id],
    function (err) {
      if (err) {
        console.error('❌ Error updating alert:', err.message || err);
        return res.status(500).json({ message: 'Error updating sensor alert', error: err });
      }

      res.status(200).json({ message: 'Sensor alert updated successfully', updatedId: id });
    }
  );
});


router.get('/sensor-alerts/:device_id', (req, res) => {
  const { device_id } = req.params;

  const query = `SELECT * FROM sensor_alerts WHERE device_id = ?`;

  db.all(query, [device_id], (err, rows) => {
      if (err) {
          console.error('Error fetching data:', err.message);
          return res.status(500).json({ error: 'Internal Server Error' });
      }

      res.json({ data: rows });
  });
});



// async function playAlertSound() {
//   try {
//     // Verify file exists
//     if (!fs.existsSync(alertSoundPath)) {
//       console.error('Alert sound file not found:', alertSoundPath);
//       return;
//     }
//     console.log('Attempting to play:', alertSoundPath);
//     // Dynamically import audic
//     const { default: Audic } = await import('audic');
//     const audic = new Audic(alertSoundPath);
//     await audic.play();
//     audic.addEventListener('ended', () => {
//       console.log('Sound playback completed');
//       audic.destroy();
//     });
//   } catch (err) {
//     console.error('Error playing sound:', err);
//   }
// }

// async function playAlertSound() {
//   try {
//     console.log('Checking for audio file:', alertSoundPath);
//     if (!fs.existsSync(alertSoundPath)) {
//       console.error('Alert sound file not found:', alertSoundPath);
//       return;
//     }
//     console.log('Attempting to play:', alertSoundPath);
//     await sound.play(alertSoundPath);
//     console.log('Sound playback completed');
//   } catch (err) {
//     console.error('Error playing sound:', err);
//   }
// }

router.post('/play-audio', (req, res) => {
  const { device, parameter, value, limit, time } = req.body;

  if (!device || !parameter || value === undefined || !limit || !time) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  console.log(`🔊 Triggering alert for device ${device}, parameter ${parameter}, value ${value} at ${time}`);

  // Path to your alert audio file
 
  let alertSound='database/alert_audio.mp3'
 
  player.play(alertSound, (err) => {
    if (err) {
      console.error("❌ Error playing audio:", err.message, alertSound);
      return res.status(500).json({ message: "Failed to play audio",err });
    }
    console.log("✅ Audio alert played successfully", alertSound);
    res.status(200).json({ message: "Audio alert played successfully", alertSound});
  });

});





module.exports = router;
