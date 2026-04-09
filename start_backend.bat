@echo off
echo ==============================================
echo Installing FastAPI Backend Dependencies...
echo ==============================================
call venv311\Scripts\pip install fastapi uvicorn python-multipart pydantic

echo.
echo ==============================================
echo Starting Crop Compass Backend Server...
echo ==============================================
echo The server will run on http://127.0.0.1:8000
echo Do not close this window!
echo.
call venv311\Scripts\uvicorn api:app --reload --host 127.0.0.1 --port 8000
pause
