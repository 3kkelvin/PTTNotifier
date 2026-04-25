@echo off
cls
echo Starting PTT Notifier in background...
wscript.exe run-hidden.vbs
echo DONE. check system tray icon.
timeout /t 3
