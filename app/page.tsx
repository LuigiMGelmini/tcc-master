"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Upload, Send, Bot, User, BookOpen, Search, Shield, List } from "lucide-react"

interface Message {
  id: number
  type: "user" | "bot"
  content: string
  sources?: number
  timestamp: Date
}

interface TCC {
  id: string
  titulo: string
  autor: string
  orientador?: string
  ano: number
  resumo?: string
  palavras_chave?: string
  data_upload: string
}

interface UploadForm {
  titulo: string
  autor: string
  orientador: string
  ano: number
  resumo: string
  palavras_chave: string
  file: File | null
}

export default function AURAPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [currentMessage, setCurrentMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showTccList, setShowTccList] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [tccList, setTccList] = useState<TCC[]>([])
  const [uploadForm, setUploadForm] = useState<UploadForm>({
    titulo: "",
    autor: "",
    orientador: "",
    ano: new Date().getFullYear(),
    resumo: "",
    palavras_chave: "",
    file: null,
  })

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    loadTccs()
  }, [])

  const getSessionId = () => {
    let sessionId = localStorage.getItem("aura-session-id")
    if (!sessionId) {
      sessionId = "session-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9)
      localStorage.setItem("aura-session-id", sessionId)
    }
    return sessionId
  }

  const sendMessage = async () => {
    if (!currentMessage.trim()) return

    const userMessage: Message = {
      id: Date.now(),
      type: "user",
      content: currentMessage,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const messageToSend = currentMessage
    setCurrentMessage("")
    setIsTyping(true)

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Session-ID": getSessionId(),
        },
        body: JSON.stringify({ message: messageToSend }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            type: "bot",
            content: data.response,
            sources: data.sources || 0,
            timestamp: new Date(),
          },
        ])
      } else {
        throw new Error(data.error || "Erro na resposta")
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "bot",
          content: "Desculpe, ocorreu um erro. Verifique se o servidor está rodando.",
          sources: 0,
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const uploadTcc = async () => {
    if (!uploadForm.titulo || !uploadForm.autor || !uploadForm.file) {
      alert("Preencha os campos obrigatórios")
      return
    }

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", uploadForm.file)
      formData.append("titulo", uploadForm.titulo)
      formData.append("autor", uploadForm.autor)
      formData.append("orientador", uploadForm.orientador)
      formData.append("ano", uploadForm.ano.toString())
      formData.append("resumo", uploadForm.resumo)
      formData.append("palavras_chave", uploadForm.palavras_chave)

      const response = await fetch("http://localhost:5000/api/upload-tcc", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (response.ok) {
        alert("TCC adicionado com sucesso!")
        setShowUploadModal(false)
        resetUploadForm()
        loadTccs()
      } else {
        throw new Error(data.error || "Erro no upload")
      }
    } catch (error) {
      alert("Erro ao adicionar TCC: " + (error as Error).message)
    } finally {
      setUploading(false)
    }
  }

  const loadTccs = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/tccs")
      if (response.ok) {
        const data = await response.json()
        setTccList(data)
      }
    } catch (error) {
      console.error("Erro ao carregar TCCs:", error)
    }
  }

  const resetUploadForm = () => {
    setUploadForm({
      titulo: "",
      autor: "",
      orientador: "",
      ano: new Date().getFullYear(),
      resumo: "",
      palavras_chave: "",
      file: null,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-700 p-3 rounded-full">
                <Bot className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">A.U.R.A</h1>
                <p className="text-blue-200 text-sm">Assistente Universitário de Respostas Automatizadas</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Dialog open={showUploadModal} onOpenChange={setShowUploadModal}>
                <DialogTrigger asChild>
                  <Button variant="secondary" className="bg-blue-700 hover:bg-blue-600">
                    <Upload className="w-4 h-4 mr-2" />
                    Adicionar TCC
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Adicionar Novo TCC</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="titulo">Título *</Label>
                      <Input
                        id="titulo"
                        value={uploadForm.titulo}
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, titulo: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="autor">Autor *</Label>
                      <Input
                        id="autor"
                        value={uploadForm.autor}
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, autor: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="orientador">Orientador</Label>
                      <Input
                        id="orientador"
                        value={uploadForm.orientador}
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, orientador: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="ano">Ano</Label>
                      <Input
                        id="ano"
                        type="number"
                        min="2000"
                        max="2030"
                        value={uploadForm.ano}
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, ano: Number.parseInt(e.target.value) }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="resumo">Resumo</Label>
                      <Textarea
                        id="resumo"
                        value={uploadForm.resumo}
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, resumo: e.target.value }))}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="palavras_chave">Palavras-chave</Label>
                      <Input
                        id="palavras_chave"
                        placeholder="Separadas por vírgula"
                        value={uploadForm.palavras_chave}
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, palavras_chave: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="file">Arquivo PDF *</Label>
                      <Input
                        id="file"
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setUploadForm((prev) => ({ ...prev, file: e.target.files?.[0] || null }))}
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button variant="outline" onClick={() => setShowUploadModal(false)}>
                        Cancelar
                      </Button>
                      <Button onClick={uploadTcc} disabled={uploading}>
                        {uploading ? "Processando..." : "Adicionar"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showTccList} onOpenChange={setShowTccList}>
                <DialogTrigger asChild>
                  <Button variant="secondary" className="bg-blue-700 hover:bg-blue-600">
                    <List className="w-4 h-4 mr-2" />
                    Ver TCCs
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-96 overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>TCCs Cadastrados</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    {tccList.length > 0 ? (
                      tccList.map((tcc) => (
                        <Card key={tcc.id}>
                          <CardHeader>
                            <CardTitle className="text-lg">{tcc.titulo}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid md:grid-cols-2 gap-2 text-sm text-gray-600 mb-2">
                              <p>
                                <strong>Autor:</strong> {tcc.autor}
                              </p>
                              <p>
                                <strong>Ano:</strong> {tcc.ano}
                              </p>
                              {tcc.orientador && (
                                <p>
                                  <strong>Orientador:</strong> {tcc.orientador}
                                </p>
                              )}
                              <p>
                                <strong>Data:</strong> {new Date(tcc.data_upload).toLocaleDateString("pt-BR")}
                              </p>
                            </div>
                            {tcc.resumo && <p className="text-sm mb-2">{tcc.resumo}</p>}
                            {tcc.palavras_chave && (
                              <div className="flex flex-wrap gap-1">
                                {tcc.palavras_chave.split(",").map((palavra, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {palavra.trim()}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                        <p>Nenhum TCC cadastrado ainda.</p>
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Welcome Section */}
        {messages.length === 0 && (
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="bg-blue-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Bot className="w-10 h-10 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Bem-vindo ao A.U.R.A!</h2>
                <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                  Sou seu assistente especializado em TCCs do curso de Direito da FIB. Posso ajudar você a encontrar
                  informações, referências e orientações baseadas nos trabalhos acadêmicos da nossa instituição.
                </p>
                <div className="grid md:grid-cols-3 gap-4 text-left">
                  <Card>
                    <CardContent className="p-4">
                      <Search className="w-6 h-6 text-blue-600 mb-2" />
                      <h3 className="font-semibold mb-2">Busca Inteligente</h3>
                      <p className="text-sm text-gray-600">Encontre TCCs por tema, autor ou palavras-chave</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <BookOpen className="w-6 h-6 text-blue-600 mb-2" />
                      <h3 className="font-semibold mb-2">Referências Acadêmicas</h3>
                      <p className="text-sm text-gray-600">Acesse trabalhos anteriores para sua pesquisa</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <Shield className="w-6 h-6 text-blue-600 mb-2" />
                      <h3 className="font-semibold mb-2">Segurança LGPD</h3>
                      <p className="text-sm text-gray-600">Seus dados são protegidos conforme a legislação</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Chat Container */}
        <Card>
          <CardContent className="p-0">
            {/* Messages Area */}
            <div className="h-96 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.type === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.type === "bot" && <Bot className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />}
                      {message.type === "user" && <User className="w-4 h-4 text-white mt-1 flex-shrink-0" />}
                      <div className="flex-1">
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        {message.sources && message.sources > 0 && (
                          <div className="text-xs mt-2 opacity-75">
                            <BookOpen className="w-3 h-3 inline mr-1" />
                            {message.sources} fonte(s) consultada(s)
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-800 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Bot className="w-4 h-4 text-blue-600" />
                      <div className="animate-pulse">A.U.R.A está pensando...</div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="border-t p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  sendMessage()
                }}
                className="flex space-x-2"
              >
                <Input
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  disabled={isTyping}
                  placeholder="Digite sua pergunta sobre TCCs de Direito..."
                  className="flex-1"
                />
                <Button type="submit" disabled={isTyping || !currentMessage.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
