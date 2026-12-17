const express = require('express');
const { createBackup, restoreBackup, listBackups , downloadBackup} = require('../controllers/backupController');

const router = express.Router();

// Route to create a backup
router.post('/create-backup', createBackup);

// Route to restore a backup
router.post('/restore-backup', restoreBackup);

// Route to list all backups
router.get('/list-backups', listBackups);
router.get('/backup/download', downloadBackup);

module.exports = router;
