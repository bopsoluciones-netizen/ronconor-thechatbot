import React, { useState, useEffect } from 'react';
import { Card, Button } from './UI';
import { supabase } from '../lib/supabase';

const DashboardView = ({ accountId }) => {
    const [stats, setStats] = useState({
        leads: 0,
        conversations: 0,
        appointments: 0,
        accounts: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (supabase && accountId) {
            fetchStats();
        } else if (!accountId) {
            setLoading(false);
            setStats({ leads: 0, conversations: 0, appointments: 0, accounts: 0 });
            setRecentActivity([]);
        }
    }, [accountId]);

    const fetchStats = async () => {
        try {
            setLoading(true);

            const [leadsCount, convCount, apptCount, accountsCount, latestLeads] = await Promise.all([
                supabase.from('leads').select('*', { count: 'exact', head: true }).eq('account_id', accountId),
                supabase.from('conversations').select('*', { count: 'exact', head: true }).eq('account_id', accountId),
                supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('account_id', accountId),
                supabase.from('accounts').select('*', { count: 'exact', head: true }),
                supabase.from('leads').select(`
                    id, 
                    full_name, 
                    created_at,
                    accounts (business_name)
                `).eq('account_id', accountId).order('created_at', { ascending: false }).limit(3)
            ]);

            setStats({
                leads: leadsCount.count || 0,
                conversations: convCount.count || 0,
                appointments: apptCount.count || 0,
                accounts: accountsCount.count || 0
            });
            setRecentActivity(latestLeads.data || []);
        } catch (error) {
            console.error('Error fetching dashboard stats:', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade">
            <header className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-2xl font-bold">Bienvenido, Admin</h1>
                    <p className="text-muted text-sm">Resumen general de tus chatbots y leads.</p>
                </div>
                <div className="flex gap-4">
                    <Button variant="outline">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                        Exportar
                    </Button>
                    <Button>Nueva Cuenta</Button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
                <Card>
                    <span className="text-muted text-xs uppercase font-bold tracking-wider">Total Leads</span>
                    <div className="text-3xl font-bold mt-1">{loading ? '...' : stats.leads}</div>
                    <div className="text-green-500 text-xs mt-1 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></svg>
                        Nuevos hoy
                    </div>
                </Card>
                <Card>
                    <span className="text-muted text-xs uppercase font-bold tracking-wider">Conversaciones</span>
                    <div className="text-3xl font-bold mt-1">{loading ? '...' : stats.conversations}</div>
                    <div className="text-green-500 text-xs mt-1 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></svg>
                        Activas
                    </div>
                </Card>
                <Card>
                    <span className="text-muted text-xs uppercase font-bold tracking-wider">Citas Agendadas</span>
                    <div className="text-3xl font-bold mt-1">{loading ? '...' : stats.appointments}</div>
                    <div className="text-accent text-xs mt-1">Pendientes</div>
                </Card>
                <Card>
                    <span className="text-muted text-xs uppercase font-bold tracking-wider">Cuentas Activas</span>
                    <div className="text-3xl font-bold mt-1">{loading ? '...' : stats.accounts}</div>
                    <div className="text-muted text-xs mt-1">Configuradas</div>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card title="Actividad Reciente">
                    <div className="flex flex-col gap-4 mt-4">
                        {loading ? (
                            <div className="py-10 text-center text-muted">Cargando actividad...</div>
                        ) : recentActivity.length === 0 ? (
                            <div className="py-10 text-center text-muted">No hay actividad reciente.</div>
                        ) : recentActivity.map(activity => (
                            <div key={activity.id} className="flex items-center justify-between p-3 glass-light rounded-lg hover:bg-white/5 transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary uppercase">
                                        {activity.full_name?.split(' ').map(n => n[0]).join('') || 'L'}
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium">{activity.full_name}</div>
                                        <div className="text-xs text-muted">Cuenta: {activity.accounts?.business_name}</div>
                                    </div>
                                </div>
                                <div className="text-xs text-muted">{new Date(activity.created_at).toLocaleDateString()}</div>
                            </div>
                        ))}
                    </div>
                </Card>
                <Card title="Crecimiento de Leads">
                    <div className="h-48 flex items-end justify-between gap-2 px-4 mt-4">
                        {[40, 70, 45, 90, 65, 80, 55, 60, 85, 40].map((h, i) => (
                            <div key={i} className="w-full bg-primary/20 rounded-t-sm relative group">
                                <div
                                    className="bg-primary hover:bg-secondary cursor-pointer transition-all duration-300 rounded-t-sm"
                                    style={{ height: `${h}%` }}
                                ></div>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-4 px-2">
                        <span className="text-[10px] text-muted">Lun</span>
                        <span className="text-[10px] text-muted">Dom</span>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default DashboardView;
