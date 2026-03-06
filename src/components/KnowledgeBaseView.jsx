import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from './UI';
import { supabase } from '../lib/supabase';

const KnowledgeBaseView = ({ accountId }) => {
    const [sources, setSources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('url');
    const [newSource, setNewSource] = useState({ title: '', content: '' });

    useEffect(() => {
        if (supabase && accountId) {
            fetchSources();
        } else if (!accountId) {
            setSources([]);
            setLoading(false);
        }
    }, [accountId]);

    const fetchSources = async () => {
        if (!supabase) return;
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('knowledge_sources')
                .select('*')
                .eq('account_id', accountId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSources(data || []);
        } catch (error) {
            console.error('Error fetching knowledge sources:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveSource = async () => {
        if (!supabase || !accountId) return;
        if (!newSource.title && activeTab !== 'url') return;
        if (!newSource.content) return;

        try {
            setActionLoading(true);
            const { error } = await supabase
                .from('knowledge_sources')
                .insert([{
                    account_id: accountId,
                    type: activeTab,
                    title: activeTab === 'url' ? 'Link Externo' : newSource.title,
                    content: newSource.content
                }]);

            if (error) throw error;
            setNewSource({ title: '', content: '' });
            fetchSources();
        } catch (error) {
            console.error('Error saving knowledge source:', error.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteSource = async (id) => {
        if (!supabase) return;
        try {
            const { error } = await supabase
                .from('knowledge_sources')
                .delete()
                .eq('id', id);

            if (error) throw error;
            fetchSources();
        } catch (error) {
            console.error('Error deleting knowledge source:', error.message);
        }
    };

    return (
        <div className="animate-fade">
            <header className="mb-8">
                <h1 className="text-2xl font-bold">Base de Conocimiento</h1>
                <p className="text-muted text-sm">Entrena a tu chatbot con información específica de tu negocio.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <Card title="Añadir Fuente" subtitle="Selecciona el tipo de contenido que deseas agregar.">
                        <div className="flex gap-2 mb-6 p-1 bg-white/5 rounded-lg">
                            <button
                                onClick={() => setActiveTab('url')}
                                className={`flex-1 py-2 text-xs rounded-md transition-all ${activeTab === 'url' ? 'bg-primary text-white shadow-lg' : 'text-muted hover:text-white'}`}
                            >
                                URL
                            </button>
                            <button
                                onClick={() => setActiveTab('manual')}
                                className={`flex-1 py-2 text-xs rounded-md transition-all ${activeTab === 'manual' ? 'bg-primary text-white shadow-lg' : 'text-muted hover:text-white'}`}
                            >
                                Manual
                            </button>
                        </div>

                        <div className="flex flex-col gap-4">
                            {activeTab === 'url' && (
                                <div className="animate-fade">
                                    <Input
                                        label="Enlace del sitio web"
                                        placeholder="https://ejemplo.com/faq"
                                        value={newSource.content}
                                        onChange={(e) => setNewSource({ ...newSource, content: e.target.value })}
                                    />
                                    <p className="text-[10px] text-muted mt-2">Nuestra IA rastreará el contenido de esta URL automáticamente.</p>
                                </div>
                            )}
                            {activeTab === 'manual' && (
                                <div className="animate-fade">
                                    <Input
                                        label="Título de la fuente"
                                        placeholder="Ej. Horarios de atención"
                                        value={newSource.title}
                                        onChange={(e) => setNewSource({ ...newSource, title: e.target.value })}
                                    />
                                    <div className="mt-3 flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-muted uppercase">Contenido</label>
                                        <textarea
                                            className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white h-32 text-sm focus:outline-none focus:border-primary resize-none"
                                            placeholder="Escribe aquí la información..."
                                            value={newSource.content}
                                            onChange={(e) => setNewSource({ ...newSource, content: e.target.value })}
                                        ></textarea>
                                    </div>
                                </div>
                            )}
                            <Button
                                className="mt-4 w-full"
                                onClick={handleSaveSource}
                                disabled={actionLoading || !accountId}
                            >
                                {actionLoading ? 'Guardando...' : 'Procesar y Guardar'}
                            </Button>
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-2">
                    <Card title="Fuentes de Información" subtitle="Listado de documentos y links indexados.">
                        <div className="flex flex-col gap-3 mt-4">
                            {loading ? (
                                <div className="py-20 text-center text-muted">Cargando fuentes...</div>
                            ) : sources.length === 0 ? (
                                <div className="py-20 text-center text-muted">Aún no has agregado bases de conocimiento para esta cuenta.</div>
                            ) : sources.map(source => (
                                <div key={source.id} className="flex items-center justify-between p-4 glass-light rounded-xl group hover:bg-white/5 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-2 rounded-lg ${source.type === 'url' ? 'bg-blue-500/10 text-blue-400' :
                                            source.type === 'file' ? 'bg-red-500/10 text-red-400' :
                                                'bg-green-500/10 text-green-400'
                                            }`}>
                                            {source.type === 'url' ? <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg> :
                                                source.type === 'file' ? <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14.5 2 14.5 7 20 7" /></svg> :
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                                            }
                                        </div>
                                        <div>
                                            <div className="font-medium text-sm">{source.title}</div>
                                            <div className="text-[10px] text-muted truncate max-w-xs">{source.content}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="text-[10px] text-muted">{new Date(source.created_at).toLocaleDateString()}</span>
                                        <button
                                            onClick={() => handleDeleteSource(source.id)}
                                            className="text-muted hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default KnowledgeBaseView;
