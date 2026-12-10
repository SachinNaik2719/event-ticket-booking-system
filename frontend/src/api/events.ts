import apiClient from './client';
import type { Event } from '../types';

export async function getEvents(): Promise<Event[]> {
  const { data } = await apiClient.get('/events');
  return data.events;
}

export async function searchEvents(params: Record<string, string>): Promise<Event[]> {
  const { data } = await apiClient.get('/events/search', { params });
  return data.events;
}

export async function createEvent(payload: Omit<Event, 'id'>) {
  const { data } = await apiClient.post('/events', payload);
  return data.event as Event;
}

export async function updateEvent(id: number, payload: Partial<Omit<Event, 'id'>>) {
  const { data } = await apiClient.put(`/events/${id}`, payload);
  return data.event as Event;
}

export async function deleteEvent(id: number) {
  await apiClient.delete(`/events/${id}`);
}

export async function addSeats(id: number, seats: number) {
  const { data } = await apiClient.post(`/events/${id}/add-seats`, { seats });
  return data.event as Event;
}
