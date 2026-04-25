@echo off
cls
echo ========================================
echo   PTT Notifier Setup
echo ========================================
echo.
echo Installing dependencies...
call npm install
echo.
echo Setting up autostart...
call npm run autostart
echo.
echo Setup Complete!
pause
