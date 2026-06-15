import React, { useState, useRef, useEffect } from 'react';
import api, { API_BASE_URL } from '../services/api';
import { Send, Bot, User, MessageSquare, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const AIChat = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hi there! 🍏 I am your FreshMart Assistant. Ask me anything about our grocery stocks, cooking recipes, or healthy meal plans. What can I help you find today?"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    
    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    
    // Create an empty AI message that we will append to
    setMessages(prev => [...prev, { sender: 'ai', text: '' }]);
    setSending(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/ai-chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : ''
        },
        body: JSON.stringify({ message: userMessage })
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      setSending(false); // Stop typing indicator, start showing text

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        
        // Append chunk to the last message (which is the AI message)
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMsg = newMessages[newMessages.length - 1];
          // Create a new object to avoid mutating state directly
          newMessages[newMessages.length - 1] = {
            ...lastMsg,
            text: lastMsg.text + chunk
          };
          return newMessages;
        });
      }
    } catch (error) {
      console.error("AI stream failure:", error);
      toast.error("AI Assistant is offline. Please try again later.");
      setMessages(prev => {
        const newMessages = [...prev];
        const lastMsg = newMessages[newMessages.length - 1];
        lastMsg.text = "Oops, I encountered a connection issue. Please make sure my backend service is active and try again!";
        return newMessages;
      });
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col h-[650px] overflow-hidden">
        
        {/* Chat Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <Bot className="h-5.5 w-5.5" />
            </span>
            <div>
              <h2 className="font-display text-sm sm:text-md font-bold text-white flex items-center gap-1.5 leading-none">
                AI Grocery Assistant
                <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              </h2>
              <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">Powered by FreshMart Knowledgebase</span>
            </div>
          </div>
        </div>

        {/* Chat Message Window Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-4">
          {messages.map((msg, idx) => {
            const isAI = msg.sender === 'ai';
            return (
              <div 
                key={idx} 
                className={`flex gap-3 max-w-[80%] ${isAI ? 'self-start' : 'self-end flex-row-reverse ml-auto'}`}
              >
                {/* Icon avatar */}
                <div 
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-white shrink-0 ${
                    isAI ? 'bg-slate-900' : 'bg-primary-600'
                  }`}
                >
                  {isAI ? <Bot className="h-4.5 w-4.5" /> : <User className="h-4.5 w-4.5" />}
                </div>

                {/* Speech Bubble */}
                <div 
                  className={`p-4 rounded-2xl text-sm leading-relaxed ${
                    isAI 
                      ? 'bg-white text-slate-700 shadow-sm rounded-tl-none border border-slate-100' 
                      : 'bg-primary-600 text-white rounded-tr-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>
            );
          })}

          {/* Typing state bubble */}
          {sending && (
            <div className="flex gap-3 max-w-[80%] self-start">
              <div className="h-8 w-8 rounded-full bg-slate-900 flex items-center justify-center text-white shrink-0">
                <Bot className="h-4.5 w-4.5" />
              </div>
              <div className="bg-white text-slate-700 shadow-sm rounded-2xl rounded-tl-none border border-slate-100 p-4 flex items-center gap-1">
                <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400"></div>
                <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0.2s]"></div>
                <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Message Input Form bar */}
        <div className="bg-white border-t border-slate-100 p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask for suggestions: 'What recipe can I make with apples?'"
              className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 bg-slate-50 transition-all"
            />
            <button
              type="submit"
              disabled={sending || !inputValue.trim()}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600 text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition-all shrink-0"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
