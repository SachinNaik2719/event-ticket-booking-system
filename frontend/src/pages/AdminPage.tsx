import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Plus, X } from 'lucide-react';
import { getEvents, createEvent, updateEvent, deleteEvent, addSeats } from '../api/events';
import EventCard from '../components/EventCard';
import type { Event } from '../types';

type EventFormData = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
};

const EMPTY_FORM: EventFormData = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'concert',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
};

export default function AdminPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formData, setFormData] = useState<EventFormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [addSeatsModal, setAddSeatsModal] = useState<Event | null>(null);
  const [seatCount, setSeatCount] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      setEvents(await getEvents());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  function openCreate() {
    setEditingEvent(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(event: Event) {
    setEditingEvent(event);
    setFormData({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        ticketPrice: parseFloat(formData.ticketPrice),
        seatsAvailable: parseInt(formData.seatsAvailable),
      };
      if (editingEvent) {
        await updateEvent(editingEvent.id, payload);
        toast.success('Event updated.');
      } else {
        await createEvent(payload as Omit<Event, 'id'>);
        toast.success('Event created.');
      }
      setShowForm(false);
      fetchEvents();
    } catch (err: unknown) {
      // Show a friendly message for known error codes
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 409) {
        toast.error('An event with this code already exists.');
      } else if (status === 403) {
        toast.error('Admin access required.');
      } else {
        toast.error('Operation failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this event?')) return;
    try {
      await deleteEvent(id);
      toast.success('Event deleted.');
      fetchEvents();
    } catch {
      toast.error('Failed to delete event.');
    }
  }

  async function handleAddSeats(e: React.FormEvent) {
    e.preventDefault();
    if (!addSeatsModal) return;
    try {
      await addSeats(addSeatsModal.id, parseInt(seatCount));
      toast.success(`Added ${seatCount} seats.`);
      setAddSeatsModal(null);
      setSeatCount('');
      fetchEvents();
    } catch {
      toast.error('Failed to add seats.');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-500">Manage events and seats</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Event
        </button>
      </div>

      {/* Event create/edit modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-5">
              {editingEvent ? 'Edit Event' : 'Create Event'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { label: 'Event Code', key: 'eventCode', type: 'text', placeholder: 'e.g. CONCERT-001' },
                { label: 'Event Name', key: 'name', type: 'text', placeholder: 'e.g. Summer Jazz Night' },
                { label: 'Venue', key: 'venue', type: 'text', placeholder: 'e.g. Madison Square Garden' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type}
                    required
                    value={formData[key as keyof EventFormData]}
                    onChange={(e) => setFormData((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData((f) => ({ ...f, category: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {['concert', 'conference', 'sports', 'theatre'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={formData.dateTime}
                  onChange={(e) => setFormData((f) => ({ ...f, dateTime: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ticket Price ($)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    required
                    value={formData.ticketPrice}
                    onChange={(e) => setFormData((f) => ({ ...f, ticketPrice: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Seats Available</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.seatsAvailable}
                    onChange={(e) => setFormData((f) => ({ ...f, seatsAvailable: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Saving...' : editingEvent ? 'Update Event' : 'Create Event'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add seats modal */}
      {addSeatsModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 relative">
            <button
              onClick={() => setAddSeatsModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Add Seats</h2>
            <p className="text-sm text-gray-500 mb-4">{addSeatsModal.name}</p>
            <form onSubmit={handleAddSeats}>
              <input
                type="number"
                min={1}
                required
                value={seatCount}
                onChange={(e) => setSeatCount(e.target.value)}
                placeholder="Number of seats to add"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Add Seats
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Events grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-56 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium">No events yet</p>
          <p className="text-sm">Create your first event using the button above</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onBooked={fetchEvents}
              isAdmin
              onEdit={openEdit}
              onDelete={handleDelete}
              onAddSeats={setAddSeatsModal}
            />
          ))}
        </div>
      )}
    </div>
  );
}
