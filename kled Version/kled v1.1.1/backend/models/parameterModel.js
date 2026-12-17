const db = require('../database/db');

const ParameterModel = {
  getAll: (callback) => {
    db.all('SELECT * FROM parameters', [], callback);
  },

  getById: (id, callback) => {
    db.get('SELECT * FROM parameters WHERE id = ?', [id], callback);
  },

  create: (name, callback) => {
    db.run(
      `INSERT INTO parameters (name) VALUES (?)`,
      [name],
      function (err) {
        callback(err, { id: this.lastID, name });
      }
    );
  },

  update: (id, name, callback) => {
    db.run(
      `UPDATE parameters SET name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [name, id],
      callback
    );
  },

  delete: (id, callback) => {
    db.run(`DELETE FROM parameters WHERE id = ?`, [id], callback);
  },
};

module.exports = ParameterModel;
