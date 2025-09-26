@echo off
echo Starting reset process...
echo.

:: Delete logs contents
if exist "logs" (
    echo Cleaning logs directory...
    del /q "logs\*.*" 2>nul
    for /d %%x in ("logs\*") do rd /s /q "%%x" 2>nul
    echo. > "logs\.gitkeep"
    echo Logs cleaned
) else (
    echo Logs directory doesn't exist
)

:: Delete uploads contents
if exist "uploads" (
    echo Cleaning uploads directory...
    del /q "uploads\*.*" 2>nul
    for /d %%x in ("uploads\*") do rd /s /q "%%x" 2>nul
    echo. > "uploads\.gitkeep"
    echo Uploads cleaned
) else (
    echo Uploads directory doesn't exist
)

:: Delete coverage contents
if exist "coverage" (
    echo Cleaning coverage directory...
    rd /s /q "coverage" 2>nul
    echo Coverage cleaned
) else (
    echo Coverage directory doesn't exist
)

:: Delete error logs
if exist "yarn-error.log" (
    del "yarn-error.log"
    echo Deleted yarn-error.log
) else (
    echo yarn-error.log doesn't exist
)

echo.
echo Reset completed successfully!
echo.
echo Summary:
echo   - Logs directory cleaned
echo   - Uploads directory cleaned  
echo   - Coverage directory cleaned
echo   - Error logs removed
echo   - Directory structure preserved with .gitkeep files
echo.
pause