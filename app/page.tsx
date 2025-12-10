'use client'

import { useState, useEffect } from 'react'
import {
  Mail,
  Plus,
  Search,
  Users,
  Send,
  X,
  Loader,
  ChevronLeft,
  Reply,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'

const AGENT_ID = '6939a8e7f19793d135c91c19'

interface Email {
  id: string
  sender: string
  senderEmail: string
  subject: string
  preview: string
  timestamp: string
  unread: boolean
  body?: string
  threadId?: string
}

interface Contact {
  id: string
  name: string
  email: string
}

interface SmartReplyOption {
  id: string
  text: string
  type: 'concise' | 'detailed' | 'formal'
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('inbox')
  const [emails, setEmails] = useState<Email[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [composeData, setComposeData] = useState({
    recipient: '',
    subject: '',
    body: '',
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [smartReplies, setSmartReplies] = useState<SmartReplyOption[]>([])
  const [isReplyMode, setIsReplyMode] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [showMessage, setShowMessage] = useState(false)
  const [chatMessages, setChatMessages] = useState<
    Array<{ role: 'user' | 'assistant'; content: string }>
  >([])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)

  // Fetch initial emails
  useEffect(() => {
    fetchEmails()
  }, [])

  const fetchEmails = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message:
            'Fetch my recent emails from inbox. Return them as a JSON array with fields: id, sender, senderEmail, subject, preview, timestamp, unread.',
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      if (data.success && data.response) {
        let emailList: Email[] = []

        if (Array.isArray(data.response)) {
          emailList = data.response.map((email: any, idx: number) => ({
            id: email.id || `email_${idx}`,
            sender: email.sender || 'Unknown',
            senderEmail: email.senderEmail || '',
            subject: email.subject || 'No subject',
            preview: email.preview || email.body?.substring(0, 100) || '',
            timestamp: email.timestamp || new Date().toISOString(),
            unread: email.unread ?? false,
          }))
        } else if (
          typeof data.response === 'object' &&
          data.response.emails &&
          Array.isArray(data.response.emails)
        ) {
          emailList = data.response.emails.map((email: any, idx: number) => ({
            id: email.id || `email_${idx}`,
            sender: email.sender || 'Unknown',
            senderEmail: email.senderEmail || '',
            subject: email.subject || 'No subject',
            preview: email.preview || email.body?.substring(0, 100) || '',
            timestamp: email.timestamp || new Date().toISOString(),
            unread: email.unread ?? false,
          }))
        } else {
          emailList = generateSampleEmails()
        }

        setEmails(emailList)
      } else {
        setEmails(generateSampleEmails())
      }
    } catch (error) {
      console.error('Error fetching emails:', error)
      setEmails(generateSampleEmails())
    } finally {
      setLoading(false)
    }
  }

  const generateSampleEmails = (): Email[] => [
    {
      id: '1',
      sender: 'John Smith',
      senderEmail: 'john@example.com',
      subject: 'Project Update - Q1 Planning',
      preview: 'Hi, I wanted to follow up on the Q1 planning meeting scheduled for next week...',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      unread: true,
      body: 'Hi, I wanted to follow up on the Q1 planning meeting scheduled for next week. Could you please review the attached agenda and let me know if you have any questions or suggestions?',
    },
    {
      id: '2',
      sender: 'Sarah Johnson',
      senderEmail: 'sarah@example.com',
      subject: 'Meeting Notes from Today',
      preview: 'Attached are the notes from our morning standup. Key points: deployment ready...',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      unread: false,
      body: 'Attached are the notes from our morning standup. Key points: deployment ready for Wednesday, all tests passing, team celebration planned.',
    },
    {
      id: '3',
      sender: 'Mike Chen',
      senderEmail: 'mike@example.com',
      subject: 'Design Review Feedback',
      preview: 'Great work on the new dashboard design! Here are my initial thoughts...',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      unread: false,
      body: 'Great work on the new dashboard design! Here are my initial thoughts: The color scheme is excellent, navigation is intuitive. One suggestion: consider accessibility for color-blind users.',
    },
    {
      id: '4',
      sender: 'Emma Davis',
      senderEmail: 'emma@example.com',
      subject: 'Client Presentation Scheduled',
      preview: 'I have scheduled the client presentation for Friday at 2 PM. Will you be available?',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      unread: false,
      body: 'I have scheduled the client presentation for Friday at 2 PM. Will you be available? Let me know ASAP so I can finalize the slides.',
    },
  ]

  const fetchContacts = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message:
            'Fetch all contacts from Gmail. Return them as a JSON array with fields: id, name, email.',
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      if (data.success && data.response) {
        let contactList: Contact[] = []

        if (Array.isArray(data.response)) {
          contactList = data.response.map((contact: any, idx: number) => ({
            id: contact.id || `contact_${idx}`,
            name: contact.name || 'Unknown',
            email: contact.email || '',
          }))
        } else if (
          typeof data.response === 'object' &&
          data.response.contacts &&
          Array.isArray(data.response.contacts)
        ) {
          contactList = data.response.contacts.map((contact: any, idx: number) => ({
            id: contact.id || `contact_${idx}`,
            name: contact.name || 'Unknown',
            email: contact.email || '',
          }))
        } else {
          contactList = generateSampleContacts()
        }

        setContacts(contactList)
      } else {
        setContacts(generateSampleContacts())
      }
    } catch (error) {
      console.error('Error fetching contacts:', error)
      setContacts(generateSampleContacts())
    } finally {
      setLoading(false)
    }
  }

  const generateSampleContacts = (): Contact[] => [
    { id: '1', name: 'John Smith', email: 'john@example.com' },
    { id: '2', name: 'Sarah Johnson', email: 'sarah@example.com' },
    { id: '3', name: 'Mike Chen', email: 'mike@example.com' },
    { id: '4', name: 'Emma Davis', email: 'emma@example.com' },
    { id: '5', name: 'Alex Rodriguez', email: 'alex@example.com' },
    { id: '6', name: 'Lisa Wong', email: 'lisa@example.com' },
  ]

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchEmails()
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Search my emails for: "${searchQuery}". Return results as JSON array with id, sender, subject, preview, timestamp.`,
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      if (data.success && data.response) {
        let emailList: Email[] = []

        if (Array.isArray(data.response)) {
          emailList = data.response.map((email: any, idx: number) => ({
            id: email.id || `email_${idx}`,
            sender: email.sender || 'Unknown',
            senderEmail: email.senderEmail || '',
            subject: email.subject || 'No subject',
            preview: email.preview || '',
            timestamp: email.timestamp || new Date().toISOString(),
            unread: false,
          }))
        } else {
          emailList = emails
        }

        setEmails(emailList)
      }
    } catch (error) {
      console.error('Error searching emails:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompose = async () => {
    if (!composeData.recipient || !composeData.subject || !composeData.body) {
      setMessage('Please fill in all fields')
      setShowMessage(true)
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Send email to ${composeData.recipient} with subject "${composeData.subject}" and body: "${composeData.body}"`,
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      if (data.success) {
        setMessage('Email sent successfully')
        setShowMessage(true)
        setIsComposeOpen(false)
        setComposeData({ recipient: '', subject: '', body: '' })
        await fetchEmails()
      } else {
        setMessage('Failed to send email')
        setShowMessage(true)
      }
    } catch (error) {
      console.error('Error sending email:', error)
      setMessage('Error sending email')
      setShowMessage(true)
    } finally {
      setLoading(false)
    }
  }

  const handleSmartReply = async () => {
    if (!selectedEmail) return

    setLoading(true)
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Generate 3 smart reply options for this email from ${selectedEmail.sender}: "${selectedEmail.body || selectedEmail.preview}". Return as JSON array with id, text, and type (concise/detailed/formal).`,
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      if (data.success && data.response) {
        let replies: SmartReplyOption[] = []

        if (Array.isArray(data.response)) {
          replies = data.response
            .slice(0, 3)
            .map((reply: any, idx: number) => ({
              id: reply.id || `reply_${idx}`,
              text: reply.text || '',
              type: reply.type || 'concise',
            }))
        } else {
          replies = [
            {
              id: '1',
              text: 'Thank you for your email. I will review and get back to you soon.',
              type: 'concise',
            },
            {
              id: '2',
              text: 'Thank you for sending this over. I appreciate your detailed explanation and will carefully review all the points you mentioned. I will provide comprehensive feedback by end of day.',
              type: 'detailed',
            },
            {
              id: '3',
              text: 'Dear ' +
                selectedEmail.sender +
                ',\n\nThank you for your professional correspondence. Your input is valued and will be given due consideration. I look forward to our continued collaboration.',
              type: 'formal',
            },
          ]
        }

        setSmartReplies(replies)
        setIsReplyMode(true)
      }
    } catch (error) {
      console.error('Error generating smart replies:', error)
      setSmartReplies([
        {
          id: '1',
          text: 'Thank you for your email. I will review and get back to you soon.',
          type: 'concise',
        },
        {
          id: '2',
          text: 'Thank you for sending this over. I appreciate your detailed explanation.',
          type: 'detailed',
        },
        {
          id: '3',
          text: 'Dear ' +
            selectedEmail.sender +
            ', Thank you for your message. I look forward to our continued collaboration.',
          type: 'formal',
        },
      ])
      setIsReplyMode(true)
    } finally {
      setLoading(false)
    }
  }

  const handleSendReply = async () => {
    if (!selectedEmail || !replyText) {
      setMessage('Please write a reply')
      setShowMessage(true)
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Reply to email from ${selectedEmail.senderEmail} with: "${replyText}"`,
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      if (data.success) {
        setMessage('Reply sent successfully')
        setShowMessage(true)
        setIsReplyMode(false)
        setReplyText('')
        setSelectedEmail(null)
      } else {
        setMessage('Failed to send reply')
        setShowMessage(true)
      }
    } catch (error) {
      console.error('Error sending reply:', error)
      setMessage('Error sending reply')
      setShowMessage(true)
    } finally {
      setLoading(false)
    }
  }

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    setChatMessages([...chatMessages, { role: 'user', content: chatInput }])
    setChatLoading(true)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: chatInput,
          agent_id: AGENT_ID,
        }),
      })
      const data = await res.json()

      const response =
        data.response?.result ||
        data.response?.message ||
        (typeof data.response === 'string' ? data.response : null) ||
        data.raw_response ||
        'I could not process your request'

      setChatMessages((prev) => [...prev, { role: 'assistant', content: response }])
    } catch (error) {
      console.error('Error in chat:', error)
      setChatMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Error processing your request' },
      ])
    } finally {
      setChatInput('')
      setChatLoading(false)
    }
  }

  const handleSelectContact = (contact: Contact) => {
    setComposeData({ ...composeData, recipient: contact.email })
    setIsComposeOpen(true)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Gmail Assistant</h1>
        </div>
        <Button
          onClick={() => setIsComposeOpen(true)}
          className="bg-red-500 hover:bg-red-600 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Compose New
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {selectedEmail && !isReplyMode ? (
            // Email Detail View
            <div className="p-6 max-w-4xl mx-auto">
              <Button
                variant="ghost"
                onClick={() => setSelectedEmail(null)}
                className="mb-6"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Back to Inbox
              </Button>

              <Card className="border border-gray-200">
                <CardHeader className="border-b border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl text-gray-900">
                        {selectedEmail.subject}
                      </CardTitle>
                      <p className="text-sm text-gray-600 mt-2">
                        From: {selectedEmail.sender} ({selectedEmail.senderEmail})
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(selectedEmail.timestamp).toLocaleString()}
                      </p>
                    </div>
                    {selectedEmail.unread && (
                      <Badge variant="default">Unread</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                    {selectedEmail.body || selectedEmail.preview}
                  </div>

                  {/* Smart Reply Section */}
                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-4">Smart Replies</h3>
                    {!isReplyMode ? (
                      <Button
                        onClick={handleSmartReply}
                        className="bg-red-500 hover:bg-red-600 text-white"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader className="w-4 h-4 mr-2 animate-spin" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Reply className="w-4 h-4 mr-2" />
                            Generate Smart Replies
                          </>
                        )}
                      </Button>
                    ) : (
                      <div className="space-y-3">
                        {smartReplies.map((reply) => (
                          <button
                            key={reply.id}
                            onClick={() => setReplyText(reply.text)}
                            className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-all"
                          >
                            <p className="text-xs font-semibold text-red-500 mb-2">
                              {reply.type.toUpperCase()}
                            </p>
                            <p className="text-sm text-gray-700">{reply.text}</p>
                          </button>
                        ))}

                        {replyText && (
                          <div className="mt-4">
                            <Textarea
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Edit your reply..."
                              className="border border-gray-200 rounded-lg"
                              rows={4}
                            />
                            <div className="flex gap-2 mt-4">
                              <Button
                                onClick={handleSendReply}
                                className="bg-red-500 hover:bg-red-600 text-white"
                                disabled={loading}
                              >
                                {loading ? (
                                  <>
                                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                                    Sending...
                                  </>
                                ) : (
                                  <>
                                    <Send className="w-4 h-4 mr-2" />
                                    Send Reply
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setIsReplyMode(false)
                                  setReplyText('')
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            // Main Inbox/Contacts/Search View
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full">
              <TabsList className="w-full rounded-none border-b border-gray-200 bg-white px-6 py-0">
                <TabsTrigger value="inbox">Inbox</TabsTrigger>
                <TabsTrigger
                  value="contacts"
                  onClick={() => contacts.length === 0 && fetchContacts()}
                >
                  Contacts
                </TabsTrigger>
              </TabsList>

              <TabsContent value="inbox" className="p-6 m-0">
                {/* Search Bar */}
                <div className="mb-6 flex gap-2">
                  <div className="flex-1 relative">
                    <Input
                      placeholder="Search emails..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-10 border border-gray-200 focus:border-red-500"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                  <Button
                    onClick={handleSearch}
                    variant="outline"
                    className="border border-gray-200"
                  >
                    Search
                  </Button>
                  <Button
                    onClick={fetchEmails}
                    variant="outline"
                    className="border border-gray-200"
                  >
                    Refresh
                  </Button>
                </div>

                {/* Email List */}
                {loading && emails.length === 0 ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader className="w-6 h-6 animate-spin text-red-500" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    {emails.map((email) => (
                      <button
                        key={email.id}
                        onClick={() => setSelectedEmail(email)}
                        className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-red-500 hover:bg-red-50 transition-all"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p
                              className={`font-semibold text-gray-900 ${
                                email.unread ? 'font-bold' : ''
                              }`}
                            >
                              {email.sender}
                            </p>
                            <p className="text-sm text-gray-600">{email.subject}</p>
                          </div>
                          {email.unread && (
                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {email.preview}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(email.timestamp).toLocaleString()}
                        </p>
                      </button>
                    ))}

                    {emails.length === 0 && (
                      <div className="text-center py-12">
                        <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No emails found</p>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="contacts" className="p-6 m-0">
                {/* Contacts Grid */}
                {contacts.length === 0 ? (
                  <div className="flex justify-center items-center py-12">
                    <Loader className="w-6 h-6 animate-spin text-red-500" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {contacts.map((contact) => (
                      <Card key={contact.id} className="border border-gray-200">
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <Users className="w-6 h-6 text-red-500" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-900 truncate">
                                {contact.name}
                              </p>
                              <p className="text-sm text-gray-600 truncate">
                                {contact.email}
                              </p>
                            </div>
                          </div>
                          <Button
                            onClick={() => handleSelectContact(contact)}
                            className="w-full mt-4 bg-red-500 hover:bg-red-600 text-white"
                            size="sm"
                          >
                            Compose
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>

        {/* AI Chat Panel */}
        <div className="w-80 border-l border-gray-200 bg-white flex flex-col">
          <div className="border-b border-gray-200 px-4 py-4">
            <h3 className="font-semibold text-gray-900">AI Assistant</h3>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                  <Loader className="w-4 h-4 animate-spin" />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleChatSubmit}
            className="border-t border-gray-200 px-4 py-4 flex gap-2"
          >
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask anything..."
              className="border border-gray-200 focus:border-red-500"
              disabled={chatLoading}
            />
            <Button
              type="submit"
              className="bg-red-500 hover:bg-red-600 text-white"
              disabled={chatLoading || !chatInput.trim()}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* Compose Modal */}
      <Dialog open={isComposeOpen} onOpenChange={setIsComposeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-gray-900">Compose Email</DialogTitle>
            <DialogDescription>Write and send a new email</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Recipient
              </label>
              <Input
                type="email"
                placeholder="recipient@example.com"
                value={composeData.recipient}
                onChange={(e) =>
                  setComposeData({ ...composeData, recipient: e.target.value })
                }
                className="border border-gray-200 focus:border-red-500"
              />
              {contacts.length > 0 && (
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {contacts
                    .filter((c) =>
                      c.name
                        .toLowerCase()
                        .includes(
                          composeData.recipient.toLowerCase()
                        )
                    )
                    .map((contact) => (
                      <button
                        key={contact.id}
                        type="button"
                        onClick={() =>
                          setComposeData({
                            ...composeData,
                            recipient: contact.email,
                          })
                        }
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                      >
                        {contact.name} ({contact.email})
                      </button>
                    ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Subject
              </label>
              <Input
                placeholder="Email subject"
                value={composeData.subject}
                onChange={(e) =>
                  setComposeData({ ...composeData, subject: e.target.value })
                }
                className="border border-gray-200 focus:border-red-500"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">
                Message
              </label>
              <Textarea
                placeholder="Write your email body..."
                value={composeData.body}
                onChange={(e) =>
                  setComposeData({ ...composeData, body: e.target.value })
                }
                rows={6}
                className="border border-gray-200 focus:border-red-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleCompose}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsComposeOpen(false)}
                className="border border-gray-200"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Message Alert */}
      {showMessage && (
        <Alert className="fixed bottom-4 right-4 w-96 bg-gray-100 border border-gray-200 text-gray-900">
          <AlertDescription className="flex items-center justify-between">
            <span>{message}</span>
            <button
              onClick={() => setShowMessage(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
