@echo off
echo ==============================================
echo Pushing Crop Compass to GitHub
echo ==============================================

git init
git add .
git commit -m "Full Web App Upgrade (React + FastAPI)"
git branch -M main
git remote add origin https://github.com/Rishi122005/CropCompass.git

echo Uploading to your GitHub...
git push -u origin main --force

echo ==============================================
echo DONE! Check your GitHub page.
echo ==============================================
pause
