import {
  Activity,
  AlertTriangle,
  BarChart3,
  Calendar,
  CalendarClock,
  LayoutDashboard,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'venues', label: 'Venues', icon: MapPin },
  { id: 'volunteers', label: 'Volunteers', icon: Users },
  { id: 'schedule', label: 'Smart Schedule', icon: CalendarClock },
  { id: 'disruptions', label: 'Disruption Sim', icon: AlertTriangle },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({ activeTab, onSelectTab, disruptedCount }) {
  return (
    <aside className="w-64 shrink-0 border-r border-slate-800 bg-slate-900/70 flex flex-col">
      <div className="p-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">FestFlow</h1>
            <p className="text-xs text-slate-400">College Festival Planner</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                {item.label}
              </span>
              {item.id === 'disruptions' && disruptedCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {disruptedCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="rounded-xl bg-slate-800/60 border border-slate-700/60 p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
            <Activity className="w-3.5 h-3.5" />
            <span>Phase 1 · Frontend Preview</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Running with local sample data. FastAPI + OR-Tools CP-SAT engine connects in Phases 2–3.
          </p>
        </div>
      </div>
    </aside>
  );
}
