# Reset Scripts

This directory contains scripts to clean up development artifacts including logs, uploaded files, and test coverage reports.

## Available Commands

### Node.js Script (Cross-platform) - Recommended
```bash
npm run reset
```

### PowerShell Script (Windows optimized)
```bash
npm run reset:ps
```

### Batch Script (Windows legacy)
```bash
npm run reset:bat
```

### Direct Execution
```bash
# Node.js
node scripts/reset.js

# PowerShell
powershell -ExecutionPolicy Bypass -File scripts/reset.ps1

# Batch
scripts\reset.bat
```

## What Gets Cleaned

### Directories
- **`logs/`** - All log files (combined.log, error.log, etc.)
- **`uploads/`** - All uploaded files and user directories
- **`coverage/`** - Test coverage reports and artifacts

### Files
- **`yarn-error.log`** - Yarn error logs

## Safety Features

- ✅ Preserves directory structure
- ✅ Creates `.gitkeep` files in essential directories
- ✅ Provides detailed feedback on what was cleaned
- ✅ Handles missing files/directories gracefully
- ✅ Error handling for permission issues

## Example Output

```
🚀 Starting reset process...

🧹 Cleaned logs: 2 items removed
📌 Created .gitkeep in logs
🧹 Cleaned uploads: 45 items removed
📌 Created .gitkeep in uploads
🧹 Cleaned coverage: 15 items removed

🗑️  Deleted file: yarn-error.log

✅ Reset completed successfully!

📋 Summary:
   • Logs directory cleaned
   • Uploads directory cleaned
   • Coverage directory cleaned
   • Error logs removed
   • Directory structure preserved with .gitkeep files
```

## When to Use

- Before committing code to clean up temporary files
- After running tests to clear coverage reports
- During development to clean up uploaded test files
- When switching between different development environments
- To reset the application to a clean state

## Development Workflow

```bash
# Run tests
npm test

# Clean up artifacts
npm run reset

# Continue development with clean slate
npm run dev
```