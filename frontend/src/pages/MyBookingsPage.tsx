import { useState, useEffect } from 'react';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getMyBookings, cancelBooking } from '../api/bookings';
import type { Booking } from '../types';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<number | null>(null);

  async function fetchBookings() {
    setLoading(true);
    try {
      setBookings(await getMyBookings());
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBookings();
  }, []);

  async function handleCancel(bookingId: number) {
    setCancelling(bookingId);
    try {
      await cancelBooking(bookingId);
      toast.success('Booking cancelled. Seats returned.');
      fetchBookings();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cancellation failed';
      toast.error(msg);
    } finally {
      setCancelling(null);
    }
  }

  function canCancel(booking: Booking) {
    return booking.status === 'confirmed' && new Date(booking.event.dateTime) > new Date();
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-gray-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">My Bookings</h1>
      <p className="text-gray-500 mb-6">Track and manage your event bookings</p>

      {bookings.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-medium">No bookings yet</p>
          <p className="text-sm">Head to Events to book your first ticket</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className={`bg-white rounded-2xl border p-5 ${
                booking.status === 'cancelled' ? 'border-gray-200 opacity-60' : 'border-gray-100 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">{booking.event.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        booking.status === 'confirmed'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {booking.event.venue}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(booking.event.dateTime).toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5" />
                      {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                    </div>
                    <div className="font-medium text-indigo-600">
                      Total: ${booking.totalPrice.toFixed(2)}
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-2">
                    Booked on {new Date(booking.bookedAt).toLocaleDateString()}
                  </p>
                </div>

                {canCancel(booking) && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancelling === booking.id}
                    className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 shrink-0"
                  >
                    <XCircle className="w-4 h-4" />
                    {cancelling === booking.id ? 'Cancelling...' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
