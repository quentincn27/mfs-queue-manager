
import React, { useState } from 'react';
import { QueueData, UserInQueue } from '../types';
import Layout from '../components/Layout';
import { Icons } from '../constants';
import { Link, useLocation } from 'react-router-dom';

interface UserViewProps {
  queue: QueueData;
  onUpdate: (updater: (prev: QueueData) => QueueData) => void;
}

const UserView: React.FC<UserViewProps> = ({ queue, onUpdate }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [successInfo, setSuccessInfo] = useState<{ code: string; count: number } | null>(null);
  const location = useLocation();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !serviceId) return;

    const service = queue.services.find(s => s.id === serviceId);
    if (!service) return;

    const prefix = service.name.substring(0, 2).toUpperCase();
    const serviceUsersCount = queue.users.filter(u => u.serviceId === serviceId).length;
    const code = `${prefix}${serviceUsersCount + 1}`;
    
    // Number of people waiting for THIS service
    const peopleAhead = queue.users.filter(u => u.serviceId === serviceId && u.status === 'waiting').length;

    const newUser: UserInQueue = {
      id: Math.random().toString(36).substr(2, 9),
      firstName,
      lastName,
      serviceId,
      code,
      timestamp: Date.now(),
      status: 'waiting'
    };

    onUpdate(prev => ({ ...prev, users: [...prev.users, newUser] }));
    setSuccessInfo({ code, count: peopleAhead });
    setFirstName('');
    setLastName('');
  };

  if (successInfo) {
    return (
      <Layout title={queue.name}>
        <div className="max-w-lg mx-auto mt-12 text-center bg-white p-12 rounded-3xl shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Icons.CheckCircle size={48} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 mb-4">Inscription réussie !</h2>
          <p className="text-slate-500 mb-8">Veuillez patienter dans la salle d'attente, votre tour arrive bientôt.</p>
          
          <div className="bg-slate-50 p-6 rounded-2xl mb-8 border border-slate-200">
            <span className="text-sm font-bold text-slate-400 uppercase tracking-widest block mb-2">Votre Code de passage</span>
            <div className="text-6xl font-black text-indigo-600 tracking-tighter">{successInfo.code}</div>
          </div>

          <p className="text-slate-600 font-medium">
            Il y a <span className="text-indigo-600 font-bold">{successInfo.count}</span> personnes avant vous pour ce service.
          </p>

          <button
            onClick={() => setSuccessInfo(null)}
            className="mt-10 w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-colors shadow-lg"
          >
            Retour au formulaire
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title={queue.name}>
      <div className="max-w-2xl mx-auto mt-8">
        <Link to={`/queue/${queue.id}${location.search}`} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-6">
           <Icons.Home /> <span className="text-sm font-medium">Tableau de bord</span>
        </Link>
        
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-indigo-600 p-8 text-white">
            <h2 className="text-2xl font-bold">Bienvenue</h2>
            <p className="opacity-80">Remplissez les informations suivantes pour obtenir un numéro d'ordre.</p>
          </div>
          
          <form onSubmit={handleRegister} className="p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Prénom</label>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  placeholder="Votre prénom"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nom de famille</label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
                  placeholder="Votre nom"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Sélectionnez le service</label>
              <select
                required
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all appearance-none"
              >
                <option value="">-- Quel est l'objet de votre visite ? --</option>
                {queue.services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <button
              type="submit"
              disabled={queue.services.length === 0}
              className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-lg transform active:scale-[0.98] mt-4"
            >
              S’inscrire à la liste d’attente
            </button>
            {queue.services.length === 0 && <p className="text-red-500 text-sm text-center">Aucun service n'est configuré pour le moment.</p>}
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default UserView;
