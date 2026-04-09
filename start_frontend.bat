@echo off
echo ==============================================
echo Installing Frontend Dependencies...
echo ==============================================
cd frontend
call npm install

echo.
echo ==============================================
echo Starting Crop Compass Web UI...
echo ==============================================
echo This will open in your default browser.
echo Do not close this window!
echo.
call npm run dev -- --open
pause
