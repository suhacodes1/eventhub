import api from "./api";

export type SuggestedEvent = {
  id: number;
  title: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  price?: number | string;
  tags?: string[];
  organiserName?: string;
};

// Get recommended events for a given eventId
// Only works for logged-in students (backend checks role)
export async function getSuggestionsForEvent(
  eventId: number,
  limit = 6
): Promise<SuggestedEvent[]> {
  try {
    const res = await api.get(`/recommendations/events/${eventId}`, {
      params: { limit },
    });
    return Array.isArray(res.data) ? res.data : [];
  } catch {
    return [];
  }
}
