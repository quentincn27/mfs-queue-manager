
export type ColorScheme = 'rouge' | 'orange' | 'jaune' | 'vert' | 'cyan' | 'bleu' | 'violet' | 'rose';

export interface Service {
  id: string;
  name: string;
  color: ColorScheme;
}

export interface UserInQueue {
  id: string;
  firstName: string;
  lastName: string;
  serviceId: string;
  code: string;
  timestamp: number;
  status: 'waiting' | 'received';
}

export interface QueueData {
  id: string;
  name: string;
  password?: string;
  services: Service[];
  users: UserInQueue[];
}

export const COLOR_MAP: Record<ColorScheme, { bg: string; border: string; text: string; dot: string }> = {
  rouge: { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', dot: 'bg-red-500' },
  orange: { bg: 'bg-orange-50', border: 'border-orange-500', text: 'text-orange-700', dot: 'bg-orange-500' },
  jaune: { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  vert: { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', dot: 'bg-green-500' },
  cyan: { bg: 'bg-cyan-50', border: 'border-cyan-500', text: 'text-cyan-700', dot: 'bg-cyan-500' },
  bleu: { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-700', dot: 'bg-blue-500' },
  violet: { bg: 'bg-purple-50', border: 'border-purple-500', text: 'text-purple-700', dot: 'bg-purple-500' },
  rose: { bg: 'bg-pink-50', border: 'border-pink-500', text: 'text-pink-700', dot: 'bg-pink-500' },
};
