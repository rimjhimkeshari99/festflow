import { CheckCircle2, Edit2, MapPin, Plus, Trash2, X, XCircle } from 'lucide-react';
import { useState } from 'react';
import { TIME_SLOTS } from '../data/sampleData';

const EMPTY_VENUE = {
  name: '',
  capacity: 150,
  facilitiesText: 'Projector, WiFi, AC',
  available: true,
  availableSlots: TIME_SLOTS.map((s) => s.id),
};

export default function VenuesView({ venues, onAddVenue, onUpdateVenue, onDeleteVenue }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_VENUE);
  const [error, setError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_VENUE);
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (venue) => {
    setEditingId(venue.id);
    setForm({
      name: venue.name,
      capacity: venue.capacity,
      facilitiesText: venue.facilities.join(', '),
      available: venue.available,
      availableSlots: venue.availableSlots,
    });
    setError('');
    setIsModalOpen(true);
  };

  const toggleSlot = (slotId) => {
    setForm((prev) => ({
      ...prev,
      availableSlots: prev.availableSlots.includes(slotId)
        ? prev.availableSlots.filter((id) => id !== slotId)
        : [...prev.availableSlots, slotId],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Venue name is required.');
      return;
    }
    if (Number(form.capacity) <= 0) {
      setError('Capacity must be greater than 0.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      capacity: Number(form.capacity),
      facilities: form.facilitiesText
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean),
      available: form.available,
      availableSlots: form.availableSlots,
    };

    if (editingId) {
      onUpdateVenue(editingId, payload);
    } else {
      onAddVenue(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Venue Management</h2>
          <p className="text-sm text-slate-400">
            Configure room capacities, facilities, and time-slot availability.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Venue
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {venues.map((venue) => (
          <div
            key={venue.id}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{venue.name}</h3>
                    <p className="text-xs text-slate-400">Capacity: {venue.capacity} seats</p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border ${
                    venue.available
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  }`}
                >
                  {venue.available ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Available
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3" /> Closed
                    </>
                  )}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {venue.facilities.map((fac) => (
                  <span
                    key={fac}
                    className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs"
                  >
                    {fac}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">
                Open slots: {venue.availableSlots.length} / {TIME_SLOTS.length}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                onClick={() => onUpdateVenue(venue.id, { ...venue, available: !venue.available })}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                {venue.available ? 'Mark Closed' : 'Mark Available'}
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(venue)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteVenue(venue.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                {editingId ? 'Edit Venue' : 'Add Venue'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">Venue Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    placeholder="e.g. Lecture Hall C"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Facilities (comma separated)
                </label>
                <input
                  type="text"
                  value={form.facilitiesText}
                  onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">Available Time Slots</label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const checked = form.availableSlots.includes(slot.id);
                    return (
                      <button
                        type="button"
                        key={slot.id}
                        onClick={() => toggleSlot(slot.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs text-left border cursor-pointer ${
                          checked
                            ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {slot.day} · {slot.label}
                      </button>
                    );
                  })}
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
                  {editingId ? 'Save Changes' : 'Add Venue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
