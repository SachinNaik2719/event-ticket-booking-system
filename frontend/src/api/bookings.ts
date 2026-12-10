import apiClient from './client';
import type { Booking } from '../types';

export async function bookTickets(eventId: number, tickets: number): Promise<Booking> {
  const { data } = await apiClient.post(`/events/${eventId}/book`, { tickets });
  return data.booking;
}

export async function getMyBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get('/bookings/me');
  return data.bookings;
}

export async function cancelBooking(bookingId: number): Promise<Booking> {
  const { data } = await apiClient.post(`/bookings/${bookingId}/cancel`);
  return data.booking;
}
