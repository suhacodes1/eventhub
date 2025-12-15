import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { VStack, Heading, SimpleGrid, Spinner, Text, Button } from "@chakra-ui/react";
import EventCard from "../components/EventCard";
import api from "../api";

export default function PastEvents() {
  // events - gets the events accordingly
  const [events, setEvents] = useState<any[]>([]);
  // loading for when the page is rendering
  const [loading, setLoading] = useState(false);
  // to find role to navigate back to regular dashboard
  const [role, setRole] = useState<string | null>(null);
  // finds a way to go to main pages accordingly
  const navigate = useNavigate();
  // get account id for past event logic (if organiser show only their specific events)
  const [accountId, setAccountId] = useState<number | null>(null);

  // get role and accountId from session
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await api.get("/auth/session");
        setRole(res.data?.user?.role?.toLowerCase() || null);
        setAccountId(res.data?.user?.id || null);
      } catch {
        setRole(null);
        setAccountId(null);
      }
    };
    fetchSession();
  }, []);

  // reusable fetch
  const refreshEvents = useCallback(() => {
    const fetchEvents = async () => {
      if (!role || !accountId) return;

      setLoading(true);
      try {
        const res = await api.get("/events");

        const completed = res.data.filter((e: any) => {
          if (role === "organiser") {
            return e.status === "COMPLETED" && e.createdBy === accountId;
          } else if (role === "student" || role === "admin") {
            return e.status === "COMPLETED";
          }
          return false;
        });

        setEvents(completed);
      } catch (err) {
        console.error("Failed to fetch completed events:", err);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [role, accountId]);

  // fetch once when role/accountId are available
  useEffect(() => {
    if (role && accountId !== null) {
      refreshEvents();
    }
  }, [role, accountId, refreshEvents]);

  const handleBack = () => {
    window.history.replaceState({}, document.title, window.location.pathname);

    if (role === "student") {
      navigate("/student-dashboard");
    } else if (role === "organiser") {
      navigate("/organiser-dashboard");
    } else if (role === "admin") {
      navigate("/admin-dashboard");
    } else {
      navigate("/");
    }
  };

  if (loading) return <Spinner size="xl" />;

  return (
    <VStack spacing={6} align="start">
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
      <Heading fontFamily="mono" color="brand.600">
        Past Events
      </Heading>

      <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={8} w="100%">
        {events.length > 0 ? (
          events.map((e) => (
            <EventCard
              key={e.id}
              {...e}
              tags={e.tags || []}
              onDeleted={refreshEvents}
            />
          ))
        ) : (
          <Text fontFamily="mono">No past events found</Text>
        )}
      </SimpleGrid>
    </VStack>
  );
}
