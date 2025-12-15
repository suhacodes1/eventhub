import api from "./api";

/** The current user's existing feedback (used to prefill the form). */
export type MyFeedback = { rating: number; comment?: string };

/** A single feedback row for an event. */
export type EventFeedback = {
  id: number;
  rating: number;
  comment?: string | null;
  createdAt?: string;
  authorName?: string;
};

export async function postFeedback(
  eventId: number,
  rating: number,
  comment?: string
) {
  const res = await api.post(`/feedbacks/events/${eventId}`, null, {
    params: { rating, comment },
  });
  return res.data;
}

export async function getMyFeedback(eventId: number): Promise<MyFeedback | null> {
  const res = await api.get(`/feedbacks/events/${eventId}/mine`);
  if (!res.data || Object.keys(res.data).length === 0) return null;
  return res.data as MyFeedback;
}

// Fetch all feedback for an event
export async function getEventFeedback(eventId: number): Promise<EventFeedback[]> {
  const r = await api.get(`/feedbacks/events/${eventId}`);
  const items = Array.isArray(r.data) ? r.data : (r.data.items ?? []);

  return items.map((f: any) => ({
    id: f.id,
    rating: f.rating,
    comment: f.comment ?? null,
    createdAt: f.createdAt ?? null,
    authorName: f.authorName ?? undefined,
  })) as EventFeedback[];
}
