@echo off
echo ========================================
echo   A.U.R.A - Sistema de Instalacao
echo   Assistente Universitario de Respostas Automatizadas
echo ========================================
echo.

echo [1/6] Verificando Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERRO: Python nao encontrado!
    echo Por favor, instale Python 3.8+ de https://python.org
    pause
    exit /b 1
)
echo Python encontrado!

echo.
echo [2/6] Criando ambiente virtual...
python -m venv venv
if errorlevel 1 (
    echo ERRO: Falha ao criar ambiente virtual
    pause
    exit /b 1
)

echo.
echo [3/6] Ativando ambiente virtual...
call venv\Scripts\activate.bat

echo.
echo [4/6] Atualizando pip...
python -m pip install --upgrade pip

echo.
echo [5/6] Instalando dependencias Python...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERRO: Falha ao instalar dependencias
    pause
    exit /b 1
)

echo.
echo [6/6] Verificando instalacao do Ollama...
ollama --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo AVISO: Ollama nao encontrado!
    echo.
    echo Para instalar o Ollama:
    echo 1. Acesse: https://ollama.ai
    echo 2. Baixe e instale o Ollama para Windows
    echo 3. Execute: ollama pull llama3.2
    echo.
    echo Pressione qualquer tecla para continuar...
    pause >nul
) else (
    echo Ollama encontrado!
    echo.
    echo Baixando modelo LLaMA 3.2...
    ollama pull llama3.2
)

echo.
echo ========================================
echo   INSTALACAO CONCLUIDA!
echo ========================================
echo.
echo Para iniciar o sistema:
echo   1. Execute: start_aura.bat
echo   2. Acesse: http://localhost:5000
echo.
echo Pressione qualquer tecla para sair...
pause >nul
