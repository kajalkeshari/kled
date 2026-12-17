const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, '../database/kled.sqlite'); // Existing database path
const backupDir = path.join(process.cwd(), "backup");

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}
// Function to create a backup
exports.createBackup = (req, res) => {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(backupDir, `backup_${timestamp}.sqlite`);

    // Copy the existing database to the backup file
    fs.copyFileSync(dbPath, backupPath);

    res.status(200).json({
      message: 'Backup created successfully.',
      backupPath,
    });
  } catch (err) {
    console.error('Error creating backup:', err.message);
    res.status(500).json({
      message: 'Failed to create backup.',
      error: err.message,
    });
  }
};

// Function to restore from backup
exports.restoreBackup = (req, res) => {
  try {
    const { filename } = req.body; // Filename passed from request
    const backupPath = path.join(backupDir, filename);

    // Check if the backup file exists
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({
        message: 'Backup file not found.',
      });
    }

    // Restore the backup
    fs.copyFileSync(backupPath, dbPath);

    res.status(200).json({
      message: 'Database restored successfully.',
    });
  } catch (err) {
    console.error('Error restoring backup:', err.message);
    res.status(500).json({
      message: 'Failed to restore backup.',
      error: err.message,
    });
  }
};

// Function to list all backups
exports.listBackups = (req, res) => {
  try {
    const files = fs.readdirSync(backupDir);

    res.status(200).json({
      message: 'Backup files retrieved successfully.',
      backups: files,
    });
  } catch (err) {
    console.error('Error retrieving backups:', err.message);
    res.status(500).json({
      message: 'Failed to retrieve backup files.',
      error: err.message,
    });
  }
};




exports.downloadBackup = (req, res) => {
  const backupDir = path.join(__dirname, '../backup');

  // Check if backup directory exists
  if (!fs.existsSync(backupDir)) {
      return res.status(404).json({ message: 'Backup folder not found' });
  }

  // Get all backup files (assuming .sqlite format)
  const files = fs.readdirSync(backupDir).filter(file => file.endsWith('.sqlite'));

  if (files.length === 0) {
      return res.status(404).json({ message: 'No backup found' });
  }

  // Get latest backup file
  const latestBackup = files.sort((a, b) => fs.statSync(path.join(backupDir, b)).mtimeMs - fs.statSync(path.join(backupDir, a)).mtimeMs)[0];

  if (!latestBackup) {
      return res.status(404).json({ message: 'No backup found' });
  }

  const filePath = path.join(backupDir, latestBackup);

  // Send file for download
  res.download(filePath, latestBackup, (err) => {
      if (err) {
          console.error('Error sending file:', err);
          res.status(500).json({ message: 'Error downloading file' });
      }
  });
};
