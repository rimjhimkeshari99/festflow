import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

export default function AnalyticsView({ events, venues, volunteers, totalBudget }) {
  const activeEvents = events.filter((e) => e.status !== 'cancelled');
  const usedBudget = activeEvents.reduce((s, e) => s + Number(e.budgetCost || 0), 0);

  const budgetByCategory = Object.values(
    activeEvents.reduce((acc, ev) => {
      if (!acc[ev.category]) {
        acc[ev.category] = { name: ev.category, value: 0 };
      }
      acc[ev.category].value += Number(ev.budgetCost || 0);
      return acc;
    }, {})
  );

  const venueUtilization = venues.map((v) => {
    const bookedCount = activeEvents.filter((e) => e.assignedVenueId === v.id).length;
    const totalSlots = Math.max(v.availableSlots.length, 1);
    const pct = Math.round((bookedCount / totalSlots) * 100);
    return {
      name: v.name.length > 16 ? v.name.slice(0, 15) + '…' : v.name,
      utilization: pct,
      booked: bookedCount,
    };
  });

  const volunteerWorkload = volunteers.map((vol) => {
    const assigned = activeEvents.filter((e) =>
      (e.assignedVolunteerIds || []).includes(vol.id)
    ).length;
    return {
      name: vol.name.split(' ')[0],
      assigned,
      max: vol.maxAssignments,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Festival Analytics</h2>
        <p className="text-sm text-slate-400">
          Live breakdown of budget allocation, venue utilization, and volunteer workload.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-white">Budget Usage by Category</h3>
            <span className="text-xs text-slate-400">
              ${usedBudget.toLocaleString()} / ${totalBudget.toLocaleString()}
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={budgetByCategory}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ name, value }) => `${name}: $${value}`}
                >
                  {budgetByCategory.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <h3 className="text-base font-semibold text-white mb-4">Venue Utilization (%)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={venueUtilization}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="utilization" name="Utilization %" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <h3 className="text-base font-semibold text-white mb-4">
            Volunteer Workload vs. Max Assignments
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volunteerWorkload}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.5rem',
                    color: '#f8fafc',
                  }}
                />
                <Legend />
                <Bar dataKey="assigned" name="Assigned Shifts" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="max" name="Max Limit" fill="#334155" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
