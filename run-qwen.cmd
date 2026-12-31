@echo off
setlocal
cd /d "%~dp0"
set "OLLAMA_HOST=127.0.0.1:11434"
set "MODEL=qwen2.5:1.5b"
where ollama >nul 2>&1 || (
 echo Install Ollama from https://ollama.com/download/windows and reopen this file.
 goto fail
)
set "PY=py -3"
py -3 -c "import sys; assert sys.version_info >= (3,9)" >nul 2>&1 || set "PY=python"
%PY% -c "import sys; assert sys.version_info >= (3,9)" >nul 2>&1 || (
 echo Install Python 3.12 from https://www.python.org/downloads/windows/
 goto fail
)
ollama list >nul 2>&1 || (
 echo Open the Ollama app first, then run this file again.
 goto fail
)
ollama show %MODEL% >nul 2>&1 || (
 echo First run downloads Qwen2.5 1.5B, about 1 GB.
 ollama pull %MODEL% || goto fail
)
ollama list
%PY% -m unittest -v || goto fail
echo Running 12 practice requests...
%PY% -u evaluate.py --model %MODEL% --split dev || goto fail
echo Running 48 test requests...
%PY% -u evaluate.py --model %MODEL% --split test || goto fail
echo Open comparison-test.csv in this folder to inspect the answers.
pause
exit /b 0
:fail
echo Benchmark stopped. Check the message above.
pause
exit /b 1
