import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import EventCard from "../components/EventCard";
import { SimpleGrid, Spinner, Text, Button, VStack } from "@chakra-ui/react";
import api from "../api";



export default function SearchResults() {
  const [params] = useSearchParams();
  // parameter for search (keyword, tag , date)
  const keyword = params.get("keyword") || "";
  const tag = params.get("tag") || "";
  const date = params.get("date") || "";

  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<string | null>(null);

  const navigate = useNavigate();



  // fetch role from session
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await api.get("/auth/session");
        setRole(res.data?.user?.role?.toLowerCase() || null);
      } catch {
        setRole(null);
      }
    };
    fetchSession();
  }, []);


  // fetch search results
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get("/events/search", {
          params: {
            keyword: keyword || undefined,
            tag: tag || undefined,
            date: date || undefined,
          }
        });
        setEvents(res.data);
      } catch (err) {
        console.error("Search failed:", err);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [keyword, tag, date]);

  const handleBack = () => {
    // clear search item 
    window.history.replaceState({}, document.title, window.location.pathname);

    // navigate back
    if (role === "student") {
      navigate("/student-dashboard", { state: { clearSearch: true } });
    } else if (role === "organiser") {
      navigate("/organiser-dashboard", { state: { clearSearch: true } });
    } else if (role === "admin") {
      navigate("/admin-dashboard", { state: { clearSearch: true } });
    } else {
      navigate("/", { state: { clearSearch: true } });
    }
  };


  if (loading) return <Spinner size="xl" />;

  return (

    <VStack align="start" spacing={6}>
      {/* Back Button */}
      <Button
        onClick={handleBack}
        bg="brand.600"
        color="white"
        borderRadius="full"
        fontFamily="mono"
        _hover={{ bg: "#4F0000" }}
      >
        ← Back to Dashboard
      </Button>

      {/* Results */}
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8} w="100%">
        {events.length > 0 ? (
          events.map((e) => (
            <EventCard
              key={e.id}
              {...e}
              tags={e.tags || []}
            />
          ))
        ) : (
          <Text fontFamily="mono">No events found</Text>
        )}
      </SimpleGrid>
    </VStack>
  );
}
