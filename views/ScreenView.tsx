
import React from 'react';
import { QueueData, COLOR_MAP } from '../types';
import Layout from '../components/Layout';
import { Icons } from '../constants';
import { Link, useLocation } from 'react-router-dom';

interface ScreenViewProps {
  queue: QueueData;
}

const ScreenView: React.FC<ScreenViewProps> = ({ queue }) => {
  const location = useLocation();

  // Group waiting users by service
  const serviceGroups = queue.services.map(service => {
    const waitingUsers = queue.users
      .filter(u => u.serviceId === service.id && u.status === 'waiting')
      .sort((a, b) => a.timestamp - b.timestamp);
    
    return {
      service,
      users: waitingUsers
    };
  });

  return (
    <Layout title={queue.name}>
      <div className="mb-6 flex justify-between items-center">
        <Link to={`/queue/${queue.id}${location.search}`} className="flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-colors">
          <Icons.Home /> <span className="text-sm font-medium">Tableau de bord</span>
        </Link>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Affichage Public
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {serviceGroups.map(({ service, users }) => (
          <div key={service.id} className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden flex flex-col h-full">
            {/* Header du Service */}
            <div className={`p-6 border-b-4 text-center ${COLOR_MAP[service.color].bg} ${COLOR_MAP[service.color].border}`}>
              <h2 className={`text-2xl font-black uppercase tracking-widest ${COLOR_MAP[service.color].text}`}>
                {service.name}
              </h2>
            </div>
            
            {/* Liste des codes en colonne */}
            <div className="flex-1 p-6">
              {users.length > 0 ? (
                <div className="flex flex-col gap-4">
                  {users.map((user, index) => (
                    <div 
                      key={user.id} 
                      className={`
                        flex items-center justify-center py-4 px-6 rounded-2xl border-2 transition-all
                        ${index === 0 
                          ? `scale-105 shadow-md ${COLOR_MAP[service.color].border} bg-white z-10` 
                          : 'bg-slate-50 border-transparent opacity-70'
                        }
                      `}
                    >
                      <div className="flex flex-col items-center">
                        {index === 0 && (
                          <span className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${COLOR_MAP[service.color].text}`}>
                            Prochain
                          </span>
                        )}
                        <span className={`
                          font-black tracking-tight
                          ${index === 0 ? 'text-5xl' : 'text-3xl text-slate-600'}
                        `}>
                          {user.code}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-slate-300 italic text-center">
                  <div className="mb-2 opacity-20">
                    <Icons.User size={48} />
                  </div>
                  <p>Aucun usager en attente</p>
                </div>
              )}
            </div>
            
            {/* Footer informatif si nécessaire */}
            {users.length > 0 && (
              <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Total : {users.length} en attente
                </span>
              </div>
            )}
          </div>
        ))}

        {queue.services.length === 0 && (
          <div className="col-span-full py-32 text-center text-slate-400">
            <div className="max-w-md mx-auto">
              <Icons.Screen size={80} className="mx-auto mb-6 opacity-10" />
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Configuration requise</h3>
              <p className="text-slate-500">Veuillez ajouter des services dans l'espace "Paramètres" de la vue Agent pour les voir s'afficher ici.</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ScreenView;
