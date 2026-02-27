import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, useNavigate, useParams, useSearchParams, Navigate } from 'react-router-dom';
import { QueueData } from './types';
import Home from './views/Home';
import Dashboard from './views/Dashboard';
import AgentView from './views/AgentView';
import ScreenView from './views/ScreenView';

// --- CONFIGURATION ---
const SERVER_URL = import.meta.env.VITE_SERVER_URL;
const NOTIFICATION_SOUND = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';

const App: React.FC = () => {
  const [queues, setQueues] = useState<Record<string, QueueData>>({});
  const [isLoaded, setIsLoaded] = useState(false);
  const prevTicketsCount = useRef<Record<string, number>>({});

  // 1. INITIALISATION : Notifications
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // 2. BOUCLE DE SYNCHRONISATION ET NETTOYAGE JOURNALIER
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(SERVER_URL);
        if (!response.ok) throw new Error('Erreur réseau');
        
        let data: Record<string, QueueData> = await response.json();

        // --- NETTOYAGE AUTO CHAQUE MATIN ---
        const today = new Date().toLocaleDateString();
        const lastReset = localStorage.getItem('last_daily_reset');

        if (lastReset !== today && Object.keys(data).length > 0) {
          Object.keys(data).forEach(id => {
            data[id].users = []; // On vide les gens mais on garde les services
          });

          await fetch(SERVER_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });

          localStorage.setItem('last_daily_reset', today);
        }

        // --- NOTIFICATIONS NOUVEAUX ARRIVANTS ---
        Object.keys(data).forEach(id => {
          const currentCount = data[id].users.length;
          const previousCount = prevTicketsCount.current[id] || 0;
          if (currentCount > previousCount) {
            triggerAlert(data[id].name);
          }
          prevTicketsCount.current[id] = currentCount;
        });

        setQueues(data);
        setIsLoaded(true);
        
        // --- SAUVEGARDE LOCALE DE SÉCURITÉ ---
        localStorage.setItem('queues_storage', JSON.stringify(data));

      } catch (err) {
        console.error("Erreur liaison serveur :", err);
        // Si serveur HS, on charge le secours local
        const saved = localStorage.getItem('queues_storage');
        if (saved && !isLoaded) {
          setQueues(JSON.parse(saved));
          setIsLoaded(true);
        }
      }
    };

    const triggerAlert = (queueName: string) => {
      if (Notification.permission === "granted") {
        new Notification("Nouvel usager !", {
          body: `Une personne s'est ajoutée à la file : ${queueName}`,
          icon: "/vite.svg"
        });
      }
      new Audio(NOTIFICATION_SOUND).play().catch(() => {});
    };

    fetchData();
    const interval = setInterval(fetchData, 2000); 
    return () => clearInterval(interval);
  }, [isLoaded]);

  // 3. ACTIONS DE MISE À JOUR
  const updateQueue = async (queueId: string, updater: (prev: QueueData) => QueueData) => {
    const currentQueue = queues[queueId];
    if (!currentQueue) return;

    const updatedQueue = updater(currentQueue);
    const updatedQueues = { ...queues, [queueId]: updatedQueue };

    setQueues(updatedQueues); 

    try {
      await fetch(SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedQueues)
      });
      localStorage.setItem('queues_storage', JSON.stringify(updatedQueues));
    } catch (err) {
      console.error("Erreur sauvegarde serveur :", err);
    }
  };

  // 4. CRÉATION D'UNE NOUVELLE FILE
  const createQueue = async (name: string, password?: string) => {
    const id = btoa(name + Date.now()).replace(/[^a-zA-Z0-9]/g, '').slice(0, 8);
    const newQueue: QueueData = {
      id,
      name,
      password,
      services: [],
      users: []
    };

    const updatedQueues = { ...queues, [id]: newQueue };
    setQueues(updatedQueues);

    try {
      await fetch(SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedQueues)
      });
      localStorage.setItem('queues_storage', JSON.stringify(updatedQueues));
      window.location.hash = `#/queue/${id}`;
    } catch (err) {
      console.error("Erreur création :", err);
      window.location.hash = `#/queue/${id}`;
    }
    return id;
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home onCreate={createQueue} />} />
        <Route 
          path="/queue/:id/*" 
          element={<QueueLoader queues={queues} isLoaded={isLoaded} updateQueue={updateQueue} />} 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

// --- COMPOSANT LOADER ---
interface QueueLoaderProps {
  queues: Record<string, QueueData>;
  isLoaded: boolean;
  updateQueue: (id: string, updater: (prev: QueueData) => QueueData) => void;
}

const QueueLoader: React.FC<QueueLoaderProps> = ({ queues, isLoaded, updateQueue }) => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const pwd = searchParams.get('pwd');
  const navigate = useNavigate();
  
  const queue = id ? queues[id] : null;

  useEffect(() => {
    if (isLoaded && id && !queues[id]) {
      navigate('/');
    }
  }, [isLoaded, id, queues, navigate]);

  if (!isLoaded || !queue) {
    return (
      <div className="flex items-center justify-center min-h-screen font-sans">
        <h2 className="text-xl text-slate-500 animate-pulse">Chargement des données Mairie...</h2>
      </div>
    );
  }

  if (queue.password && queue.password !== pwd) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <h2 className="text-xl font-bold">Accès protégé</h2>
        <button onClick={() => navigate('/')} className="px-4 py-2 bg-slate-800 text-white rounded">Retour</button>
      </div>
    );
  }

  return (
    <Routes>
      <Route index element={<Dashboard queue={queue} />} />
      <Route path="agent" element={<AgentView queue={queue} onUpdate={(updater) => id && updateQueue(id, updater)} />} />
      <Route path="screen" element={<ScreenView queue={queue} />} />
    </Routes>
  );
};

export default App;