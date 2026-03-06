import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from './UI';
import { supabase } from '../lib/supabase';

const LeadsView = ({ accountId }) => {
    const [selectedLead, setSelectedLead] = useState(null);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (supabase && accountId) {
            fetchLeads();
        } else if (!accountId) {
            setLeads([]);
            setLoading(false);
        }
    }, [accountId]);

    const fetchLeads = async () => {
        if (!supabase) return;
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('leads')
                .select(`
                    *,
                    accounts (
                        business_name
                    )
                `)
                .eq('account_id', accountId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setLeads(data || []);
        } catch (error) {
            console.error('Error fetching leads:', error.message);
        } finally {
            setLoading(false);
        }
    };

    if (selectedLead) {
        return (
            <div className="animate-fade">
                <button
                    onClick={() => setSelectedLead(null)}
                    className="text-muted hover:text-white mb-6 flex items-center gap-2 text-sm transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                    Volver a la lista
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        <Card title="Detalle del Lead">
                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <div>
                                    <span className="text-xs text-muted uppercase font-bold">Nombre Completo</span>
                                    <p className="font-medium text-lg">{selectedLead.full_name}</p>
                                </div>
                                <div>
                                    <span className="text-xs text-muted uppercase font-bold">Estado</span>
                                    <p className="mt-1">
                                        <span className="px-2 py-1 rounded bg-accent/20 text-accent text-xs font-bold uppercase">{selectedLead.status}</span>
                                    </p>
                                </div>
                                <div>
                                    <span className="text-xs text-muted uppercase font-bold">Email</span>
                                    <p className="text-muted">{selectedLead.email}</p>
                                </div>
                                <div>
                                    <span className="text-xs text-muted uppercase font-bold">Teléfono</span>
                                    <p className="text-muted">{selectedLead.phone}</p>
                                </div>
                                <div>
                                    <span className="text-xs text-muted uppercase font-bold">Ubicación</span>
                                    <p className="text-muted">{selectedLead.city}, {selectedLead.country}</p>
                                </div>
                                <div>
                                    <span className="text-xs text-muted uppercase font-bold">Cuenta</span>
                                    <p className="text-muted">{selectedLead.accounts?.business_name}</p>
                                </div>
                            </div>
                        </Card>

                        <Card title="Historial de Conversación">
                            <div className="flex flex-col gap-4 mt-4 h-64 overflow-y-auto pr-2 bg-black/20 p-4 rounded-lg">
                                <div className="flex justify-start">
                                    <div className="bg-glass-bg p-3 rounded-lg max-w-[80%] text-sm">
                                        Hola, estoy interesado en sus servicios de consultoría.
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <div className="bg-primary/20 border border-primary/20 p-3 rounded-lg max-w-[80%] text-sm">
                                        ¡Claro! Estaré encantado de ayudarte. ¿En qué área específica de IA estás interesado?
                                    </div>
                                </div>
                                <div className="flex justify-start">
                                    <div className="bg-glass-bg p-3 rounded-lg max-w-[80%] text-sm">
                                        Básicamente quiero optimizar mis procesos de atención al cliente.
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="flex flex-col gap-6">
                        <Card className="bg-accent/10 border-accent/20">
                            <h3 className="text-accent flex items-center gap-2 mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" /><path d="M12 6v6l4 2" /></svg>
                                Recomendación IA
                            </h3>
                            <p className="text-sm font-medium mb-3">Siguiente paso sugerido:</p>
                            <div className="p-3 bg-accent/20 rounded-lg text-xs leading-relaxed mb-4">
                                El lead muestra un interés alto en la "Optimización de Procesos". Se recomienda enviar el PDF del brochure corporativo y agendar una llamada de 15 min.
                            </div>
                            <Button className="w-full text-xs py-2 bg-accent hover:bg-accent/80">Enviar Mensaje Sugerido</Button>
                        </Card>

                        <Card title="Acciones Rápidas">
                            <div className="flex flex-col gap-2 mt-2">
                                <Button variant="outline" className="justify-start text-xs border-white/5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                                    Agendar Cita
                                </Button>
                                <Button variant="outline" className="justify-start text-xs border-white/5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                                    Llamada Directa
                                </Button>
                                <Button variant="outline" className="justify-start text-xs border-white/5 text-red-400 hover:text-red-300">
                                    Cerrar Lead
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Leads & CRM</h1>
                    <p className="text-muted text-sm">Gestiona y califica a tus clientes potenciales.</p>
                </div>
                <div className="flex gap-2">
                    <Input placeholder="Buscar lead..." className="w-64 py-2" />
                    <Button variant="outline" className="px-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
                    </Button>
                </div>
            </header>

            <Card className="px-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/10 text-muted text-xs uppercase tracking-wider">
                                <th className="pb-4 pt-2 px-6">Lead</th>
                                <th className="pb-4 pt-2 px-6">Estado</th>
                                <th className="pb-4 pt-2 px-6">Interés Detectado</th>
                                <th className="pb-4 pt-2 px-6">Sentimiento</th>
                                <th className="pb-4 pt-2 px-6 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center text-muted">Cargando leads...</td>
                                </tr>
                            ) : leads.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center text-muted">No se encontraron leads.</td>
                                </tr>
                            ) : leads.map((lead) => (
                                <tr
                                    key={lead.id}
                                    onClick={() => setSelectedLead(lead)}
                                    className="hover:bg-white/5 transition-colors cursor-pointer group"
                                >
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs uppercase">
                                                {lead.full_name?.split(' ').map(n => n[0]).join('') || 'L'}
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium">{lead.full_name}</div>
                                                <div className="text-[10px] text-muted">{lead.accounts?.business_name} • {new Date(lead.created_at).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${lead.status?.toLowerCase() === 'interesado' ? 'bg-blue-500/10 text-blue-400' :
                                            lead.status?.toLowerCase() === 'cita_agendada' ? 'bg-green-500/10 text-green-400' :
                                                'bg-slate-500/10 text-slate-400'
                                            }`}>
                                            {lead.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-sm text-muted">{lead.detected_interest || 'Sin detectar'}</td>
                                    <td className="py-4 px-6">
                                        <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-full">
                                            {lead.sentiment || 'Neutral'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <button className="text-muted group-hover:text-primary transition-colors">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default LeadsView;
