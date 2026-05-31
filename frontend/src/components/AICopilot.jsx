import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Minimize2, Maximize2 } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AICopilot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState('gpt-5.2');
  const messagesEndRef = useRef(null);
  const sessionId = useRef(`session-${Date.now()}`);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { id: `u-${Date.now()}-${Math.random()}`, role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        session_id: sessionId.current,
        message: input,
        model,
      });

      setMessages(prev => [...prev, {
        id: `a-${Date.now()}-${Math.random()}`,
        role: 'assistant',
        content: response.data.content,
      }]);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Chat failed:', error);
      }
      setMessages(prev => [...prev, {
        id: `a-err-${Date.now()}-${Math.random()}`,
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-cyber-cyan rounded-full flex items-center justify-center shadow-lg glow-cyan hover:scale-110 transition-transform z-50"
          data-testid="open-copilot-btn"
        >
          <MessageSquare className="w-6 h-6 text-black" />
        </motion.button>
      )}

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            className={`fixed right-6 bg-black/90 backdrop-blur-xl border border-[#1A1A1A] rounded-sm shadow-2xl z-50 flex flex-col ${
              isMinimized ? 'bottom-6 w-80 h-14' : 'bottom-6 w-96 h-[600px]'
            }`}
            data-testid="copilot-chat"
          >
            {/* Header */}
            <div className="h-14 border-b border-[#1A1A1A] px-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyber-cyan" />
                <span className="text-xs uppercase tracking-[0.2em] text-white font-mono">AI COPILOT</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="text-zinc-400 hover:text-white transition-colors"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-zinc-400 hover:text-white transition-colors"
                  data-testid="close-copilot-btn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Model Selector */}
                <div className="px-4 py-2 border-b border-[#1A1A1A] flex gap-2">
                  <button
                    onClick={() => setModel('gpt-5.2')}
                    className={`px-3 py-1 text-xs font-mono rounded-sm border transition-colors ${
                      model === 'gpt-5.2'
                        ? 'border-cyber-cyan bg-cyan-500/10 text-cyber-cyan'
                        : 'border-[#1A1A1A] text-zinc-400 hover:border-[#333333]'
                    }`}
                    data-testid="model-gpt"
                  >
                    GPT-5.2
                  </button>
                  <button
                    onClick={() => setModel('claude-sonnet-4-6')}
                    className={`px-3 py-1 text-xs font-mono rounded-sm border transition-colors ${
                      model === 'claude-sonnet-4-6'
                        ? 'border-cyber-cyan bg-cyan-500/10 text-cyber-cyan'
                        : 'border-[#1A1A1A] text-zinc-400 hover:border-[#333333]'
                    }`}
                    data-testid="model-claude"
                  >
                    Claude
                  </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.length === 0 && (
                    <div className="text-center text-xs text-zinc-500 font-mono pt-8">
                      <p className="mb-4">Ask me about:</p>
                      <div className="space-y-2 text-left max-w-xs mx-auto">
                        <p>• Network anomalies</p>
                        <p>• Threat predictions</p>
                        <p>• Attack mitigation strategies</p>
                        <p>• Security recommendations</p>
                      </div>
                    </div>
                  )}
                  
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-sm text-xs ${
                          msg.role === 'user'
                            ? 'bg-cyber-cyan/10 border border-cyber-cyan/30 text-white'
                            : 'bg-[#0A0A0A] border border-[#1A1A1A] text-zinc-300'
                        }`}
                      >
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-[#0A0A0A] border border-[#1A1A1A] p-3 rounded-sm">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-cyber-cyan rounded-full animate-pulse" />
                          <div className="w-2 h-2 bg-cyber-cyan rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                          <div className="w-2 h-2 bg-cyber-cyan rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-[#1A1A1A]">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask GhostNet AI..."
                      disabled={loading}
                      className="flex-1 bg-[#0A0A0A] border border-[#1A1A1A] rounded-sm px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-cyber-cyan font-mono"
                      data-testid="copilot-input"
                    />
                    <Button
                      onClick={sendMessage}
                      disabled={loading || !input.trim()}
                      className="bg-cyber-cyan text-black hover:bg-cyan-400 rounded-sm px-4"
                      data-testid="send-message-btn"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AICopilot;
