@echo off
chcp 65001 > nul
title THE LIEMS Hotel - Khoi chay he thong

echo ========================================================
echo  KHOI CHAY HE THONG WEBSITE KHACH SAN THE LIEMS
echo  Mon hoc: Kien truc va Tich hop He thong (KT&THHT)
echo ========================================================
echo.

cd /d "%~dp0backend"
echo [1/2] Dang khoi dong Backend API Server (Port 5000)...
start "THE LIEMS Backend API" node src/app.js

timeout /t 2 > nul

cd /d "%~dp0frontend"
echo [2/2] Dang khoi dong Frontend Vite Dev Server (Port 5173)...
start "THE LIEMS Frontend Vite" node "node_modules\vite\bin\vite.js" --host

echo.
echo ========================================================
echo  He thong da khoi dong thanh cong!
echo  - Frontend Web:  http://localhost:5173
echo  - Backend API:   http://localhost:5000/api/health
echo.
echo  Tai khoan thu nghiem:
echo   + Admin:        admin@theliems.com / admin123
echo   + Le tan:       receptionist@theliems.com / reception123
echo   + Khach hang:   customer@gmail.com / customer123
echo ========================================================
echo.
pause
