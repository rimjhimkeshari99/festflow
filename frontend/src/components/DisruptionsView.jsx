import { AlertTriangle, Building2, DollarSign, History, RotateCcw, UserX } from 'lucide-react';
import { useState } from 'react';

export default function DisruptionsView({
  events,
  venues,
  totalBudget,
  changelog,
  onSimulateSpeakerCancel,
  onSimulateVenueClosure,
  onSimulateBudgetCut,
  onResetSampleData,
}) {
  const scheduledEvents = events.filter((e) => e.status === 'scheduled');
  const openVenues = venues.filter((v) => v.available);

  const [selectedEventId, setSelectedEventId] = useState(scheduledEvents[0]?.id || '');
  const [selectedVenueId, setSelectedVenueId] = useState(openVenues[0]?.id || '');
  const [budgetCutAmount, setBudgetCutAmount] = useState(2500);

  const effectiveEventId = scheduledEvents.some((e) => e.id === selectedEventId)
    ? selectedEventId
    : scheduledEvents[0]?.id || '';
  const effectiveVenueId = openVenues.some((v) => v.id === selectedVenueId)
    ? selectedVenueId
    : openVenues[0]?.id || '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Disruption Simulator</h2>
          <p className="text-sm text-slate-400">
            Inject real-world festival disruptions and inspect the impact &amp; change log.
          </p>
        </div>
        <button
          onClick={onResetSampleData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-medium text-slate-200 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Sample Data
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Speaker Cancellation */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <UserX className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">Speaker Cancellation</h3>
              <p className="text-xs text-slate-400">Marks an active event as disrupted</p>
            </div>
          </div>

          <select
            value={effectiveEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
          >
            {scheduledEvents.length === 0 ? (
              <option value="">No scheduled events left</option>
            ) : (
              scheduledEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} ({ev.speaker})
                </option>
              ))
            )}
          </select>

          <button
            disabled={!effectiveEventId || scheduledEvents.length === 0}
            onClick={() => {
              if (effectiveEventId) onSimulateSpeakerCancel(effectiveEventId);
            }}
            className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-sm font-medium text-white cursor-pointer"
          >
            Trigger Speaker Cancellation
          </button>
        </div>

        {/* 2. Venue Closure */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">Venue Closure</h3>
              <p className="text-xs text-slate-400">Closes a venue &amp; flags its events</p>
            </div>
          </div>

          <select
            value={effectiveVenueId}
            onChange={(e) => setSelectedVenueId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
          >
            {openVenues.length === 0 ? (
              <option value="">All venues are closed</option>
            ) : (
              openVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} (Cap: {v.capacity})
                </option>
              ))
            )}
          </select>

          <button
            disabled={!effectiveVenueId || openVenues.length === 0}
            onClick={() => {
              if (effectiveVenueId) onSimulateVenueClosure(effectiveVenueId);
            }}
            className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-sm font-medium text-white cursor-pointer"
          >
            Trigger Venue Closure
          </button>
        </div>

        {/* 3. Sponsor Budget Reduction */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-white text-sm">Sponsor Budget Reduction</h3>
              <p className="text-xs text-slate-400">
                Current Cap: ${totalBudget.toLocaleString()}
              </p>
            </div>
          </div>

          <input
            type="number"
            min="500"
            step="500"
            value={budgetCutAmount}
            onChange={(e) => setBudgetCutAmount(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
          />

          <button
            disabled={budgetCutAmount <= 0}
            onClick={() => onSimulateBudgetCut(budgetCutAmount)}
            className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-sm font-medium text-white cursor-pointer"
          >
            Reduce Budget by ${Number(budgetCutAmount || 0).toLocaleString()}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-4 h-4 text-indigo-400" />
          <h3 className="text-base font-semibold text-white">Schedule Change Log</h3>
        </div>
        <div className="space-y-3">
          {changelog.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 flex items-start gap-3"
            >
              <AlertTriangle
                className={`w-4 h-4 mt-0.5 shrink-0 ${
                  entry.type === 'baseline' ? 'text-indigo-400' : 'text-amber-400'
                }`}
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white">{entry.title}</p>
                  <span className="text-xs text-slate-500">{entry.timestamp}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">{entry.description}</p>
                <p className="text-xs text-indigo-300 mt-1">Impact: {entry.impact}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
