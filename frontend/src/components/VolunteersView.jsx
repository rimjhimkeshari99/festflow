import { Edit2, Plus, Trash2, UserCheck, X } from 'lucide-react';
import { useState } from 'react';
import { TIME_SLOTS } from '../data/sampleData';

const EMPTY_VOLUNTEER = {
  name: '',
  skillsText: 'Registration, Coordination',
  maxAssignments: 2,
  availableSlots: ['D1-M1', 'D1-M2', 'D2-M1', 'D2-M2'],
};

export default function VolunteersView({
  volunteers,
  events,
  onAddVolunteer,
  onUpdateVolunteer,
  onDeleteVolunteer,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_VOLUNTEER);
  const [error, setError] = useState('');

  const getAssignedCount = (volId) =>
    events.filter(
      (e) => e.status !== 'cancelled' && (e.assignedVolunteerIds || []).includes(volId)
    ).length;

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_VOLUNTEER);
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (vol) => {
    setEditingId(vol.id);
    setForm({
      name: vol.name,
      skillsText: vol.skills.join(', '),
      maxAssignments: vol.maxAssignments,
      availableSlots: vol.availableSlots,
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
      setError('Volunteer name is required.');
      return;
    }
    if (Number(form.maxAssignments) < 1) {
      setError('Max assignments must be at least 1.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      skills: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      maxAssignments: Number(form.maxAssignments),
      availableSlots: form.availableSlots,
    };

    if (editingId) {
      onUpdateVolunteer(editingId, payload);
    } else {
      onAddVolunteer(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Volunteer Management</h2>
          <p className="text-sm text-slate-400">
            Track volunteer skills, shift availability, and maximum assignment limits.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Volunteer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {volunteers.map((vol) => {
          const assigned = getAssignedCount(vol.id);
          return (
            <div
              key={vol.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{vol.name}</h3>
                      <p className="text-xs text-slate-400">
                        Assigned: {assigned} / {vol.maxAssignments} max
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {vol.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Available in {vol.availableSlots.length} slot(s)
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  onClick={() => openEdit(vol)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteVolunteer(vol.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                {editingId ? 'Edit Volunteer' : 'Add Volunteer'}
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
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    placeholder="e.g. Neha Kapoor"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Max Shifts</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={form.maxAssignments}
                    onChange={(e) => setForm({ ...form, maxAssignments: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={form.skillsText}
                  onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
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
                            ? 'bg-sky-600/20 border-sky-500/40 text-sky-200'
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
                  {editingId ? 'Save Changes' : 'Add Volunteer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
