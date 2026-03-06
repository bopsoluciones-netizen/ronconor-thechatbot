import React, { useState } from 'react';
import { Card, Button } from './UI';

const CalendarView = () => {
    const [currentMonth] = useState('Marzo 2026');
    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const appointments = [
        { day: 5, time: '10:00 AM', lead: 'John Doe' },
        { day: 12, time: '02:30 PM', lead: 'Maria Smith' },
        { day: 15, time: '09:00 AM', lead: 'Alex Potter' },
    ];

    return (
        <div className="animate-fade">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Calendario y Citas</h1>
                    <p className="text-muted text-sm">Gestiona la disponibilidad de tu chatbot para agendar reuniones.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">Configurar Horarios</Button>
                    <Button>Exportar Citas</Button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3">
                    <Card>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg">{currentMonth}</h3>
                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-white/5 rounded-lg text-muted hover:text-white transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                                </button>
                                <button className="p-2 hover:bg-white/5 rounded-lg text-muted hover:text-white transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-px bg-white/10 border border-white/10 rounded-lg overflow-hidden">
                            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => (
                                <div key={d} className="bg-bg-sidebar p-3 text-center text-[10px] font-bold text-muted uppercase tracking-wider">{d}</div>
                            ))}
                            {/* Padding for month start - assuming starts on Sunday for this mock */}
                            <div className="bg-bg-main p-4 min-h-[100px] opacity-20">23</div>
                            <div className="bg-bg-main p-4 min-h-[100px] opacity-20">24</div>
                            <div className="bg-bg-main p-4 min-h-[100px] opacity-20">25</div>
                            <div className="bg-bg-main p-4 min-h-[100px] opacity-20">26</div>
                            <div className="bg-bg-main p-4 min-h-[100px] opacity-20">27</div>
                            <div className="bg-bg-main p-4 min-h-[100px] opacity-20">28</div>

                            {days.map(day => {
                                const dayApps = appointments.filter(a => a.day === day);
                                return (
                                    <div key={day} className="bg-bg-main p-2 min-h-[100px] border-t border-white/5 group relative hover:bg-white/[0.02] transition-colors">
                                        <span className={`text-xs font-medium ${dayApps.length ? 'text-primary' : 'text-muted'}`}>{day}</span>
                                        <div className="flex flex-col gap-1 mt-1">
                                            {dayApps.map((app, i) => (
                                                <div key={i} className="bg-primary/20 text-primary p-1 rounded text-[8px] font-bold truncate">
                                                    {app.time} - {app.lead}
                                                </div>
                                            ))}
                                        </div>
                                        {day === 10 && <div className="absolute inset-0 bg-red-500/5 cursor-not-allowed"></div>}
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-1 flex flex-col gap-6">
                    <Card title="Próximas Citas">
                        <div className="flex flex-col gap-4 mt-4">
                            {appointments.slice(0, 3).map((app, i) => (
                                <div key={i} className="p-3 glass-light rounded-lg border-l-4 border-accent">
                                    <div className="text-xs font-bold text-accent">{app.time}</div>
                                    <div className="text-sm font-medium mt-1">{app.lead}</div>
                                    <div className="text-[10px] text-muted">Jueves {app.day} de Marzo</div>
                                </div>
                            ))}
                            <Button variant="outline" className="w-full text-xs">Ver Todas</Button>
                        </div>
                    </Card>

                    <Card title="Estado de Disponibilidad">
                        <div className="flex flex-col gap-3 mt-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted">Lunes - Viernes</span>
                                <span className="text-green-400 font-bold">Activo</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-muted">Sábado - Domingo</span>
                                <span className="text-red-400 font-bold">Inactivo</span>
                            </div>
                            <p className="text-[10px] text-muted leading-relaxed mt-2">
                                Tu chatbot solo ofrecerá horarios que estén dentro de estos rangos y que no estén ocupados por otras citas.
                            </p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default CalendarView;
