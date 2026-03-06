import React, { useState, useEffect } from 'react';
import { SidebarItem } from './components/UI';
import DashboardView from './components/DashboardView';
import AccountsView from './components/AccountsView';
import LeadsView from './components/LeadsView';
import KnowledgeBaseView from './components/KnowledgeBaseView';
import CalendarView from './components/CalendarView';
import PublicChatbot from './components/PublicChatbot';
import { supabase } from './lib/supabase';

function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showChatbot, setShowChatbot] = useState(false);
  const [accounts, setAccounts] = useState([]);
  const [activeAccount, setActiveAccount] = useState(null);

  // Standalone Chatbot Logic (for public links)
  const queryParams = new URLSearchParams(window.location.search);
  const standaloneChatbotId = queryParams.get('chatbot');

  useEffect(() => {
    if (currentView === 'app') {
      fetchAccounts();
    }
  }, [currentView]);

  if (standaloneChatbotId) {
    return <PublicChatbot accountId={standaloneChatbotId} standalone={true} />;
  }

  const fetchAccounts = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('accounts').select('*').order('business_name');
    setAccounts(data || []);
    if (data && data.length > 0 && !activeAccount) {
      setActiveAccount(data[0]);
    }
  };

  const toggleView = (view) => setCurrentView(view);

  if (currentView === 'landing') {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          <section className="container py-20 animate-fade">
            <div className="flex flex-col items-center text-center gap-4">
              <span className="glass-light px-4 py-1 rounded-full text-xs font-medium text-primary uppercase tracking-wider">
                SaaS Chat CRM de Siguiente Generación
              </span>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                AI Smart <span className="text-gradient">Multi-Account</span> Chat CRM
              </h1>
              <p className="max-w-2xl text-lg text-muted">
                Administra múltiples chatbots inteligentes, captura leads de forma natural y automatiza tu seguimiento comercial con nuestra tecnología de IA avanzada.
              </p>
              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => toggleView('app')}
                  className="btn btn-primary text-lg px-8 py-3"
                >
                  Probar Demo
                </button>
                <a href="#" className="btn btn-outline text-lg px-8 py-3">
                  Saber más
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
              <div className="card glass animate-fade" style={{ animationDelay: '0.1s' }}>
                <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4 text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></svg>
                </div>
                <h3>Chatbots Inteligentes</h3>
                <p className="text-muted mt-2">Chatbots que aprenden de tu base de conocimiento y conversan como humanos.</p>
              </div>
              <div className="card glass animate-fade" style={{ animationDelay: '0.2s' }}>
                <div className="p-3 bg-secondary/10 rounded-lg w-fit mb-4 text-secondary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                </div>
                <h3>Multi-Cuenta</h3>
                <p className="text-muted mt-2">Administra múltiples negocios o departamentos desde un solo panel centralizado.</p>
              </div>
              <div className="card glass animate-fade" style={{ animationDelay: '0.3s' }}>
                <div className="p-3 bg-accent/10 rounded-lg w-fit mb-4 text-accent">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                </div>
                <h3>Agendamiento</h3>
                <p className="text-muted mt-2">Calendario integrado para que tus leads agenden citas automáticamente.</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="flex overflow-hidden h-screen bg-bg-main">
      {/* Sidebar */}
      <aside className="w-72 bg-sidebar border-r border-border p-8 flex flex-col gap-8 shrink-0 h-full">
        <h2 className="text-xl font-bold text-gradient">AI Smart CRM</h2>

        {/* Account Selector */}
        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-muted uppercase font-bold tracking-widest pl-2">Cuenta Activa</label>
          <select
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary w-full"
            value={activeAccount?.id || ''}
            onChange={(e) => {
              const account = accounts.find(a => a.id === e.target.value);
              setActiveAccount(account);
            }}
          >
            {accounts.length === 0 ? (
              <option value="" disabled>Sin cuentas</option>
            ) : (
              accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.business_name}</option>
              ))
            )}
          </select>
        </div>

        <nav className="flex flex-col gap-2 mt-4">
          <SidebarItem
            active={activeTab === 'dashboard'}
            label="Dashboard"
            onClick={() => setActiveTab('dashboard')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></svg>}
          />
          <SidebarItem
            active={activeTab === 'accounts'}
            label="Cuentas"
            onClick={() => setActiveTab('accounts')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>}
          />
          <SidebarItem
            active={activeTab === 'leads'}
            label="Leads / CRM"
            onClick={() => setActiveTab('leads')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>}
          />
          <SidebarItem
            active={activeTab === 'knowledge'}
            label="Base de Conocimiento"
            onClick={() => setActiveTab('knowledge')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>}
          />
          <SidebarItem
            active={activeTab === 'calendar'}
            label="Calendario"
            onClick={() => setActiveTab('calendar')}
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
          />
        </nav>
        <div className="mt-auto pt-6 border-t border-border">
          <button onClick={() => toggleView('landing')} className="text-muted hover:text-white transition-colors flex items-center gap-2 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-10 md:p-16">
        {activeTab === 'dashboard' && <DashboardView accountId={activeAccount?.id} />}
        {activeTab === 'accounts' && <AccountsView onAccountChange={fetchAccounts} />}
        {activeTab === 'leads' && <LeadsView accountId={activeAccount?.id} />}
        {activeTab === 'knowledge' && <KnowledgeBaseView accountId={activeAccount?.id} />}
        {activeTab === 'calendar' && <CalendarView accountId={activeAccount?.id} />}
        {activeTab !== 'dashboard' && activeTab !== 'accounts' && activeTab !== 'leads' && activeTab !== 'knowledge' && activeTab !== 'calendar' && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="p-6 bg-glass-bg rounded-full mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
            </div>
            <h2 className="text-xl">Módulo en Desarrollo</h2>
            <p className="text-muted">Pronto podrás gestionar {activeTab === 'leads' ? 'tus leads' : 'tu calendario'} aquí.</p>
          </div>
        )}
      </main>

      {/* Chatbot Preview Toggle */}
      <button
        onClick={() => setShowChatbot(!showChatbot)}
        className="fixed bottom-6 right-6 z-[60] glass-light p-3 rounded-full border border-primary/20 shadow-lg hover:border-primary transition-all group"
      >
        <div className="relative">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary group-hover:scale-110 transition-transform"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" /></svg>
          <span className="absolute -top-10 -left-20 bg-primary text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Vista Previa Chatbot</span>
        </div>
      </button>

      {showChatbot && <PublicChatbot accountId={activeAccount?.id} />}
    </div>
  );
}

export default App;
