@echo off
echo ========================================
echo    INSTALACAO MANUAL A.U.R.A SYSTEM
echo ========================================
echo.

echo [1/7] Verificando Python...
python --version
if %errorlevel% neq 0 (
    echo ERRO: Python nao encontrado. Instale Python 3.8+ primeiro.
    pause
    exit /b 1
)

echo [2/7] Atualizando pip, setuptools e wheel...
python -m pip install --upgrade pip setuptools wheel
if %errorlevel% neq 0 (
    echo ERRO: Falha ao atualizar pip/setuptools/wheel
    pause
    exit /b 1
)

echo [3/7] Criando ambiente virtual...
if exist venv rmdir /s /q venv
python -m venv venv
if %errorlevel% neq 0 (
    echo ERRO: Falha ao criar ambiente virtual
    pause
    exit /b 1
)

echo [4/7] Ativando ambiente virtual...
call venv\Scripts\activate.bat

echo [5/7] Atualizando pip no ambiente virtual...
python -m pip install --upgrade pip setuptools wheel

echo [6/7] Instalando dependencias uma por uma...
echo Instalando Flask...
pip install Flask==3.0.0
echo Instalando Flask-CORS...
pip install Flask-CORS==4.0.0
echo Instalando PyPDF2...
pip install PyPDF2==3.0.1
echo Instalando sentence-transformers...
pip install sentence-transformers==2.2.2
echo Instalando transformers...
pip install transformers==4.35.0
echo Instalando torch...
pip install torch==2.8.0
echo Instalando chromadb...
pip install chromadb==0.4.15
echo Instalando langchain...
pip install langchain==0.0.340
echo Instalando langchain-community...
pip install langchain-community==0.0.1
echo Instalando ollama...
pip install ollama==0.1.7
echo Instalando utilities...
pip install python-dotenv==1.0.0 requests==2.31.0 numpy==1.24.3 pandas==2.0.3
echo Instalando security...
pip install cryptography==41.0.7 bcrypt==4.0.1
echo Instalando Werkzeug...
pip install Werkzeug==3.0.1

echo [7/7] Verificando Ollama...
ollama --version
if %errorlevel% neq 0 (
    echo AVISO: Ollama nao encontrado. Instale de: https://ollama.ai
    echo Continuando sem Ollama...
) else (
    echo Baixando modelo LLaMA...
    ollama pull llama3.2
)

echo.
echo ========================================
echo     INSTALACAO CONCLUIDA COM SUCESSO!
echo ========================================
echo.
echo Para iniciar o sistema:
echo 1. Execute: start_aura.bat
echo 2. Acesse: http://localhost:5000
echo.
pause
