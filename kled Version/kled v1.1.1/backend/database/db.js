const sqlite3 = require('sqlite3').verbose();
require('dotenv').config();
const path = require('path');
const fs = require('fs');
// require('dotenv').config({ path: path.join(__dirname, '../.env') });

// const DB_PATH = path.join(__dirname, "kled.sqlite");
// console.log("Database Path:", DB_PATH);


const DB_PATH = path.join(process.cwd(), "./database/kled.sqlite");

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
    }
});


// if (!fs.existsSync(DB_PATH)) {
//     console.error("Database file not found:", DB_PATH);
// } else {
//     console.log("Database file exists:", DB_PATH);
// }




// Query all tables
// db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
//     if (err) {
//       console.error('Error fetching tables:', err);
//     } else {
//       console.log('Tables in database:', tables);
//     }
//   });


// db.close((err) => {
//     if (err) {
//       return console.error(err.message);
//     }
//     console.log('Close the database connection.');
//   });
  


module.exports = db;
