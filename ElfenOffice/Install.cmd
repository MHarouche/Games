@echo off
setlocal
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NoLogo -ExecutionPolicy RemoteSigned -File "%~dp0install.ps1"
if errorlevel 1 (
  echo.
  echo Could not install ElfenOffice.
  pause
  exit /b 1
)
endlocal
