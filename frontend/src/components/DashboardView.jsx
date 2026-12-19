import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  MapPin,
  RotateCcw,
  Users,
} from 'lucide-react';
import { TIME_SLOTS } from '../data/sampleData';

export default function DashboardView({
  events,
  venues,
  volunteers,
  totalBudget,
  onNavigate,
  onResetDemo,
}) {
  const activeEvents = events.filter((e) => e.status !== 'cancelled');
  const completedCount = events.filter((e) => e.status === 'completed').length;
  const disruptedEvents = events.filter((e) => e.status === 'disrupted');
  const scheduledCount = events.filter((e) => e.status === 'scheduled').length;
  const cancelledCount = events.filter((e) => e.status === 'cancelled').length;

  const upcomingEvents = events.filter(
    (e) => e.status === 'scheduled' || e.status === 'disrupted'
  );

  const usedBudget = activeEvents.reduce((sum, e) => sum + Number(e.budgetCost || 0), 0);
  const remainingBudget = totalBudget - usedBudget;

  const openVenues = venues.filter((v) => v.available);
  const activeSeats = openVenues.reduce((s, v) => s + Number(v.capacity || 0), 0);

  const totalMaxShifts = volunteers.reduce((s, v) => s + Number(v.maxAssignments || 0), 0);
  const assignedShifts = activeEvents.reduce(
    (s, e) => s + (e.assignedVolunteerIds ? e.assignedVolunteerIds.length : 0),
    0
  );

  const slotMap = Object.fromEntries(TIME_SLOTS.map((s) => [s.id, s]));
  const venueMap = Object.fromEntries(venues.map((v) => [v.id, v]));

  const eventSubParts = [`${completedCount} completed`, `${scheduledCount + disruptedEvents.length} upcoming`];
  if (cancelledCount > 0) {
    eventSubParts.push(`${cancelledCount} cancelled`);
  }

  const stats = [
    {
      label: 'Total Events',
      value: events.length,
      sub: eventSubParts.join(' · '),
      icon: Calendar,
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
      tab: 'events',
    },
    {
      label: 'Active Venues',
      value: `${openVenues.length} / ${venues.length}`,
      sub: `${activeSeats.toLocaleString()} available seats`,
      icon: MapPin,
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      tab: 'venues',
    },
    {
      label: 'Volunteers',
      value: volunteers.length,
      sub: `${assignedShifts} / ${totalMaxShifts} shifts assigned`,
      icon: Users,
      color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      tab: 'volunteers',
    },
    {
      label: 'Festival Budget',
      value: `$${remainingBudget.toLocaleString()}`,
      sub: `of $${totalBudget.toLocaleString()} remaining`,
      icon: DollarSign,
      color:
        remainingBudget < 0
          ? 'text-rose-400 bg-rose-500/10 border-rose-500/20'
          : 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      tab: 'analytics',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">AetherFest 2026 Overview</h2>
          <p className="text-sm text-slate-400">
            Monitor events, venue readiness, volunteer capacity, and live budget health.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('schedule')}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            View Smart Schedule
          </button>
          <button
            onClick={() => onNavigate('disruptions')}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
          >
            Simulate Disruption
          </button>
          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo
          </button>
        </div>
      </div>

      {disruptedEvents.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-200">
                {disruptedEvents.length} event(s) impacted by active disruptions
              </p>
              <p className="text-xs text-amber-300/80">
                Review the Disruption Simulator or Change Log to inspect affected slots.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('disruptions')}
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold cursor-pointer"
          >
            Inspect
          </button>
        </div>
      )}

      {remainingBudget < 0 && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <p className="text-sm text-rose-200">
            Budget exceeded by <span className="font-bold">${Math.abs(remainingBudget).toLocaleString()}</span>.
            Adjust event costs or sponsor budget before running optimization.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={() => onNavigate(stat.tab)}
              className="text-left rounded-xl border border-slate-800 bg-slate-900/70 p-5 hover:border-slate-700 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">{stat.label}</span>
                <span className={`p-2 rounded-lg border ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-400">{stat.sub}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">
              Upcoming Activities ({upcomingEvents.length})
            </h3>
            <button
              onClick={() => onNavigate('events')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
            >
              Manage all events →
            </button>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              No upcoming scheduled events. Add one from the Events tab.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((ev) => {
                const slot = slotMap[ev.assignedSlot];
                const venue = venueMap[ev.assignedVenueId];
                const isDisrupted = ev.status === 'disrupted';
                return (
                  <div
                    key={ev.id}
                    className={`rounded-lg border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                      isDisrupted
                        ? 'border-amber-500/30 bg-amber-500/5'
                        : 'border-slate-800 bg-slate-950/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-white">{ev.name}</span>
                        <span
                          className={`px-2 py-0.5 text-[11px] font-medium rounded-full ${
                            isDisrupted
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-indigo-500/20 text-indigo-300'
                          }`}
                        >
                          {isDisrupted ? 'Disrupted' : ev.priority + ' Priority'}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {slot ? `${slot.day} · ${slot.label}` : 'Unassigned'}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {venue ? venue.name : 'Unassigned'}
                        </span>
                        <span>{ev.attendees} attendees</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-slate-200">
                        ${Number(ev.budgetCost || 0).toLocaleString()}
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {ev.volunteersRequired} volunteer(s)
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <h3 className="text-base font-semibold text-white">Constraint Health</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-slate-200 font-medium">Completed Events Locked</p>
                <p className="text-xs text-slate-400">
                  {completedCount} completed event(s) cannot be moved.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              {remainingBudget >= 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
              )}
              <div>
                <p className="text-slate-200 font-medium">Budget Cap</p>
                <p className="text-xs text-slate-400">
                  ${usedBudget.toLocaleString()} allocated of ${totalBudget.toLocaleString()}.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-slate-200 font-medium">OR-Tools Engine</p>
                <p className="text-xs text-slate-400">
                  CP-SAT constraint solver integration scheduled for Phase 3.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
