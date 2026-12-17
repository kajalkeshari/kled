const db = require('../database/db'); // Adjust the path if necessary

const SiteModel = {
  // Fetch all sites
  getAllSites: (callback) => {
    db.all('SELECT * FROM sites', [], callback);
  },

  // Fetch a site by its ID
  getSiteById: (id, callback) => {
    db.get('SELECT * FROM sites WHERE id = ?', [id], callback);
  },

  // Insert a new site
  createSite: (siteData, callback) => {
    const { site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building, floor, room, status } = siteData;
    db.run(
      `INSERT INTO sites (site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building, floor, room, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building, floor, room, status],
      callback
    );
  },

  // Update a site
  updateSite: (id, siteData, callback) => {
    const { site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building, floor, room, status } = siteData;
    db.run(
      `UPDATE sites SET site_name = ?, location = ?, address = ?, contact_person_name = ?, contact_person_email = ?, contact_person_number = ?, campus_zone = ?, building = ?, floor = ?, room = ?, status = ? WHERE id = ?`,
      [site_name, location, address, contact_person_name, contact_person_email, contact_person_number, campus_zone, building, floor, room, status, id],
      callback
    );
  },

 // Get total count of sites
 getSiteCount: (callback) => {
  db.get('SELECT COUNT(*) AS totalSites FROM sites', [], (err, row) => {
    callback(err, row ? row.totalSites : 0);
  });
},

 deleteSite :  (id, callback) => {
  const checkQuery = `SELECT * FROM sites WHERE id = ?`;
  db.get(checkQuery, [id], (err, row) => {
      if (err) {
          console.error("Database Error (Checking Site):", err.message);
          return callback(err);
      }

      if (!row) {
          console.warn("No site found with ID:", id);
          return callback(new Error("Site not found"));
      }

      const deleteQuery = `DELETE FROM sites WHERE id = ?`;
      db.run(deleteQuery, [id], function (err) {
          if (err) {
              console.error("Database Delete Error:", err.message);
              return callback(err);
          }

          console.log("Database Changes:", this.changes);
          callback(null, this.changes);
      });
  });
},


  // Get total count of sites
  getSiteCount: (callback) => {
    db.get('SELECT COUNT(*) AS totalSites FROM sites', [], (err, row) => {
      callback(err, row ? row.totalSites : 0);
    });
  }
};

module.exports = SiteModel;
