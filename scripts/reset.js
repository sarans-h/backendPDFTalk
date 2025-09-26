#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Reset script to clean up logs and uploaded files
 * Usage: npm run reset
 */

const projectRoot = path.join(__dirname, '..');

// Directories to clean
const DIRS_TO_CLEAN = {
  logs: path.join(projectRoot, 'logs'),
  uploads: path.join(projectRoot, 'uploads'),
  coverage: path.join(projectRoot, 'coverage')
};

// Files to clean
const FILES_TO_CLEAN = [
  path.join(projectRoot, 'yarn-error.log')
];

/**
 * Recursively delete directory contents
 * @param {string} dirPath - Directory path to clean
 * @param {boolean} keepDir - Whether to keep the directory itself
 */
function cleanDirectory(dirPath, keepDir = true) {
  if (!fs.existsSync(dirPath)) {
    console.log(`📁 Directory doesn't exist: ${path.basename(dirPath)}`);
    return;
  }

  try {
    // Use a more robust recursive deletion approach
    const deletedCount = removeDirectoryContents(dirPath, keepDir);
    console.log(`🧹 Cleaned ${path.basename(dirPath)}: ${deletedCount} items removed`);
  } catch (error) {
    console.error(`❌ Error cleaning ${path.basename(dirPath)}:`, error.message);
  }
}

/**
 * Helper function to recursively remove directory contents
 * @param {string} dirPath - Directory path
 * @param {boolean} keepDir - Whether to keep the directory itself
 * @returns {number} - Number of items deleted
 */
function removeDirectoryContents(dirPath, keepDir = true) {
  let deletedCount = 0;
  
  if (!fs.existsSync(dirPath)) {
    return deletedCount;
  }

  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Recursively delete subdirectory contents first
      deletedCount += removeDirectoryContents(filePath, false);
      // Then remove the empty directory
      try {
        fs.rmdirSync(filePath);
        deletedCount++;
      } catch (err) {
        // Directory might not be empty, try to force remove
        try {
          fs.rmSync(filePath, { recursive: true, force: true });
          deletedCount++;
        } catch (forceErr) {
          console.warn(`⚠️  Could not remove directory: ${filePath}`);
        }
      }
    } else {
      // Delete file
      fs.unlinkSync(filePath);
      deletedCount++;
    }
  }

  // Remove the directory itself if requested
  if (!keepDir) {
    try {
      fs.rmdirSync(dirPath);
    } catch (err) {
      // Try force removal if normal removal fails
      try {
        fs.rmSync(dirPath, { recursive: true, force: true });
      } catch (forceErr) {
        console.warn(`⚠️  Could not remove directory: ${dirPath}`);
      }
    }
  }

  return deletedCount;
}

/**
 * Delete individual files
 * @param {string} filePath - File path to delete
 */
function deleteFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.log(`📄 File doesn't exist: ${path.basename(filePath)}`);
    return;
  }

  try {
    fs.unlinkSync(filePath);
    console.log(`🗑️  Deleted file: ${path.basename(filePath)}`);
  } catch (error) {
    console.error(`❌ Error deleting ${path.basename(filePath)}:`, error.message);
  }
}

/**
 * Create .gitkeep files to preserve directory structure
 * @param {string} dirPath - Directory path
 */
function createGitKeep(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  
  const gitKeepPath = path.join(dirPath, '.gitkeep');
  if (!fs.existsSync(gitKeepPath)) {
    fs.writeFileSync(gitKeepPath, '', 'utf8');
    console.log(`📌 Created .gitkeep in ${path.basename(dirPath)}`);
  }
}

/**
 * Main reset function
 */
function reset() {
  console.log('🚀 Starting reset process...\n');

  // Clean directories
  Object.entries(DIRS_TO_CLEAN).forEach(([name, dirPath]) => {
    cleanDirectory(dirPath);
    
    // Create .gitkeep files for logs and uploads to preserve structure
    if (name === 'logs' || name === 'uploads') {
      createGitKeep(dirPath);
    }
  });

  console.log(''); // Empty line for better formatting

  // Delete individual files
  FILES_TO_CLEAN.forEach(deleteFile);

  console.log('\n✅ Reset completed successfully!');
  console.log('\n📋 Summary:');
  console.log('   • Logs directory cleaned');
  console.log('   • Uploads directory cleaned');
  console.log('   • Coverage directory cleaned');
  console.log('   • Error logs removed');
  console.log('   • Directory structure preserved with .gitkeep files');
}

// Run the reset if this script is executed directly
if (require.main === module) {
  reset();
}

module.exports = { reset };