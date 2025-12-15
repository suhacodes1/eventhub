import { useState } from "react";
import axios from "axios";

export function useEventSearch() {
  // searches events
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // finds based off of keyword, tag , data (CHANGE: to tags)
  const searchEvents = async (filters: {
    keyword?: string;
    tag?: string;
    date?: string;
  }) => {
    setLoading(true);
    try {
      // checks search
      const res = await axios.get("/api/events/search", { params: filters });
      setEvents(res.data);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return { events, loading, searchEvents };
}
