import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { QueueData } from '../types';
import Layout from '../components/Layout';
import { Icons } from '../constants';

interface DashboardProps {
  queue: QueueData;
}

const Dashboard: React.FC<DashboardProps> = ({ queue }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const search = location.search;

  const actions = [
    {
      title: 'Ajouter un usager',
      desc: 'Inscrire une nouvelle personne',
      icon: <Icons.UserPlus />,
      path: 'agent',
      tab: 'reg',
      color: 'bg-blue-600'
    },
    {
      title: 'Liste des usagers',
      desc: 'Gérer la file d\'attente',
      icon: <Icons.List />,
      path: 'agent',
      tab: 'list',
      color: 'bg-indigo-600'
    },
    {
      title: 'Paramètres',
      desc: 'Services et configuration',
      icon: <Icons.Settings />,
      path: 'agent',
      tab: 'params',
      color: 'bg-slate-600'
    },
    {
      title: 'Vue Écran',
      desc: 'Affichage public salle d\'attente',
      icon: <Icons.Screen />,
      path: 'screen',
      tab: null,
      color: 'bg-emerald-600'
    }
  ];

  const handleNavigation = (path: string, tab: string | null) => {
    const params = new URLSearchParams(search);
    if (tab) params.set('tab', tab);
    navigate(`${path}?${params.toString()}`);
  };

  return (
    <Layout title={queue.name}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12 max-w-5xl mx-auto">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={() => handleNavigation(action.path, action.tab)}
            className="group flex items-center p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-300 transition-all text-left"
          >
            <div className={`p-4 rounded-xl ${action.color} text-white mr-6 group-hover:scale-110 transition-transform`}>
              {React.cloneElement(action.icon as React.ReactElement<any>, { size: 28 })}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">{action.title}</h2>
              <p className="text-sm text-slate-500">{action.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-16 max-w-2xl mx-auto p-6 bg-slate-100 rounded-xl border border-dashed border-slate-300 text-center">
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest">Connecté au serveur de file d'attente</p>
      </div>
    </Layout>
  );
};

export default Dashboard;