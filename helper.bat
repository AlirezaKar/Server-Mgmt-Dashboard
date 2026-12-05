@echo off
setlocal EnableExtensions DisableDelayedExpansion
title NexusOps Helper
cd /d "%~dp0"

:menu
cls
echo ==================================================
echo              NexusOps - Project Helper
echo ==================================================
echo Directory: %CD%
echo.
echo   1. Install dependencies       npm install
echo   2. Start development server   npm run dev
echo   3. Build production site       npm run build
echo   4. Preview production build   npm run preview
echo   5. Run type checks            npm run lint
echo   6. Troubleshooting
echo   7. Git status and recent commits
echo   8. Fetch origin branches
echo   9. Pull a selected origin branch
echo  10. Push a selected origin branch
echo   0. Exit
echo.
set "option="
set /p "option=Choose an option: "
if "%option%"=="1" goto install
if "%option%"=="2" goto dev
if "%option%"=="3" goto build
if "%option%"=="4" goto preview
if "%option%"=="5" goto lint
if "%option%"=="6" goto troubleshoot
if "%option%"=="7" goto status
if "%option%"=="8" goto fetch
if "%option%"=="9" (set "operation=pull" & goto branches)
if "%option%"=="10" (set "operation=push" & goto branches)
if "%option%"=="0" exit /b 0
goto menu

:install
call :require_npm || goto done
call npm install
goto command_done
:dev
call :require_npm || goto done
echo Starting Vite. Press Ctrl+C to stop the server and return to the menu.
call npm run dev
goto command_done
:build
call :require_npm || goto done
call npm run build
goto command_done
:preview
call :require_npm || goto done
if not exist "dist\index.html" (
  echo No production build found. Choose option 3 first.
  goto done
)
echo Press Ctrl+C to stop the preview and return to the menu.
call npm run preview
goto command_done
:lint
call :require_npm || goto done
call npm run lint
goto command_done

:troubleshoot
echo.
echo --- Environment ---
where node >nul 2>&1 && node --version || echo Node.js was not found in PATH.
where npm >nul 2>&1 && call npm --version || echo npm was not found in PATH.
where git >nul 2>&1 && git --version || echo Git was not found in PATH.
if exist node_modules (echo Dependencies: node_modules exists.) else (echo Dependencies: missing. Use option 1.)
if exist dist\index.html (echo Production build: present.) else (echo Production build: missing. Use option 3.)
echo.
echo If a port is occupied, stop the other process or check: netstat -ano ^| findstr :5173
echo If dependencies are missing, run option 1; if the build fails, run option 5.
echo The encrypted vault requires Web Crypto on HTTPS or localhost.
echo Plain JSON backups contain unencrypted secrets. Do not commit them.
goto done

:status
call :require_git || goto done
git status --short --branch
echo.
git log -5 --oneline --decorate
goto command_done
:fetch
call :require_git || goto done
git fetch origin
goto command_done

:branches
call :require_git || goto done
set "current="
for /f "delims=" %%B in ('git symbolic-ref --quiet --short HEAD 2^>nul') do set "current=%%B"
if not defined current (
  echo Detached HEAD: check out a local branch before pulling or pushing.
  goto done
)
echo Fetching remote branches from origin...
git fetch origin
if errorlevel 1 (
  echo Fetch failed. Check the remote, network and Git authentication.
  goto done
)
set "count=0"
echo.
echo Current branch: %current%
echo Available origin branches:
rem Branch values are kept with delayed expansion disabled so exclamation marks survive.
for /f "delims=" %%B in ('git for-each-ref --format^="%%(refname:strip=3)" refs/remotes/origin') do if not "%%B"=="HEAD" call :add_branch "%%B"
if "%count%"=="0" (
  echo No remote branches found on origin.
  goto done
)
echo   0. Cancel
echo.
set "selection="
set /p "selection=Select a branch by number: "
if not defined selection goto done
echo(%selection%| findstr /r /x "[0-9][0-9]*" >nul || (echo Invalid selection.& goto done)
if "%selection%"=="0" goto menu
set "selected="
call set "selected=%%branch_%selection%%%"
if not defined selected (
  echo Invalid selection.
  goto done
)
rem Never merge a different branch into the current branch or push to it by accident.
if not "%selected%"=="%current%" (
  echo Selected branch "%selected%" is not the current local branch "%current%".
  echo Check out the matching local branch yourself, then try again.
  goto done
)
echo.
if "%operation%"=="pull" (
  echo This will run: git pull origin "%selected%"
) else (
  echo This will run: git push origin "%current%"
  echo Only existing commits are pushed. Uncommitted changes are not included.
)
choice /c YN /n /m "Continue? [Y/N] "
if errorlevel 2 goto menu
if "%operation%"=="pull" (
  git pull origin "%selected%"
) else (
  git push origin "%current%"
)
goto command_done

:add_branch
set /a count+=1
set "branch_%count%=%~1"
echo   %count%. %~1
exit /b 0

:require_npm
where npm >nul 2>&1
if errorlevel 1 (
  echo npm was not found. Install Node.js and npm, then restart this window.
  exit /b 1
)
exit /b 0
:require_git
where git >nul 2>&1
if errorlevel 1 (
  echo Git was not found. Install Git and restart this window.
  exit /b 1
)
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
  echo This directory is not inside a Git repository.
  exit /b 1
)
exit /b 0

:command_done
if errorlevel 1 (echo. & echo Command failed. See output above.) else (echo. & echo Command completed.)
:done
echo.
pause
goto menu
