import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import AnalyticsView from './components/AnalyticsView';
import DashboardView from './components/DashboardView';
import DisruptionsView from './components/DisruptionsView';
import EventsView from './components/EventsView';
import ScheduleView from './components/ScheduleView';
import Sidebar from './components/Sidebar';
import VenuesView from './components/VenuesView';
import VolunteersView from './components/VolunteersView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [totalBudget, setTotalBudget] = useState(15000);
  const [changelog, setChangelog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  const applyState = useCallback((data) => {
    setEvents(data.events);
    setVenues(data.venues);
    setVolunteers(data.volunteers);
    setTotalBudget(data.totalBudget);
    setChangelog(data.changelog);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      setApiError('');
      const data = await api.getState();
      applyState(data);
    } catch (err) {
      setApiError(err.message || 'Failed to connect to FestFlow backend API.');
    } finally {
      setLoading(false);
    }
  }, [applyState]);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const runAction = async (fn) => {
    try {
      setApiError('');
      const result = await fn();
      if (result && Array.isArray(result.events)) {
        applyState(result);
      } else {
        await refreshState();
      }
    } catch (err) {
      setApiError(err.message || 'Operation failed.');
    }
  };

  // Event CRUD
  const handleAddEvent = (payload) => runAction(() => api.createEvent(payload));
  const handleUpdateEvent = (id, payload) => runAction(() => api.updateEvent(id, payload));
  const handleDeleteEvent = (id) => runAction(() => api.deleteEvent(id));
  const handleToggleComplete = (id) => runAction(() => api.toggleEventComplete(id));

  // Venue CRUD
  const handleAddVenue = (payload) => runAction(() => api.createVenue(payload));
  const handleUpdateVenue = (id, payload) => runAction(() => api.updateVenue(id, payload));
  const handleDeleteVenue = (id) => runAction(() => api.deleteVenue(id));

  // Volunteer CRUD
  const handleAddVolunteer = (payload) => runAction(() => api.createVolunteer(payload));
  const handleUpdateVolunteer = (id, payload) => runAction(() => api.updateVolunteer(id, payload));
  const handleDeleteVolunteer = (id) => runAction(() => api.deleteVolunteer(id));

  // Disruption Simulators & Reset
  const handleSimulateSpeakerCancel = (eventId) =>
    runAction(() => api.simulateSpeakerCancel(eventId));
  const handleSimulateVenueClosure = (venueId) =>
    runAction(() => api.simulateVenueClosure(venueId));
  const handleSimulateBudgetCut = (cutAmount) =>
    runAction(() => api.simulateBudgetCut(cutAmount));
  const handleResetSampleData = () => runAction(() => api.resetDemo());

  const disruptedCount = events.filter((e) => e.status === 'disrupted').length;

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        disruptedCount={disruptedCount}
      />
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {apiError && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-center justify-between gap-4 text-sm text-rose-200">
              <span>Backend error: {apiError}</span>
              <button
                onClick={refreshState}
                className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-medium cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Loading FestFlow data from SQLite backend...
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  events={events}
                  venues={venues}
                  volunteers={volunteers}
                  totalBudget={totalBudget}
                  onNavigate={setActiveTab}
                  onResetDemo={handleResetSampleData}
                />
              )}
              {activeTab === 'events' && (
                <EventsView
                  events={events}
                  onAddEvent={handleAddEvent}
                  onUpdateEvent={handleUpdateEvent}
                  onDeleteEvent={handleDeleteEvent}
                />
              )}
              {activeTab === 'venues' && (
                <VenuesView
                  venues={venues}
                  onAddVenue={handleAddVenue}
                  onUpdateVenue={handleUpdateVenue}
                  onDeleteVenue={handleDeleteVenue}
                />
              )}
              {activeTab === 'volunteers' && (
                <VolunteersView
                  volunteers={volunteers}
                  events={events}
                  onAddVolunteer={handleAddVolunteer}
                  onUpdateVolunteer={handleUpdateVolunteer}
                  onDeleteVolunteer={handleDeleteVolunteer}
                />
              )}
              {activeTab === 'schedule' && (
                <ScheduleView
                  events={events}
                  venues={venues}
                  volunteers={volunteers}
                  onToggleComplete={handleToggleComplete}
                />
              )}
              {activeTab === 'disruptions' && (
                <DisruptionsView
                  events={events}
                  venues={venues}
                  totalBudget={totalBudget}
                  changelog={changelog}
                  onSimulateSpeakerCancel={handleSimulateSpeakerCancel}
                  onSimulateVenueClosure={handleSimulateVenueClosure}
                  onSimulateBudgetCut={handleSimulateBudgetCut}
                  onResetSampleData={handleResetSampleData}
                />
              )}
              {activeTab === 'analytics' && (
                <AnalyticsView
                  events={events}
                  venues={venues}
                  volunteers={volunteers}
                  totalBudget={totalBudget}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
