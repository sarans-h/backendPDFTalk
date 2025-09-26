# PowerShell Reset Script for TalkWithPdf Backend
# Usage: ./scripts/reset.ps1 or npm run reset:ps

Write-Host "Starting reset process..." -ForegroundColor Green
Write-Host ""

# Get the project root directory
$ProjectRoot = Split-Path -Parent $PSScriptRoot

# Directories to clean
$DirsToClean = @{
    "logs" = Join-Path $ProjectRoot "logs"
    "uploads" = Join-Path $ProjectRoot "uploads"
    "coverage" = Join-Path $ProjectRoot "coverage"
}

# Files to clean
$FilesToClean = @(
    Join-Path $ProjectRoot "yarn-error.log"
)

# Function to clean directory
function Clean-Directory {
    param(
        [string]$DirPath,
        [string]$DirName,
        [bool]$KeepDir = $true
    )
    
    if (-not (Test-Path $DirPath)) {
        Write-Host "Directory doesn't exist: $DirName" -ForegroundColor Yellow
        return
    }

    try {
        $items = Get-ChildItem -Path $DirPath -Recurse -Force
        $itemCount = $items.Count
        
        if ($itemCount -gt 0) {
            Remove-Item -Path "$DirPath\*" -Recurse -Force
            Write-Host "Cleaned $DirName`: $itemCount items removed" -ForegroundColor Green
        } else {
            Write-Host "$DirName is already empty" -ForegroundColor Yellow
        }
    }
    catch {
        Write-Host "Error cleaning $DirName`: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Function to delete individual files
function Remove-File {
    param([string]$FilePath)
    
    $FileName = Split-Path -Leaf $FilePath
    
    if (-not (Test-Path $FilePath)) {
        Write-Host "File doesn't exist: $FileName" -ForegroundColor Yellow
        return
    }

    try {
        Remove-Item -Path $FilePath -Force
        Write-Host "Deleted file: $FileName" -ForegroundColor Green
    }
    catch {
        Write-Host "Error deleting $FileName`: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Function to create .gitkeep files
function New-GitKeep {
    param([string]$DirPath)
    
    $DirName = Split-Path -Leaf $DirPath
    
    if (-not (Test-Path $DirPath)) {
        New-Item -ItemType Directory -Path $DirPath -Force | Out-Null
    }
    
    $GitKeepPath = Join-Path $DirPath ".gitkeep"
    if (-not (Test-Path $GitKeepPath)) {
        New-Item -ItemType File -Path $GitKeepPath -Force | Out-Null
        Write-Host "Created .gitkeep in $DirName" -ForegroundColor Cyan
    }
}

# Clean directories
foreach ($dir in $DirsToClean.GetEnumerator()) {
    Clean-Directory -DirPath $dir.Value -DirName $dir.Key
    
    # Create .gitkeep files for logs and uploads to preserve structure
    if ($dir.Key -eq "logs" -or $dir.Key -eq "uploads") {
        New-GitKeep -DirPath $dir.Value
    }
}

Write-Host ""

# Delete individual files
foreach ($file in $FilesToClean) {
    Remove-File -FilePath $file
}

Write-Host ""
Write-Host "Reset completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "   - Logs directory cleaned" -ForegroundColor White
Write-Host "   - Uploads directory cleaned" -ForegroundColor White
Write-Host "   - Coverage directory cleaned" -ForegroundColor White
Write-Host "   - Error logs removed" -ForegroundColor White
Write-Host "   - Directory structure preserved with .gitkeep files" -ForegroundColor White
Write-Host ""