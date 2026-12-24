import {  useState } from 'react';
import {
  LayoutGrid, Package as PackageIcon, CalendarDays, Sparkles, Settings, ChevronLeft,
  Sparkle, X, ExternalLink, CheckCircle2,
} from 'lucide-react';
import type { AgencySettings } from '../lib/types';

interface Props {
  view: string;
  onNavigate: (v: string) => void;
  onOpenAi: () => void;
  settings: AgencySettings;
}

const NAV = [
  { id: 'browser', label: 'Models Browser', icon: LayoutGrid },
  { id: 'packages', label: 'Smart Packages', icon: PackageIcon },
  { id: 'booking', label: 'Booking & Calendar', icon: CalendarDays },
  { id: 'settings', label: 'Settings & Agency Brand', icon: Settings },
];

export default function Sidebar({ view, onNavigate, onOpenAi, settings }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const sharePackage = () => {
    const url = `${window.location.origin}${window.location.pathname}#/casting/demo-link`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <aside
      className={`h-screen flex flex-col bg-white border-r border-[#E5E5E5] transition-all duration-300 ${
        collapsed ? 'w-[76px]' : 'w-[264px]'
      }`}
    >
      <div className="flex items-center gap-3 px-5 h-16 border-b border-[#E5E5E5]">
        <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center shrink-0">
          <Sparkle className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#111111] tracking-tight truncate">{settings.logoText}</p>
            <p className="text-[11px] text-[#8A8A8A] truncate">{settings.city}</p>
          </div>
        )}
      </div>

      <nav className="px-3 pt-4 space-y-0.5">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = view === n.id;
          return (
            <button
              key={n.id}
              onClick={() => onNavigate(n.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                active ? 'bg-[#F8F8F7] text-[#111111]' : 'text-[#6B6B6B] hover:bg-[#FAFAF9] hover:text-[#111111]'
              }`}
              title={n.label}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{n.label}</span>}
              {!collapsed && n.id === 'booking' && (
                <span className="ml-auto text-[9px] uppercase tracking-wider font-semibold text-[#B0B0B0] border border-[#E5E5E5] rounded px-1.5 py-0.5">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-3 mt-6">
        <button
          onClick={onOpenAi}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-[#111111] text-white text-[13px] font-medium hover:bg-[#2A2A2A] transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title="AI Co-Pilot"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          {!collapsed && 'AI Co-Pilot'}
        </button>
        {!collapsed && (
          <p className="text-[11px] text-[#B0B0B0] mt-2 px-3 leading-relaxed">
            Incolla un messaggio WhatsApp e lascia che l&apos;AI filtri le modelle.
          </p>
        )}
      </div>

      <div className="mt-auto px-3 pb-4">
        {view === 'packages' && !collapsed && (
          <button
            onClick={sharePackage}
            className="w-full flex items-center gap-2 px-3 py-2 mb-2 rounded-lg border border-[#E5E5E5] text-[12px] text-[#111111] hover:bg-[#F8F8F7] transition-colors"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <ExternalLink className="w-3.5 h-3.5" />}
            {copied ? 'Link copiato' : 'Copia link demo casting'}
          </button>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] text-[#8A8A8A] hover:bg-[#F8F8F7] hover:text-[#111111] transition-colors"
        >
          <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && 'Comprimi'}
        </button>
      </div>

      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          className="hidden"
          aria-label="expand"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </aside>
  );
}
