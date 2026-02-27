import React, { useState, useEffect } from 'react';
import { QueueData, Service, ColorScheme, COLOR_MAP, UserInQueue } from '../types';
import Layout from '../components/Layout';
import { Icons } from '../constants';
import { Link, useLocation } from 'react-router-dom';

interface AgentViewProps {
  queue: QueueData;
  onUpdate: (updater: (prev: QueueData) => QueueData) => void;
}

const AgentView: React.FC<AgentViewProps> = ({ queue, onUpdate }) => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'params' | 'reg' | 'list'>('list');

  // Gestion de l'onglet via l'URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab') as 'params' | 'reg' | 'list';
    if (tab && ['params', 'reg', 'list'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [location]);

  // États des formulaires
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceColor, setNewServiceColor] = useState<ColorScheme>('bleu');
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regServiceId, setRegServiceId] = useState('');

  // --- LOGIQUE NOTIFICATIONS ---
  const requestNotificationPermission = () => {
    if (!("Notification" in window)) {
      alert("Votre navigateur ne supporte pas les notifications.");
      return;
    }
    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        new Notification("Notifications activées", { body: "Vous recevrez une alerte pour chaque nouvel usager." });
      }
    });
  };

  const sendNotification = (code: string, serviceName: string) => {
    if (Notification.permission === "granted") {
      new Notification("Nouvel usager !", {
        body: `Ticket ${code} inscrit en ${serviceName}`,
        icon: "/favicon.ico"
      });
    }
  };
  // -----------------------------

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    const newService: Service = {
      id: Math.random().toString(36).substr(2, 9),
      name: newServiceName,
      color: newServiceColor
    };
    onUpdate(prev => ({ ...prev, services: [...prev.services, newService] }));
    setNewServiceName('');
  };

  const handleRemoveService = (id: string) => {
    onUpdate(prev => ({ ...prev, services: prev.services.filter(s => s.id !== id) }));
  };

  const handleRegisterUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFirstName.trim() || !regLastName.trim() || !regServiceId) return;

    const service = queue.services.find(s => s.id === regServiceId);
    if (!service) return;

    const prefix = service.name.substring(0, 2).toUpperCase();
    const serviceUsersCount = queue.users.filter(u => u.serviceId === regServiceId).length;
    const code = `${prefix}${serviceUsersCount + 1}`;

    const newUser: UserInQueue = {
      id: Math.random().toString(36).substr(2, 9),
      firstName: regFirstName,
      lastName: regLastName,
      serviceId: regServiceId,
      code,
      timestamp: Date.now(),
      status: 'waiting'
    };

    onUpdate(prev => ({ ...prev, users: [...prev.users, newUser] }));
    
    // Déclenche la notification Windows
    sendNotification(code, service.name);

    setRegFirstName('');
    setRegLastName('');
    setActiveTab('list');
  };

  const markAsReceived = (id: string) => {
    onUpdate(prev => {
      const users = [...prev.users];
      const index = users.findIndex(u => u.id === id);
      if (index !== -1) users[index] = { ...users[index], status: 'received' };
      return { ...prev, users };
    });
  };

  const handleDeleteUser = (id: string) => {
    // Suppression directe sans confirmation
    onUpdate(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== id)
    }));
  };

  const sortedUsers = [...queue.users].sort((a, b) => {
    if (a.status === b.status) return a.timestamp - b.timestamp;
    return a.status === 'waiting' ? -1 : 1;
  });

  return (
    <Layout title={queue.name}>
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <Link to={`/queue/${queue.id}${location.search.split('&tab')[0]}`} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors">
            <Icons.Home /> <span className="text-sm font-medium">Tableau de bord</span>
          </Link>
          <div className="flex bg-white rounded-lg shadow-sm border border-slate-200 p-1">
            <button onClick={() => setActiveTab('list')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Icons.List /> Liste</button>
            <button onClick={() => setActiveTab('reg')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'reg' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Icons.UserPlus /> Inscription</button>
            <button onClick={() => setActiveTab('params')} className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'params' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}><Icons.Settings /> Paramètres</button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden min-h-[400px]">
          {activeTab === 'list' && (
            <div className="p-8">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Suivi de la file</h2>
              <div className="space-y-3">
                {sortedUsers.length === 0 && <p className="text-slate-400 text-center py-12">Aucun usager.</p>}
                {sortedUsers.map(user => {
                  const service = queue.services.find(s => s.id === user.serviceId);
                  const colors = service ? COLOR_MAP[service.color] : { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700' };
                  const isReceived = user.status === 'received';
                  return (
                    <div key={user.id} className={`flex items-center gap-4 p-4 border-l-4 rounded-r-lg shadow-sm transition-all ${colors.bg} ${colors.border} ${isReceived ? 'opacity-50' : ''}`}>
                      <button onClick={() => !isReceived && markAsReceived(user.id)} className="p-2 rounded-full bg-white text-slate-400 hover:text-green-600 shadow-sm transition-colors" disabled={isReceived}><Icons.CheckCircle /></button>
                      <div className="flex-1 flex items-center justify-between">
                        <div>
                          <div className={`text-xl font-bold ${isReceived ? 'line-through text-slate-400' : colors.text}`}>{user.code}</div>
                          <div className={`text-sm font-medium ${isReceived ? 'text-slate-400' : 'text-slate-600'}`}>{user.firstName} {user.lastName.toUpperCase()}</div>
                        </div>
                        <div className="flex items-center gap-6">
                          <span className="text-xs font-bold uppercase px-2 py-1 bg-white border border-slate-200 rounded text-slate-500">{service?.name}</span>
                          <button onClick={() => handleDeleteUser(user.id)} className="text-slate-300 hover:text-red-500 transition-colors"><Icons.Trash /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'reg' && (
            <div className="p-8 max-w-xl mx-auto">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Nouvel usager</h2>
              <form onSubmit={handleRegisterUser} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input required placeholder="Prénom" value={regFirstName} onChange={(e) => setRegFirstName(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-indigo-500" />
                  <input required placeholder="Nom" value={regLastName} onChange={(e) => setRegLastName(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <select required value={regServiceId} onChange={(e) => setRegServiceId(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Choisir un service...</option>
                  {queue.services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-shadow shadow-md">Valider l'inscription</button>
              </form>
            </div>
          )}

          {activeTab === 'params' && (
            <div className="p-8">
              <div className="mb-10 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-amber-900">Notifications Bureau</h3>
                  <p className="text-sm text-amber-700">Recevez une alerte sonore et visuelle à chaque inscription.</p>
                </div>
                <button onClick={requestNotificationPermission} className="bg-amber-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-amber-700 transition-colors shadow-sm">
                  Activer
                </button>
              </div>

              <h2 className="text-xl font-bold text-slate-800 mb-6">Services</h2>
              <form onSubmit={handleAddService} className="flex flex-wrap gap-4 mb-8 items-end">
                <input type="text" value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)} className="flex-1 min-w-[200px] px-4 py-2 border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Nom du service..." />
                <select value={newServiceColor} onChange={(e) => setNewServiceColor(e.target.value as ColorScheme)} className="px-4 py-2 border border-slate-200 rounded-md outline-none focus:ring-2 focus:ring-indigo-500">
                  {Object.keys(COLOR_MAP).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button type="submit" className="bg-slate-800 text-white px-6 py-2 rounded-md font-bold hover:bg-slate-900 transition-colors">Ajouter</button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {queue.services.map(service => (
                  <div key={service.id} className="flex justify-between items-center p-4 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="font-semibold text-slate-700">{service.name}</span>
                    <button onClick={() => handleRemoveService(service.id)} className="text-slate-300 hover:text-red-500"><Icons.Trash /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AgentView;