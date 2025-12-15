import api from "./api";

export type MyRsvp = {
  id: number;
  title: string;
  location: string;
  startTime: string;
  endTime?: string;
  qrCodeToken?: string | null;
};

export async function fetchMyUpcomingRsvps(): Promise<MyRsvp[]> {
  // baseURL in src/api.ts already includes "/api"
  const res = await api.get("/rsvps/my/upcoming");
  const payload = Array.isArray(res.data) ? res.data : (res.data.items ?? []);
  return payload as MyRsvp[];
}

// Optional fallback if we ever want ALL events (not just upcoming)
export async function fetchMyRsvpsAll(): Promise<MyRsvp[]> {
  const res = await api.get("/rsvps/my");
  return res.data as MyRsvp[];
}

export async function cancelMyRsvp(eventId: number): Promise<void> {
  try {
    await api.delete(`/rsvps/${eventId}`);
  } catch {
    // fallback used elsewhere in our app
    await api.post(`/rsvps/${eventId}?status=CANCELLED`);
  }
}