from flask import Flask, request, jsonify, render_template, send_from_directory
from flask_cors import CORS
import os
import json
import logging
from datetime import datetime
import uuid
from werkzeug.utils import secure_filename
import sqlite3
import hashlib
from pathlib import Path

# Importações para RAG e processamento de documentos
try:
    import PyPDF2
    import chromadb
    from sentence_transformers import SentenceTransformer
    import ollama
    from langchain.text_splitter import RecursiveCharacterTextSplitter
    from langchain.schema import Document
except ImportError as e:
    print(f"Aviso: Algumas dependências não estão instaladas: {e}")
    print("Execute: pip install -r requirements.txt")

app = Flask(__name__)
CORS(app)

# Configurações
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'aura-secret-key-2025')
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Configuração de logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Inicialização dos componentes RAG
class AURASystem:
    def __init__(self):
        self.embedding_model = None
        self.chroma_client = None
        self.collection = None
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            length_function=len,
        )
        self.init_database()
        self.init_rag_components()
    
    def init_database(self):
        """Inicializa o banco de dados SQLite para metadados"""
        os.makedirs('data', exist_ok=True)
        conn = sqlite3.connect('data/aura.db')
        cursor = conn.cursor()
        
        # Tabela para TCCs
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS tccs (
                id TEXT PRIMARY KEY,
                titulo TEXT NOT NULL,
                autor TEXT NOT NULL,
                orientador TEXT,
                ano INTEGER,
                resumo TEXT,
                palavras_chave TEXT,
                arquivo_path TEXT,
                data_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                hash_arquivo TEXT
            )
        ''')
        
        # Tabela para logs de consultas (LGPD compliance)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS consultas_log (
                id TEXT PRIMARY KEY,
                pergunta TEXT NOT NULL,
                resposta TEXT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                ip_hash TEXT,
                session_id TEXT
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def init_rag_components(self):
        """Inicializa componentes do sistema RAG"""
        try:
            # Modelo de embeddings
            self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
            
            # ChromaDB para armazenamento vetorial
            self.chroma_client = chromadb.PersistentClient(path="data/chroma_db")
            self.collection = self.chroma_client.get_or_create_collection(
                name="tccs_direito",
                metadata={"description": "TCCs do curso de Direito da FIB"}
            )
            
            logger.info("Componentes RAG inicializados com sucesso")
        except Exception as e:
            logger.error(f"Erro ao inicializar componentes RAG: {e}")
    
    def process_pdf(self, file_path):
        """Extrai texto de arquivo PDF"""
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
                return text
        except Exception as e:
            logger.error(f"Erro ao processar PDF: {e}")
            return None
    
    def add_document_to_vector_db(self, text, metadata):
        """Adiciona documento ao banco vetorial"""
        try:
            # Divide o texto em chunks
            documents = self.text_splitter.split_text(text)
            
            # Gera embeddings
            embeddings = self.embedding_model.encode(documents)
            
            # Adiciona ao ChromaDB
            ids = [f"{metadata['id']}_chunk_{i}" for i in range(len(documents))]
            
            self.collection.add(
                embeddings=embeddings.tolist(),
                documents=documents,
                metadatas=[metadata] * len(documents),
                ids=ids
            )
            
            logger.info(f"Documento {metadata['titulo']} adicionado ao banco vetorial")
            return True
        except Exception as e:
            logger.error(f"Erro ao adicionar documento ao banco vetorial: {e}")
            return False
    
    def search_similar_documents(self, query, n_results=5):
        """Busca documentos similares usando embeddings"""
        try:
            query_embedding = self.embedding_model.encode([query])
            
            results = self.collection.query(
                query_embeddings=query_embedding.tolist(),
                n_results=n_results
            )
            
            return results
        except Exception as e:
            logger.error(f"Erro na busca semântica: {e}")
            return None
    
    def generate_response_with_ollama(self, query, context_docs):
        """Gera resposta usando Ollama com contexto dos documentos"""
        try:
            # Prepara o contexto
            context = "\n\n".join([doc for doc in context_docs])
            
            # Prompt para o modelo
            prompt = f"""
            Você é o A.U.R.A (Assistente Universitário de Respostas Automatizadas), um chatbot especializado em auxiliar estudantes do curso de Direito da FIB (Faculdades Integradas de Bauru).

            Baseado nos seguintes documentos acadêmicos:
            {context}

            Pergunta do usuário: {query}

            Forneça uma resposta precisa, acadêmica e útil. Se a informação não estiver disponível nos documentos fornecidos, informe isso claramente. Sempre cite as fontes quando possível.
            """
            
            # Chama o Ollama
            response = ollama.chat(
                model='llama3.2',  # ou outro modelo disponível
                messages=[
                    {
                        'role': 'system',
                        'content': 'Você é um assistente acadêmico especializado em Direito, sempre preciso e respeitoso.'
                    },
                    {
                        'role': 'user',
                        'content': prompt
                    }
                ]
            )
            
            return response['message']['content']
        except Exception as e:
            logger.error(f"Erro ao gerar resposta com Ollama: {e}")
            return "Desculpe, ocorreu um erro ao processar sua pergunta. Tente novamente."

# Inicializa o sistema AURA
aura = AURASystem()

@app.route('/')
def index():
    """Página principal do sistema"""
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    """Endpoint principal do chat"""
    try:
        data = request.get_json()
        query = data.get('message', '').strip()
        
        if not query:
            return jsonify({'error': 'Mensagem vazia'}), 400
        
        # Busca documentos similares
        search_results = aura.search_similar_documents(query)
        
        if search_results and search_results['documents']:
            # Gera resposta com contexto
            context_docs = search_results['documents'][0]  # Primeiros resultados
            response = aura.generate_response_with_ollama(query, context_docs)
            
            # Log da consulta (hash do IP para LGPD)
            session_id = request.headers.get('X-Session-ID', str(uuid.uuid4()))
            ip_hash = hashlib.sha256(request.remote_addr.encode()).hexdigest()
            
            conn = sqlite3.connect('data/aura.db')
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO consultas_log (id, pergunta, resposta, ip_hash, session_id)
                VALUES (?, ?, ?, ?, ?)
            ''', (str(uuid.uuid4()), query, response, ip_hash, session_id))
            conn.commit()
            conn.close()
            
            return jsonify({
                'response': response,
                'sources': len(context_docs),
                'timestamp': datetime.now().isoformat()
            })
        else:
            return jsonify({
                'response': 'Desculpe, não encontrei informações relevantes para sua pergunta. Tente reformular ou fazer uma pergunta mais específica sobre TCCs de Direito.',
                'sources': 0,
                'timestamp': datetime.now().isoformat()
            })
            
    except Exception as e:
        logger.error(f"Erro no chat: {e}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@app.route('/api/upload-tcc', methods=['POST'])
def upload_tcc():
    """Upload de novos TCCs"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
        
        if not file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'Apenas arquivos PDF são aceitos'}), 400
        
        # Metadados do TCC
        titulo = request.form.get('titulo', '')
        autor = request.form.get('autor', '')
        orientador = request.form.get('orientador', '')
        ano = request.form.get('ano', datetime.now().year)
        resumo = request.form.get('resumo', '')
        palavras_chave = request.form.get('palavras_chave', '')
        
        if not titulo or not autor:
            return jsonify({'error': 'Título e autor são obrigatórios'}), 400
        
        # Salva o arquivo
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        # Calcula hash do arquivo
        with open(file_path, 'rb') as f:
            file_hash = hashlib.md5(f.read()).hexdigest()
        
        # Processa o PDF
        text_content = aura.process_pdf(file_path)
        if not text_content:
            os.remove(file_path)
            return jsonify({'error': 'Erro ao processar PDF'}), 400
        
        # Salva metadados no banco
        tcc_id = str(uuid.uuid4())
        conn = sqlite3.connect('data/aura.db')
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO tccs (id, titulo, autor, orientador, ano, resumo, palavras_chave, arquivo_path, hash_arquivo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (tcc_id, titulo, autor, orientador, ano, resumo, palavras_chave, file_path, file_hash))
        conn.commit()
        conn.close()
        
        # Adiciona ao banco vetorial
        metadata = {
            'id': tcc_id,
            'titulo': titulo,
            'autor': autor,
            'orientador': orientador,
            'ano': ano,
            'tipo': 'TCC'
        }
        
        success = aura.add_document_to_vector_db(text_content, metadata)
        
        if success:
            return jsonify({
                'message': 'TCC adicionado com sucesso',
                'id': tcc_id
            })
        else:
            return jsonify({'error': 'Erro ao indexar documento'}), 500
            
    except Exception as e:
        logger.error(f"Erro no upload: {e}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@app.route('/api/tccs', methods=['GET'])
def list_tccs():
    """Lista todos os TCCs cadastrados"""
    try:
        conn = sqlite3.connect('data/aura.db')
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, titulo, autor, orientador, ano, resumo, palavras_chave, data_upload
            FROM tccs ORDER BY data_upload DESC
        ''')
        
        tccs = []
        for row in cursor.fetchall():
            tccs.append({
                'id': row[0],
                'titulo': row[1],
                'autor': row[2],
                'orientador': row[3],
                'ano': row[4],
                'resumo': row[5],
                'palavras_chave': row[6],
                'data_upload': row[7]
            })
        
        conn.close()
        return jsonify(tccs)
        
    except Exception as e:
        logger.error(f"Erro ao listar TCCs: {e}")
        return jsonify({'error': 'Erro interno do servidor'}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Endpoint de verificação de saúde do sistema"""
    try:
        # Verifica componentes essenciais
        status = {
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'components': {
                'database': 'ok',
                'vector_db': 'ok' if aura.collection else 'error',
                'embedding_model': 'ok' if aura.embedding_model else 'error',
                'ollama': 'checking'
            }
        }
        
        # Testa Ollama
        try:
            ollama.list()
            status['components']['ollama'] = 'ok'
        except:
            status['components']['ollama'] = 'error'
        
        return jsonify(status)
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
