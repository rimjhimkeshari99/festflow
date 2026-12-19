import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';

const EMPTY_FORM = {
  name: '',
  category: 'Workshop',
  attendees: 100,
  durationHours: 2,
  priority: 'Medium',
  budgetCost: 1000,
  volunteersRequired: 1,
  speaker: '',
  status: 'scheduled',
};

export default function EventsView({ events, onAddEvent, onUpdateEvent, onDeleteEvent }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const filtered = events.filter((ev) => {
    const matchesQuery =
      ev.name.toLowerCase().includes(query.toLowerCase()) ||
      ev.category.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ev.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (ev) => {
    setEditingId(ev.id);
    setForm({
      name: ev.name,
      category: ev.category,
      attendees: ev.attendees,
      durationHours: ev.durationHours,
      priority: ev.priority,
      budgetCost: ev.budgetCost,
      volunteersRequired: ev.volunteersRequired,
      speaker: ev.speaker || '',
      status: ev.status,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Event name is required.');
      return;
    }
    if (Number(form.attendees) <= 0 || Number(form.durationHours) <= 0) {
      setError('Attendees and duration must be greater than 0.');
      return;
    }
    if (Number(form.budgetCost) < 0 || Number(form.volunteersRequired) < 0) {
      setError('Budget and volunteer count cannot be negative.');
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      speaker: form.speaker.trim() || 'TBA',
      attendees: Number(form.attendees),
      durationHours: Number(form.durationHours),
      budgetCost: Number(form.budgetCost),
      volunteersRequired: Number(form.volunteersRequired),
    };

    if (editingId) {
      onUpdateEvent(editingId, payload);
    } else {
      onAddEvent(payload);
    }
    setIsModalOpen(false);
  };

  const badgeClass = (status) => {
    if (status === 'completed') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    if (status === 'disrupted') return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    if (status === 'cancelled') return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Event Management</h2>
          <p className="text-sm text-slate-400">
            Create, edit, or remove festival events and set their resource requirements.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Event
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by name or category..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="disrupted">Disrupted</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
              <th className="py-3.5 px-4">Event</th>
              <th className="py-3.5 px-4">Attendees</th>
              <th className="py-3.5 px-4">Duration</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Budget</th>
              <th className="py-3.5 px-4">Volunteers</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-sm">
            {filtered.map((ev) => (
              <tr key={ev.id} className="hover:bg-slate-800/40">
                <td className="py-3.5 px-4">
                  <p className="font-medium text-white">{ev.name}</p>
                  <p className="text-xs text-slate-400">
                    {ev.category} · {ev.speaker}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-slate-300">{ev.attendees}</td>
                <td className="py-3.5 px-4 text-slate-300">{ev.durationHours}h</td>
                <td className="py-3.5 px-4 text-slate-300">{ev.priority}</td>
                <td className="py-3.5 px-4 text-slate-300">${ev.budgetCost.toLocaleString()}</td>
                <td className="py-3.5 px-4 text-slate-300">{ev.volunteersRequired}</td>
                <td className="py-3.5 px-4">
                  <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${badgeClass(ev.status)}`}>
                    {ev.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => openEdit(ev)}
                    title="Edit event"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteEvent(ev.id)}
                    title="Delete event"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No matching events found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                {editingId ? 'Edit Event' : 'Create New Event'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Event Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Cloud Native Workshop"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  >
                    <option>Workshop</option>
                    <option>Keynote</option>
                    <option>Hackathon</option>
                    <option>Competition</option>
                    <option>Cultural</option>
                    <option>Ceremony</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Speaker / Lead</label>
                  <input
                    type="text"
                    value={form.speaker}
                    onChange={(e) => setForm({ ...form, speaker: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    placeholder="e.g. Dr. Sen"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Attendees</label>
                  <input
                    type="number"
                    min="1"
                    value={form.attendees}
                    onChange={(e) => setForm({ ...form, attendees: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Hours</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={form.durationHours}
                    onChange={(e) => setForm({ ...form, durationHours: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Budget ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.budgetCost}
                    onChange={(e) => setForm({ ...form, budgetCost: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Volunteers</label>
                  <input
                    type="number"
                    min="0"
                    value={form.volunteersRequired}
                    onChange={(e) => setForm({ ...form, volunteersRequired: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed (Locked)</option>
                    <option value="disrupted">Disrupted</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
