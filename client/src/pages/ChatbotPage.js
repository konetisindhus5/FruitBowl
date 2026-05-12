import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';

const QUICK_QUESTIONS = [
  { emoji:'🫐', text:'What should I eat for PCOS?' },
  { emoji:'🩺', text:'Which fruits are safe for diabetes?' },
  { emoji:'🔥', text:'How can I lose weight with fruits?' },
  { emoji:'⚡', text:'Best bowl for energy and fatigue?' },
  { emoji:'❤️', text:'What helps heart health?' },
  { emoji:'🌿', text:'Best foods for gut health?' },
  { emoji:'🌸', text:'How does diet affect thyroid?' },
  { emoji:'💰', text:'What are the subscription plans?' },
];

const TypingIndicator = () => (
  <div style={{ display:'flex', alignItems:'center', gap:6, padding:'14px 18px', background:'white', borderRadius:'18px 18px 18px 4px', width:'fit-content', border:'1px solid var(--border)', boxShadow:'var(--shadow-sm)' }}>
    {[0,1,2].map(i => (
      <div key={i} style={{ width:8, height:8, borderRadius:'50%', background:'var(--primary)', animation:`bounce 1.2s ease-in-out ${i*0.2}s infinite` }} />
    ))}
    <style>{`
      @keyframes bounce {
        0%, 60%, 100% { transform: translateY(0); }
        30% { transform: translateY(-8px); }
      }
    `}</style>
  </div>
);

const MessageBubble = ({ msg }) => {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display:'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', marginBottom:16, animation:'fadeInUp 0.3s ease' }}>
      {!isUser && (
        <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg, var(--primary), var(--green-400))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', flexShrink:0, marginRight:10, marginTop:2, boxShadow:'0 2px 8px rgba(34,197,94,0.3)' }}>
          🤖
        </div>
      )}
      <div style={{ maxWidth:'70%' }}>
        <div style={{
          padding:'14px 18px',
          borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          background: isUser ? 'linear-gradient(135deg, var(--primary), var(--green-400))' : 'white',
          color: isUser ? 'white' : 'var(--text-primary)',
          fontSize:'0.9rem',
          lineHeight:1.65,
          border: isUser ? 'none' : '1px solid var(--border)',
          boxShadow:'var(--shadow-sm)',
          whiteSpace:'pre-wrap',
          wordBreak:'break-word'
        }}>
          {msg.content}
        </div>
        <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginTop:4, textAlign: isUser ? 'right' : 'left', padding:'0 4px' }}>
          {msg.time}
        </div>
      </div>
      {isUser && (
        <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--cream-200)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', flexShrink:0, marginLeft:10, marginTop:2 }}>
          👤
        </div>
      )}
    </div>
  );
};

const ChatbotPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id:1, role:'assistant', time: new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }),
      content:`Hello ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your FruityHealth AI Nutrition Assistant.

I can help you with:
🥗 Personalized bowl recommendations
🍎 Ingredient questions and benefits
🔄 Smart ingredient swaps
🩺 Condition-specific nutrition advice
💊 Supplement and nutrition guidance
📅 Subscription and delivery queries

What would you like to know today?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages, isTyping]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg) return;
    setInput('');

    const time = new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });

    setMessages(prev => [...prev, { id:Date.now(), role:'user', content:userMsg, time }]);
    setIsTyping(true);

    try {
      const res = await axios.post('/api/chatbot/ask', { query: userMsg });
      await new Promise(r => setTimeout(r, 600 + Math.random()*600));
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id:Date.now()+1, role:'assistant',
        content: res.data.response,
        time: new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })
      }]);
    } catch {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id:Date.now()+1, role:'assistant',
        content:'Sorry, I had trouble answering that. Please try again! 🙏',
        time: new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })
      }]);
    }
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const clearChat = () => setMessages([messages[0]]);

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg-muted)', display:'flex', flexDirection:'column' }}>
      <Navbar />
      <div style={{ paddingTop:68, flex:1, display:'flex', flexDirection:'column', maxHeight:'100vh' }}>
        {/* Chat Header */}
        <div style={{ background:'white', borderBottom:'1px solid var(--border-light)', padding:'16px 24px', display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ width:46, height:46, borderRadius:'50%', background:'linear-gradient(135deg, var(--primary), var(--green-400))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', boxShadow:'0 4px 12px rgba(34,197,94,0.3)' }}>🤖</div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, fontSize:'1rem' }}>FruityHealth AI Assistant</div>
            <div style={{ fontSize:'0.78rem', color:'var(--primary)', display:'flex', alignItems:'center', gap:4 }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--primary)', animation:'pulse-slow 2s infinite' }} />
              Online · Nutrition specialist · Rule-based AI
            </div>
          </div>
          <button onClick={clearChat} style={{ padding:'8px 16px', borderRadius:'var(--radius-full)', border:'1px solid var(--border)', background:'white', color:'var(--text-secondary)', fontSize:'0.82rem', cursor:'pointer', fontFamily:'DM Sans, sans-serif', fontWeight:500 }}>
            🗑 Clear Chat
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:'auto', padding:'24px', maxWidth:900, width:'100%', margin:'0 auto', alignSelf:'stretch' }}>
          {messages.map(msg => <MessageBubble key={msg.id} msg={msg} />)}
          {isTyping && (
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16, animation:'fadeIn 0.3s ease' }}>
              <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg, var(--primary), var(--green-400))', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem', flexShrink:0, marginRight:10 }}>🤖</div>
              <TypingIndicator />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        <div style={{ padding:'12px 24px', background:'white', borderTop:'1px solid var(--border-light)' }}>
          <div style={{ maxWidth:900, margin:'0 auto' }}>
            <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:8, scrollbarWidth:'none' }}>
              {QUICK_QUESTIONS.map(q => (
                <button key={q.text} onClick={() => sendMessage(q.text)} style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 14px', borderRadius:'var(--radius-full)', border:'1px solid var(--border)', background:'var(--cream-50)', color:'var(--text-secondary)', fontSize:'0.8rem', fontWeight:500, cursor:'pointer', whiteSpace:'nowrap', fontFamily:'DM Sans, sans-serif', transition:'all 0.2s', flexShrink:0 }} onMouseEnter={e=>{e.currentTarget.style.background='var(--green-50)';e.currentTarget.style.color='var(--green-700)';e.currentTarget.style.borderColor='var(--primary)';}} onMouseLeave={e=>{e.currentTarget.style.background='var(--cream-50)';e.currentTarget.style.color='var(--text-secondary)';e.currentTarget.style.borderColor='var(--border)';}}>
                  <span>{q.emoji}</span> {q.text}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Input */}
        <div style={{ padding:'16px 24px', background:'white', borderTop:'1px solid var(--border-light)' }}>
          <div style={{ maxWidth:900, margin:'0 auto', display:'flex', gap:12, alignItems:'flex-end' }}>
            <div style={{ flex:1, position:'relative' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about nutrition, ingredients, your health conditions..."
                rows={1}
                style={{ width:'100%', padding:'13px 18px', paddingRight:16, border:'2px solid var(--border)', borderRadius:'var(--radius-xl)', fontSize:'0.92rem', fontFamily:'DM Sans, sans-serif', resize:'none', outline:'none', color:'var(--text-primary)', background:'var(--bg-muted)', transition:'border-color 0.2s', maxHeight:120, overflowY:'auto', lineHeight:1.5 }}
                onFocus={e=>{e.target.style.borderColor='var(--primary)';e.target.style.background='white';}}
                onBlur={e=>{e.target.style.borderColor='var(--border)';e.target.style.background='var(--bg-muted)';}}
              />
            </div>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || isTyping}
              style={{ width:48, height:48, borderRadius:'50%', border:'none', background: input.trim() && !isTyping ? 'linear-gradient(135deg, var(--primary), var(--green-400))' : 'var(--border)', color:'white', cursor: input.trim() && !isTyping ? 'pointer' : 'not-allowed', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', transition:'all 0.2s', boxShadow: input.trim() && !isTyping ? '0 4px 12px rgba(34,197,94,0.4)' : 'none', flexShrink:0 }}
            >
              {isTyping ? '⏳' : '→'}
            </button>
          </div>
          <div style={{ textAlign:'center', fontSize:'0.73rem', color:'var(--text-muted)', marginTop:8 }}>
            Press Enter to send · Shift+Enter for new line · Rule-based AI — not medical advice
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
