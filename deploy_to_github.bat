@echo off
echo ==============================================
echo Crop Compass GitHub Push Script
echo ==============================================

echo Initializing Git repository...
git init

echo Adding files...
git add .

echo Committing code...
git commit -m "Initial commit: Crop Compass Web App (React + FastAPI)"

echo ==============================================
echo REPOSITORY PREPARED LOCALLY
echo ==============================================
echo To push to GitHub, run these commands in your terminal:
echo 1. git branch -M main
echo 2. git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
echo 3. git push -u origin main
pause
