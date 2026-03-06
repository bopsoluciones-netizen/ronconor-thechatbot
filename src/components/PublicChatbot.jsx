import React, { useState, useEffect } from 'react';
import { Button, Input } from './UI';
import { supabase } from '../lib/supabase';
import { getAIResponse } from '../lib/aiService';

const PublicChatbot = ({ accountId, standalone = false }) => {
    const [account, setAccount] = useState(null);
    const [knowledgeBase, setKnowledgeBase] = useState([]);
    const [step, setStep] = useState('form'); // 'form' or 'chat'
    const [formData, setFormData] = useState({ name: '', phone: '', email: '', city: '', country: '' });
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(true);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        if (accountId && supabase) {
            fetchAccountData();
        } else {
            setLoading(false);
        }
    }, [accountId]);

    const fetchAccountData = async () => {
        try {
            // Fetch Account and Knowledge Base in parallel
            const [accountRes, kbRes] = await Promise.all([
                supabase.from('accounts').select('*').eq('id', accountId).single(),
                supabase.from('knowledge_sources').select('*').eq('account_id', accountId)
            ]);

            if (accountRes.data) {
                setAccount(accountRes.data);
                setMessages([
                    { sender: 'bot', text: `¡Hola! Bienvenido a ${accountRes.data.business_name}. Mi nombre es ${accountRes.data.chatbot_name}. Antes de comenzar, por favor completa tus datos para brindarte una mejor atención.` }
                ]);
            }

            if (kbRes.data) {
                setKnowledgeBase(kbRes.data);
            }
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = async () => {
        if (formData.name && formData.email) {
            try {
                // Save Lead to Supabase
                if (supabase && accountId) {
                    await supabase.from('leads').insert([{
                        account_id: accountId,
                        full_name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        city: formData.city,
                        country: formData.country,
                        status: 'nuevo'
                    }]);
                }

                setStep('chat');
                setMessages([...messages, { sender: 'bot', text: `¡Gracias ${formData.name}! Ahora dime, ¿en qué puedo ayudarte hoy?` }]);
            } catch (err) {
                console.error('Error saving lead:', err);
                setStep('chat'); // Proceed anyway for UX
            }
        }
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim() || isTyping) return;

        const userMsg = inputValue;
        const newMessages = [...messages, { sender: 'user', text: userMsg }];
        setMessages(newMessages);
        setInputValue('');
        setIsTyping(true);

        try {
            const aiResponse = await getAIResponse(userMsg, knowledgeBase, account);
            setMessages(prev => [...prev, { sender: 'bot', text: aiResponse }]);
        } catch (err) {
            console.error('Chat AI Error:', err);
            setMessages(prev => [...prev, { sender: 'bot', text: 'Lo siento, tuve un problema al procesar tu solicitud.' }]);
        } finally {
            setIsTyping(false);
        }
    };

    if (loading) return null;
    if (!accountId) return null;

    const chatContent = (
        <div className={`glass-light border border-primary/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-fade ${standalone ? 'w-full h-full max-w-4xl max-h-[800px]' : 'w-80 md:w-96 h-[500px]'}`}>
            {/* Header */}
            <div className="bg-primary p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                        {account?.logo_url ? (
                            <img src={account.logo_url} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" /><path d="M12 6v6l4 2" /></svg>
                        )}
                    </div>
                    <div>
                        <div className="text-white font-bold text-sm">{account?.chatbot_name || 'Asistente IA'}</div>
                        <div className="text-white/70 text-[10px]">En línea • {account?.business_name}</div>
                    </div>
                </div>
                {!standalone && (
                    <button className="text-white/60 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-bg-main/50">
                {step === 'form' ? (
                    <div className="flex flex-col gap-4 animate-fade py-4">
                        <p className="text-xs text-muted leading-relaxed text-center">Inicia una conversación con <b>{account?.business_name}</b>.</p>
                        <Input
                            placeholder="Nombre completo"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <Input
                                placeholder="Teléfono"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />
                            <Input
                                placeholder="Correo electrónico"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <Input
                                placeholder="Ciudad"
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            />
                            <Input
                                placeholder="País"
                                value={formData.country}
                                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                            />
                        </div>
                        <Button className="w-full py-4 mt-2" onClick={handleFormSubmit}>Comenzar Chat</Button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.sender === 'user'
                                    ? 'bg-primary text-white rounded-tr-none shadow-lg'
                                    : 'bg-white/10 text-white rounded-tl-none border border-white/5'
                                    }`}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start animate-pulse">
                                <div className="bg-white/10 text-white/50 p-3 rounded-2xl rounded-tl-none text-xs border border-white/5">
                                    {account?.chatbot_name} está escribiendo...
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Footer */}
            {step === 'chat' && (
                <div className="p-4 bg-white/5 border-t border-white/10 flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Escribe un mensaje..."
                        className="flex-1 bg-transparent border-none text-sm text-white focus:outline-none"
                    />
                    <button
                        onClick={handleSendMessage}
                        className="p-2.5 bg-primary text-white rounded-xl hover:bg-primary-hover transition-all shadow-lg active:scale-95"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
                    </button>
                </div>
            )}
        </div>
    );

    if (standalone) {
        return (
            <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
                {chatContent}
            </div>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            {chatContent}
            {/* Floating Button (Ignored in stand-alone, but kept here for widget mode logic) */}
            <div className="w-14 h-14 bg-primary rounded-full shadow-xl flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></svg>
            </div>
        </div>
    );
};

export default PublicChatbot;
