import { Heading, VStack, Box, Button, Flex, SimpleGrid, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useState, useEffect, useCallback } from "react";
import UserCard, { Account } from "../components/UserCard";
import { useSession } from "../context/SessionContext";
import api from "../api";

export default function AdminDashboard() {
  // routing 
  const navigate = useNavigate();

  // event - show all events 
  const [events, setEvents] = useState<any[]>([]);
  // accounts - show all accounts
  const [accounts, setAccounts] = useState<Account[]>([]);
  // loading for when the page is rendering
  const [, setLoading] = useState(false);
  // removed first to prevent warnings
  const [userName, setUserName] = useState("Admin");
  const { isLoggedIn, role } = useSession();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get("/events");
        setEvents(res.data);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      }
    };
    fetchEvents();

    const fetchAccounts = async () => {
      try {
        const res = await api.get("/admin/accounts");
        setAccounts(res.data);
      } catch (err) {
        console.error("Failed to fetch accounts:", err);
      }
    };
    fetchAccounts();

    const fetchSession = async () => {
      try {
        const res = await api.get("/auth/session");
        setUserName(res.data?.user?.name || "Admin");
      } catch {
        setUserName("Admin");
      }
    };
    fetchSession();
  }, []);

  const refreshEvents = useCallback(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get("/events");
        setEvents(res.data);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [setEvents]);

  if (!(isLoggedIn && role?.toLowerCase() === "admin")) {
    return (
      <VStack spacing="24px" align="center" mt={8}>
        <Text fontFamily="mono" color="brand.600" fontSize="24px">
          You do not have access to this page.
        </Text>
      </VStack>
    );
  }

  return (
    <>
      <VStack spacing="24px" align="left" mt={2}>
        <Box>
          <Text
            color="brand.600"
            fontFamily="mono"
            fontSize="60px"
            fontWeight="700"
            mb={4}
          >
            Welcome, {userName}!
          </Text>
        </Box>
        <Box display="flex" flexDirection="column" alignItems="left" gap={10}>
          <Flex justify="space-between" mb={6}>
            <Heading
              textAlign="left"
              color="brand.600"
              fontFamily="mono"
              fontSize="60px"
              fontWeight="500"
              lineHeight="normal"
            >
              Users
            </Heading>
            <Button
              variant="link"
              color="brand.600"
              fontFamily="mono"
              onClick={() => navigate("/all-users")}
            >
              view all →
            </Button>
          </Flex>
          {/* TODO: add users from api once implemented */}
          <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacingX={3} spacingY={8} w="100%">
            {accounts.slice(0, 4).map((account) => (
              <UserCard key={account.id} {...account} />
            ))}
          </SimpleGrid>
        </Box>

        <Flex justify="space-between" mb={6} mt={10}>
          <Heading
            textAlign="left"
            color="brand.600"
            fontFamily="mono"
            fontSize="60px"
            fontWeight="500"
            lineHeight="normal"
          >
            Upcoming Events
          </Heading>
          <Button
            variant="link"
            color="brand.600"
            fontFamily="mono"
            onClick={() => navigate("/all-events")}
          >
            view all →
          </Button>
        </Flex>

        {/* first three should only show on main page*/}
        <SimpleGrid
          columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
          spacingX={3}
          spacingY={8}
          w="100%"
        >
          {events
            .filter((event) => event.status === "UPCOMING")
            .slice(0, 4).map((event) => (
              <EventCard
                key={event.id}
                {...event}
                keywords={event.keywords ? event.keywords.split(",") : []}
                onDeleted={refreshEvents}
              />
            ))}
        </SimpleGrid>
        <Flex justify="space-between" mb={6} mt={10}>
          <Heading
            textAlign="left"
            color="brand.600"
            fontFamily="mono"
            fontSize="60px"
            fontWeight="500"
            lineHeight="normal"
          >
            Past Events
          </Heading>
          <Button
            variant="link"
            color="brand.600"
            fontFamily="mono"
            onClick={() => navigate("/past-events")}
          >
            view all →
          </Button>
        </Flex>

        {/* first three should only show on main page*/}
        <SimpleGrid
          columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
          spacingX={3}
          spacingY={8}
          w="100%"
        >
          {events
            .filter((event) => event.status === "COMPLETED")
            .slice(0, 4).map((event) => (
              <EventCard
                key={event.id}
                {...event}
                keywords={event.keywords ? event.keywords.split(",") : []}
                onDeleted={refreshEvents}
              />
            ))}
        </SimpleGrid>
      </VStack>
    </>
  );
}

