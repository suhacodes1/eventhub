import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { VStack, Heading, SimpleGrid, Spinner, Text, Button } from "@chakra-ui/react";
import EventCard from "../components/EventCard";
import api from "../api";

export default function AllEvents() {
  // events - gets the events accordingly
  const [events, setEvents] = useState<any[]>([]);
  // loading for when the page is rendering
  const [loading, setLoading] = useState(false);
  // to find role to navigate back to regular dashboard
  const [role, setRole] = useState<string | null>(null);
  // finds a way to go to main pages accordingly
  const navigate = useNavigate();
  // checks the account
  const [accountId, setAccountId] = useState<number | null>(null);

  // get role session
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

  const refreshEvents = useCallback(async () => {
    setLoading(true);
    try {
      let res;
      if (role === "organiser" && accountId) {
        res = await api.get(`/api/events/organiser/${accountId}`);
      } else {
        res = await api.get("/events");
      }

      const upcoming = res.data.filter((e: any) => e.status === "UPCOMING");
      setEvents(upcoming);
    } catch (err) {
      console.error("Failed to fetch events:", err);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [role, accountId]);

  // reload
  useEffect(() => {
    if (role !== null) {
      refreshEvents();
    }
  }, [role, accountId, refreshEvents]);


  const handleBack = () => {
    // clear search item 
    window.history.replaceState({}, document.title, window.location.pathname);

    // navigate back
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
        Upcoming Events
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
          <Text fontFamily="mono">No upcoming events found</Text>
        )}
      </SimpleGrid>
    </VStack>
  );
}
