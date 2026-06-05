import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Loader2, Send, MessageCircle, Trash2 } from "lucide-react"
import type { Chat, ChatMessage } from "@/services/data-service"
import { createDataService } from "@/services"
import { firebaseApp } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const dataService = createDataService(firebaseApp)

function formatTimestamp(ts: number): string {
  if (!ts) return ""
  return new Date(ts).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function ChatView() {
  const { chatId } = useParams<{ chatId?: string }>()
  const navigate = useNavigate()
  const [chats, setChats] = useState<Chat[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [message, setMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const hasFetched = useRef(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const fetchChats = useCallback(async () => {
    setIsLoading(true)
    try {
      const data = await dataService.getChats()
      setChats(data)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true
      fetchChats()
    }
  }, [fetchChats])

  // Auto-open from URL
  useEffect(() => {
    if (chatId && chats.length > 0) {
      const chat = chats.find((c) => c.id === chatId)
      if (chat) setSelectedChat(chat)
    }
  }, [chatId, chats])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [selectedChat?.messages])

  function handleOpenChat(chat: Chat) {
    setSelectedChat(chat)
    navigate(`/chat/${chat.id}`, { replace: true })
  }

  function handleCloseChat() {
    setSelectedChat(null)
    navigate("/chat", { replace: true })
  }

  async function handleDeleteChat() {
    if (!selectedChat) return
    setIsDeleting(true)
    try {
      await dataService.deleteChat(selectedChat.id)
      setChats((prev) => prev.filter((c) => c.id !== selectedChat.id))
      handleCloseChat()
    } finally {
      setIsDeleting(false)
    }
  }

  async function handleSend() {
    if (!selectedChat || !message.trim()) return
    setIsSending(true)
    try {
      await dataService.sendChatMessage(selectedChat.id, message.trim())
      const newMsg: ChatMessage = { sender: "admin", text: message.trim(), timestamp: Date.now() }
      const updatedChat = { ...selectedChat, messages: [...selectedChat.messages, newMsg] }
      setSelectedChat(updatedChat)
      setChats((prev) => prev.map((c) => c.id === selectedChat.id ? updatedChat : c))
      setMessage("")
    } finally {
      setIsSending(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function getLastMessage(chat: Chat): string {
    if (chat.messages.length === 0) return "No messages"
    const last = chat.messages[chat.messages.length - 1]
    return `${last.sender === "admin" ? "You: " : ""}${last.text}`
  }

  function getLastTimestamp(chat: Chat): string {
    if (chat.messages.length === 0) return ""
    return formatTimestamp(chat.messages[chat.messages.length - 1].timestamp)
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Chat</h1>
        <div className="flex items-center justify-center gap-2 py-12">
          <Loader2 className="size-4 animate-spin" />
          <span>Loading chats...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Chat</h1>

      {chats.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground">
          No chats available
        </div>
      ) : (
        <div className="space-y-2">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => handleOpenChat(chat)}
              className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
            >
              <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                <MessageCircle className="size-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium font-mono">{chat.id}</p>
                <p className="text-xs text-muted-foreground truncate">{getLastMessage(chat)}</p>
              </div>
              <div className="text-xs text-muted-foreground shrink-0">
                {getLastTimestamp(chat)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chat Modal */}
      <Dialog open={!!selectedChat} onOpenChange={(open) => { if (!open) handleCloseChat() }}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="font-mono text-sm">Chat with {selectedChat?.id}</DialogTitle>
          </DialogHeader>
          {selectedChat && (
            <div className="flex flex-1 flex-col min-h-0">
              {/* Messages */}
              <div className="flex-1 overflow-y-auto space-y-3 py-3 max-h-[50vh]">
                {selectedChat.messages.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">No messages yet</p>
                ) : (
                  selectedChat.messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                          msg.sender === "admin"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        <p className={`text-[10px] mt-1 ${msg.sender === "admin" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                          {formatTimestamp(msg.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-2 pt-3 border-t">
                <Input
                  value={message}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message..."
                  disabled={isSending}
                />
                <Button
                  size="icon"
                  onClick={handleSend}
                  disabled={!message.trim() || isSending}
                >
                  {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                </Button>
              </div>

              {/* Delete */}
              {!showDeleteConfirm ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-destructive hover:text-destructive mt-2"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <Trash2 className="mr-1 size-3.5" />
                  Delete Entire Chat
                </Button>
              ) : (
                <div className="mt-2 rounded-lg border border-destructive/50 p-3 space-y-2">
                  <p className="text-sm">Are you sure you want to delete this entire chat? This cannot be undone.</p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={isDeleting}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={handleDeleteChat}
                      disabled={isDeleting}
                    >
                      {isDeleting && <Loader2 className="mr-1 size-3 animate-spin" />}
                      Confirm Delete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
