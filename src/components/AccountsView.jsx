import React, { useState, useEffect } from 'react';
import { Card, Button, Input } from './UI';
import { supabase } from '../lib/supabase';

const AccountsView = () => {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newAccount, setNewAccount] = useState({
        chatbot_name: '',
        business_name: '',
        tone: 'professional'
    });

    useEffect(() => {
        if (supabase) {
            fetchAccounts();
        } else {
            setLoading(false);
        }
    }, []);

    const fetchAccounts = async () => {
        if (!supabase) return;
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('accounts')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setAccounts(data || []);
        } catch (error) {
            console.error('Error fetching accounts:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAccount = async () => {
        if (!newAccount.chatbot_name || !newAccount.business_name) return;

        try {
            const { error } = await supabase
                .from('accounts')
                .insert([newAccount]);

            if (error) throw error;
            setShowModal(false);
            setNewAccount({ chatbot_name: '', business_name: '', tone: 'professional' });
            fetchAccounts();
        } catch (error) {
            console.error('Error creating account:', error.message);
        }
    };

    const handleDeleteAccount = async (id) => {
        if (!confirm('¿Estás seguro de eliminar esta cuenta?')) return;
        try {
            const { error } = await supabase
                .from('accounts')
                .delete()
                .eq('id', id);

            if (error) throw error;
            fetchAccounts();
        } catch (error) {
            console.error('Error deleting account:', error.message);
        }
    };

    return (
        <div className="animate-fade">
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold">Gestión de Cuentas</h1>
                    <p className="text-muted text-sm">Administra tus chatbots y configuraciones de negocio.</p>
                </div>
                <Button onClick={() => setShowModal(true)}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                    Nueva Cuenta
                </Button>
            </header>

            <Card>
                <div className="overflow-x-auto text-current">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/10 text-muted text-xs uppercase tracking-wider">
                                <th className="pb-4 pt-2 px-4">Chatbot</th>
                                <th className="pb-4 pt-2 px-4">Negocio</th>
                                <th className="pb-4 pt-2 px-4">Enlace Público</th>
                                <th className="pb-4 pt-2 px-4">Tono</th>
                                <th className="pb-4 pt-2 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center text-muted">Cargando cuentas...</td>
                                </tr>
                            ) : accounts.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center text-muted">No hay cuentas configuradas.</td>
                                </tr>
                            ) : accounts.map((account) => (
                                <tr key={account.id} className="hover:bg-white/5 transition-colors group">
                                    <td className="py-4 px-4 font-medium">{account.chatbot_name}</td>
                                    <td className="py-4 px-4 text-sm text-muted">{account.business_name}</td>
                                    <td className="py-4 px-4">
                                        <button
                                            onClick={() => {
                                                const url = `${window.location.origin}${window.location.pathname}?chatbot=${account.id}`;
                                                navigator.clipboard.writeText(url);
                                                alert('¡Enlace copiado al portapapeles!');
                                            }}
                                            className="flex items-center gap-2 text-[10px] bg-primary/10 hover:bg-primary/20 text-primary px-3 py-1.5 rounded-full transition-all border border-primary/20"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                                            Copiar Link
                                        </button>
                                    </td>
                                    <td className="py-4 px-4 text-sm">
                                        <span className="capitalize">{account.tone}</span>
                                    </td>
                                    <td className="py-4 px-4 text-right">
                                        <div className="flex gap-2 justify-end">
                                            <button className="text-muted hover:text-red-500 transition-colors cursor-pointer" onClick={() => handleDeleteAccount(account.id)}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="card glass w-full max-w-md animate-fade">
                        <h2 className="text-xl font-bold mb-4">Configurar Nueva Cuenta</h2>
                        <div className="flex flex-col gap-4">
                            <Input
                                label="Nombre del Chatbot"
                                placeholder="Ej. Asistente IA Principal"
                                value={newAccount.chatbot_name}
                                onChange={(e) => setNewAccount({ ...newAccount, chatbot_name: e.target.value })}
                            />
                            <Input
                                label="Nombre del Negocio"
                                placeholder="Ej. Mi Empresa S.A."
                                value={newAccount.business_name}
                                onChange={(e) => setNewAccount({ ...newAccount, business_name: e.target.value })}
                            />
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-semibold text-muted uppercase">Tono de Comunicación</label>
                                <select
                                    className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                                    value={newAccount.tone}
                                    onChange={(e) => setNewAccount({ ...newAccount, tone: e.target.value })}
                                >
                                    <option value="professional">Profesional</option>
                                    <option value="friendly">Amigable</option>
                                    <option value="persuasive">Persuasivo</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-4">
                                <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Cancelar</Button>
                                <Button className="flex-1" onClick={handleCreateAccount}>Crear Cuenta</Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccountsView;
