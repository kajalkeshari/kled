const db = require("../database/db");

const LicenseModel = {
  // Create a new license
  createLicense: (licenseData, callback) => {
    const {
      name,
      activation_date,
      expiry_date,
      status,
      device_bound,
      additional_info,
      user_id,
      sensor_id,
      start_date,
      end_date,
    } = licenseData;

    const query = `
      INSERT INTO licenses 
      (name, activation_date, expiry_date, status, device_bound, additional_info, user_id, sensor_id, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      query,
      [
        name,
        activation_date,
        expiry_date,
        status || "active",
        device_bound,
        additional_info,
        user_id,
        sensor_id,
        start_date || new Date().toISOString(),
        end_date || null,
      ],
      function (err) {
        callback(err, this ? this.lastID : null); // Returns the ID of the newly created license
      }
    );
  },

  // Fetch all licenses
  getAllLicenses: (callback) => {
    db.all("SELECT * FROM licenses", [], callback);
  },


  // Validate license
  validateLicense: (name, callback) => {
    const sql = `SELECT * FROM licenses WHERE name = ?`;
    db.get(sql, [name], (err, row) => {
      if (err) return callback(err);
      callback(null, row);
    });
  },

  // Fetch a license by ID
  getLicenseById: (licenseId, callback) => {
    db.get("SELECT * FROM licenses WHERE id = ?", [licenseId], callback);
  },

  // Count total licenses
  countLicenses: (callback) => {
    const query = "SELECT COUNT(*) AS total FROM licenses";
    db.get(query, [], (err, row) => {
      if (err) {
        return callback(err, null);
      }
      callback(null, row.total);
    });
  },

  // Update a license
  updateLicense: (licenseId, licenseData, callback) => {
    const {
      name,
      activation_date,
      expiry_date,
      status,
      device_bound,
      additional_info,
      user_id,
      sensor_id,
      start_date,
      end_date,
    } = licenseData;

    const query = `
      UPDATE licenses 
      SET name = ?, activation_date = ?, expiry_date = ?, status = ?, 
          device_bound = ?, additional_info = ?, user_id = ?, sensor_id = ?, 
          start_date = ?, end_date = ?
      WHERE id = ?
    `;

    db.run(
      query,
      [
        name,
        activation_date,
        expiry_date,
        status,
        device_bound,
        additional_info,
        user_id,
        sensor_id,
        start_date,
        end_date,
        licenseId,
      ],
      callback
    );
  },

  // Delete a license
  deleteLicense: (licenseId, callback) => {
    db.run("DELETE FROM licenses WHERE id = ?", [licenseId], callback);
  },
};

module.exports = LicenseModel;
