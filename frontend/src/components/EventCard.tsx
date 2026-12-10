import { useState } from 'react';
import { MapPin, Calendar, Tag, Ticket, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookTickets } from '../api/bookings';
import type { Event } from '../types';

interface Props {
  event: Event;
  onBooked: () => void;
  isAdmin?: boolean;
  onEdit?: (event: Event) => void;
  onDelete?: (id: number) => void;
  onAddSeats?: (event: Event) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  concert: 'bg-purple-100 text-purple-700',
  conference: 'bg-blue-100 text-blue-700',
  sports: 'bg-green-100 text-green-700',
  theatre: 'bg-rose-100 text-rose-700',
};

export default function EventCard({ event, onBooked, isAdmin, onEdit, onDelete, onAddSeats }: Props) {
  const [tickets, setTickets] = useState(1);
  const [isBooking, setIsBooking] = useState(false);
  const [showBookForm, setShowBookForm] = useState(false);

  const isPast = new Date(event.dateTime) <= new Date();
  const isSoldOut = event.seatsAvailable === 0;
  const isDisabled = isPast || isSoldOut;

  async function handleBook() {
    setIsBooking(true);
    try {
      await bookTickets(event.id, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name}!`);
      setShowBookForm(false);
      setTickets(1);
      onBooked();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Booking failed';
      toast.error(msg);
    } finally {
      setIsBooking(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Category banner */}
      <div className="h-2 bg-indigo-600" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-lg font-semibold text-gray-900 leading-tight">{event.name}</h3>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 capitalize ${CATEGORY_COLORS[event.category] ?? 'bg-gray-100 text-gray-600'}`}>
            {event.category}
          </span>
        </div>

        <div className="space-y-1.5 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 shrink-0" />
            <span className="font-medium text-indigo-600">${event.ticketPrice.toFixed(2)}</span>
            <span className="text-gray-400">/ ticket</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 shrink-0" />
            <span className={isSoldOut ? 'text-red-500 font-medium' : 'text-gray-500'}>
              {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
        </div>

        {/* Book section */}
        {!isAdmin && (
          <>
            {showBookForm ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={event.seatsAvailable}
                  value={tickets}
                  onChange={(e) => setTickets(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 border border-gray-300 rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  onClick={handleBook}
                  disabled={isBooking}
                  className="flex-1 bg-indigo-600 text-white py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {isBooking ? 'Booking...' : `Confirm ($${(tickets * event.ticketPrice).toFixed(2)})`}
                </button>
                <button
                  onClick={() => setShowBookForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm px-2"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowBookForm(true)}
                disabled={isDisabled}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                <Ticket className="w-4 h-4" />
                {isPast ? 'Event Ended' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
              </button>
            )}
          </>
        )}

        {/* Admin actions */}
        {isAdmin && (
          <div className="flex gap-2 mt-1">
            <button
              onClick={() => onEdit?.(event)}
              className="flex-1 text-sm border border-indigo-300 text-indigo-600 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onAddSeats?.(event)}
              className="flex-1 text-sm border border-green-300 text-green-600 py-1.5 rounded-lg hover:bg-green-50 transition-colors"
            >
              Add Seats
            </button>
            <button
              onClick={() => onDelete?.(event.id)}
              className="flex-1 text-sm border border-red-300 text-red-600 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
