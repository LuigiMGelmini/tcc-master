# A.U.R.A - Assistente Universitário de Respostas Automatizadas

Sistema de chatbot acadêmico desenvolvido para as Faculdades Integradas de Bauru (FIB), especializado em consulta semântica de TCCs do curso de Direito.

## 🎯 Funcionalidades

- **Busca Semântica Inteligente**: Encontre TCCs por tema, conteúdo ou palavras-chave
- **Interface Conversacional**: Chat intuitivo e responsivo
- **Upload de TCCs**: Adicione novos trabalhos ao sistema
- **Conformidade LGPD**: Proteção de dados pessoais
- **Processamento Local**: Execução com Ollama para maior privacidade
- **Arquitetura RAG**: Recuperação Aumentada por Geração para respostas precisas

## 🛠️ Tecnologias Utilizadas

### Backend
- **Flask**: Framework web Python
- **Ollama**: Execução local de LLMs
- **LangChain**: Framework para aplicações com LLM
- **ChromaDB**: Banco de dados vetorial
- **SentenceTransformers**: Geração de embeddings
- **PyPDF2**: Processamento de arquivos PDF
- **SQLite**: Banco de dados para metadados

### Frontend
- **Next.js 14**: Framework React
- **TypeScript**: Tipagem estática
- **Tailwind CSS**: Estilização
- **Shadcn/ui**: Componentes de interface
- **Lucide React**: Ícones

## 📋 Pré-requisitos

- **Python 3.8+**
- **Node.js 18+**
- **Ollama** (para execução local do LLM)
- **Git**

## 🚀 Instalação Automática (Windows)

### Opção 1: Instalação Completa
\`\`\`bash
# Clone o repositório
git clone <url-do-repositorio>
cd aura-system

# Execute o instalador automático
install.bat
\`\`\`

### Opção 2: Instalação Manual

#### 1. Configurar Backend
\`\`\`bash
# Criar ambiente virtual Python
python -m venv venv
venv\Scripts\activate

# Instalar dependências
pip install -r requirements.txt
\`\`\`

#### 2. Instalar Ollama
\`\`\`bash
# Baixar de https://ollama.ai
# Após instalação, baixar modelo:
ollama pull llama3.2
\`\`\`

#### 3. Configurar Frontend (Opcional)
\`\`\`bash
# Instalar dependências Node.js
npm install

# Executar em modo desenvolvimento
npm run dev
\`\`\`

## ▶️ Execução

### Inicialização Automática
\`\`\`bash
# Execute o script de inicialização
start_aura.bat
\`\`\`

### Inicialização Manual
\`\`\`bash
# Terminal 1: Ativar ambiente e iniciar backend
venv\Scripts\activate
cd backend
python app.py

# Terminal 2 (opcional): Iniciar frontend Next.js
npm run dev
\`\`\`

## 🌐 Acesso ao Sistema

- **Interface Principal**: http://localhost:5000
- **Frontend Next.js**: http://localhost:3000 (se executado)
- **API Backend**: http://localhost:5000/api/

## 📚 Como Usar

### 1. Adicionar TCCs
1. Clique em "Adicionar TCC" no cabeçalho
2. Preencha os metadados (título, autor, orientador, etc.)
3. Faça upload do arquivo PDF
4. O sistema processará e indexará automaticamente

### 2. Fazer Consultas
1. Digite sua pergunta no chat
2. O sistema buscará nos TCCs cadastrados
3. Receba respostas contextualizadas com fontes

### 3. Visualizar TCCs
1. Clique em "Ver TCCs" para listar todos os trabalhos
2. Visualize metadados e informações dos documentos

## 🔧 Configuração Avançada

### Variáveis de Ambiente
Crie um arquivo `.env` no diretório `backend/`:

\`\`\`env
SECRET_KEY=sua-chave-secreta-aqui
OLLAMA_HOST=http://localhost:11434
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=16777216
\`\`\`

### Modelos Ollama Suportados
- `llama3.2` (recomendado)
- `mistral`
- `phi3`
- `codellama`

Para trocar o modelo, edite `backend/app.py`:
\`\`\`python
response = ollama.chat(
    model='seu-modelo-aqui',  # Altere aqui
    messages=[...]
)
\`\`\`

## 🔒 Segurança e LGPD

O sistema implementa as seguintes medidas de segurança:

- **Hash de IPs**: Endereços IP são hasheados antes do armazenamento
- **Anonimização**: Dados pessoais são protegidos
- **Logs Auditáveis**: Todas as consultas são registradas para auditoria
- **Execução Local**: Processamento sem envio de dados para terceiros
- **Criptografia**: Arquivos sensíveis são criptografados

## 📊 Estrutura do Projeto

\`\`\`
aura-system/
├── backend/
│   ├── app.py              # Aplicação Flask principal
│   ├── templates/
│   │   └── index.html      # Interface web
│   └── requirements.txt    # Dependências Python
├── app/
│   ├── page.tsx           # Página principal Next.js
│   ├── layout.tsx         # Layout da aplicação
│   └── globals.css        # Estilos globais
├── components/            # Componentes React
├── data/                  # Banco de dados e arquivos
├── uploads/               # TCCs enviados
├── install.bat           # Script de instalação
├── start_aura.bat        # Script de inicialização
└── README.md             # Este arquivo
\`\`\`

## 🐛 Solução de Problemas

### Erro: "Ollama não encontrado"
\`\`\`bash
# Instalar Ollama de https://ollama.ai
# Verificar se está no PATH do sistema
ollama --version
\`\`\`

### Erro: "Modelo não encontrado"
\`\`\`bash
# Baixar modelo necessário
ollama pull llama3.2
\`\`\`

### Erro: "Porta 5000 em uso"
\`\`\`bash
# Alterar porta no app.py
app.run(debug=True, host='0.0.0.0', port=5001)
\`\`\`

### Erro: "Dependências não instaladas"
\`\`\`bash
# Reinstalar dependências
pip install -r requirements.txt --force-reinstall
\`\`\`

## 📈 Monitoramento

### Verificar Status do Sistema
\`\`\`bash
# Endpoint de saúde
curl http://localhost:5000/api/health
\`\`\`

### Logs do Sistema
- Logs do Flask: Console do terminal
- Logs do Ollama: `ollama logs`
- Logs de consultas: Banco de dados SQLite

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👥 Autores

- **Caio Moreira Menoia**
- **Luigi Mortágua Gelmini**
- **João Pedro de Arruda Almeida**

**Orientador**: Prof. Me. Ronaldo César Dametto

**Instituição**: Faculdades Integradas de Bauru (FIB)

## 📞 Suporte

Para suporte técnico ou dúvidas:
- Email: suporte@fib.br
- Documentação: [Wiki do Projeto]
- Issues: [GitHub Issues]

---

**A.U.R.A** - Transformando a experiência acadêmica através da Inteligência Artificial 🤖📚
"# TCC-MASTER" 
"# TCC-MASTER" 
