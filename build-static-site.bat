@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\build-static-site.ps1"
if errorlevel 1 (
  echo.
  echo Build failed. See the error above.
) else (
  echo.
  echo Build completed. Open _site\index.html.
)
pause
