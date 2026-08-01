import React, { useState } from 'react';
import { Send, X, Bot, User, Sparkles } from 'lucide-react';
import { sendAIChatMessage } from '../services/api';

interface AIChatDrawerProps {
  currentSymbol?: string;
}

export const AIChatDrawer: React.FC<AIChatDrawerProps> = ({ currentSymbol }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    {
      sender: 'ai',
      text: `Hello! I am your AI Investment Assistant. Ask me anything about ${currentSymbol ? currentSymbol.replace('.NS', '') : 'NSE Swing setups'}, AI Committee ratings, or risk parameters!`,
    },
  ]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await sendAIChatMessage(userMsg, currentSymbol);
      setMessages((prev) => [...prev, { sender: 'ai', text: res.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'Sorry, I encountered an error answering your query. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-2xl hover:scale-105 transition-transform"
        >
          <Sparkles className="h-4 w-4 animate-pulse text-amber-300" />
          <span>Ask AI Assistant</span>
        </button>
      )}

      {/* Slide-out Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[500px] w-96 flex-col rounded-2xl border border-purple-500/30 bg-[#0f1422] shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-800 p-4">
            <div className="flex items-center space-x-2">
              <Bot className="h-5 w-5 text-purple-400" />
              <div>
                <h3 className="text-xs font-bold text-white">AI Research Assistant</h3>
                <span className="text-[10px] text-purple-400">AI Committee Engine Active</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && <Bot className="h-4 w-4 text-purple-400 mt-1 shrink-0" />}
                <div
                  className={`rounded-xl px-3.5 py-2.5 max-w-[85%] leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-purple-600 text-white font-medium'
                      : 'bg-gray-900 border border-gray-800 text-gray-200'
                  }`}
                >
                  {m.text}
                </div>
                {m.sender === 'user' && <User className="h-4 w-4 text-gray-400 mt-1 shrink-0" />}
              </div>
            ))}
            {loading && (
              <div className="text-[10px] text-purple-400 animate-pulse">AI Assistant is reflecting...</div>
            )}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="border-t border-gray-800 p-3 flex items-center space-x-2">
            <input
              type="text"
              placeholder="Ask about setups, entry, or risk..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-xl bg-gray-900 border border-gray-800 py-2 px-3 text-xs text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-purple-600 p-2.5 text-white hover:bg-purple-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
