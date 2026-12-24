import { Search, Bell } from 'lucide-react';
import type { AgencySettings } from '../lib/types';

interface Props {
  query: string;
  onQuery: (q: string) => void;
  placeholder: string;
  settings: AgencySettings;
}

export default function Topbar({ query, onQuery, placeholder, settings }: Props) {
  return (
    <header className="h-16 flex items-center gap-4 px-6 border-b border-[#E5E5E5] bg-white/90 backdrop-blur sticky top-0 z-30">
      <div className="relative flex-1 max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8A8A]" />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2 text-[13px] bg-[#F8F8F7] border border-transparent rounded-lg outline-none focus:bg-white focus:border-[#E5E5E5] transition-colors placeholder:text-[#B0B0B0]"
        />
      </div>
      <div className="ml-auto flex items-center gap-3">
        <button className="relative p-2 text-[#6B6B6B] hover:text-[#111111] transition-colors" aria-label="Notifiche">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
        </button>
        <div className="h-8 w-8 rounded-full bg-[#111111] text-white flex items-center justify-center text-[11px] font-semibold tracking-wide">
          {settings.logoText.slice(0, 2).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
