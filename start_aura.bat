@echo off
title A.U.R.A - Assistente Universitario de Respostas Automatizadas

echo ========================================
echo   Iniciando A.U.R.A...
echo ========================================
echo.

echo [1/3] Ativando ambiente virtual...
call venv\Scripts\activate.bat

echo.
echo [2/3] Verificando Ollama...
ollama list >nul 2>&1
if errorlevel 1 (
    echo AVISO: Ollama nao esta rodando!
    echo Tentando iniciar Ollama...
    start /B ollama serve
    timeout /t 5 /nobreak >nul
)

echo.
echo [3/3] Iniciando servidor Flask...
echo.
echo Sistema disponivel em: http://localhost:5000
echo Pressione Ctrl+C para parar o servidor
echo.

cd backend
python app.py
