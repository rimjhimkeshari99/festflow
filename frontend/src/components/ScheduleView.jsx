import { CalendarClock, Cpu, Info, Lock, MapPin, Users } from 'lucide-react';
import { useState } from 'react';
import { TIME_SLOTS } from '../data/sampleData';

export default function ScheduleView({ events, venues, volunteers, onToggleComplete }) {
  const [selectedDay, setSelectedDay] = useState('All');
  const [optimizerNotice, setOptimizerNotice] = useState(false);

  const venueMap = Object.fromEntries(venues.map((v) => [v.id, v]));
  const volunteerMap = Object.fromEntries(volunteers.map((v) => [v.id, v]));

  const visibleSlots = TIME_SLOTS.filter(
    (s) => selectedDay === 'All' || s.day === selectedDay
  );

  const unassignedEvents = events.filter(
    (e) => e.status !== 'cancelled' && (!e.assignedSlot || !e.assignedVenueId)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Smart Schedule</h2>
          <p className="text-sm text-slate-400">
            Baseline sample schedule. Completed events are locked and cannot be moved.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-900 border border-slate-800 p-1">
            {['All', 'Day 1', 'Day 2'].map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  selectedDay === day
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <button
            onClick={() => setOptimizerNotice((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            Run OR-Tools Optimizer
          </button>
        </div>
      </div>

      {optimizerNotice && (
        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-sm text-indigo-100">
            <p className="font-semibold">Phase 1 Frontend Preview</p>
            <p className="text-xs text-indigo-200/80 mt-1">
              We do not fake optimization on the frontend. In Phase 3, clicking this button will
              call the Python FastAPI + Google OR-Tools CP-SAT solver to compute a mathematically
              verified schedule respecting venue capacities, volunteer limits, budget caps, and locked
              completed events.
            </p>
          </div>
        </div>
      )}

      {unassignedEvents.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <p className="text-sm font-semibold text-amber-200 mb-2">
            Unassigned / Pending Optimization ({unassignedEvents.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {unassignedEvents.map((ev) => (
              <span
                key={ev.id}
                className="px-3 py-1 rounded-lg bg-slate-900 border border-amber-500/30 text-xs text-amber-200"
              >
                {ev.name} ({ev.attendees} attendees)
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {visibleSlots.map((slot) => {
          const slotEvents = events.filter(
            (e) => e.assignedSlot === slot.id && e.status !== 'cancelled'
          );
          return (
            <div
              key={slot.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <CalendarClock className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold text-white">
                  {slot.day} · {slot.label}
                </h3>
                <span className="text-xs text-slate-500">({slot.id})</span>
              </div>

              {slotEvents.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2">No events in this slot.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {slotEvents.map((ev) => {
                    const venue = venueMap[ev.assignedVenueId];
                    const assignedVols = (ev.assignedVolunteerIds || [])
                      .map((id) => volunteerMap[id]?.name)
                      .filter(Boolean);
                    const isCompleted = ev.status === 'completed';
                    const isDisrupted = ev.status === 'disrupted';

                    return (
                      <div
                        key={ev.id}
                        className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                          isDisrupted
                            ? 'border-amber-500/40 bg-amber-500/5'
                            : isCompleted
                            ? 'border-emerald-500/30 bg-emerald-500/5'
                            : 'border-slate-800 bg-slate-950/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium text-sm text-white">{ev.name}</p>
                            <span
                              className={`px-2 py-0.5 text-[11px] rounded-full font-medium ${
                                isCompleted
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : isDisrupted
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-indigo-500/20 text-indigo-300'
                              }`}
                            >
                              {ev.status}
                            </span>
                          </div>
                          <div className="mt-2 space-y-1 text-xs text-slate-400">
                            <p className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-500" />
                              {venue
                                ? `${venue.name} (${ev.attendees}/${venue.capacity} seats)`
                                : 'No venue assigned'}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-slate-500" />
                              {assignedVols.length > 0
                                ? assignedVols.join(', ')
                                : 'No volunteers assigned'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                          <span className="text-xs text-slate-400">
                            Budget: ${ev.budgetCost.toLocaleString()}
                          </span>
                          <button
                            onClick={() => onToggleComplete(ev.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
                          >
                            <Lock className="w-3 h-3" />
                            {isCompleted ? 'Unlock Event' : 'Mark Completed'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
