import { Heading, VStack, Box, Text, Button, Flex, SimpleGrid } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import EventCard from "../components/EventCard";
import { useDisclosure } from "@chakra-ui/react";
import SignUp from "../components/SignUp";
import Login from "../components/Login";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../theme/CalendarTheme.css";
import { useSession } from "../context/SessionContext";
import api from "../api";


export default function StudentDashboard() {
  const navigate = useNavigate();
  // sign up modal
  const {
    isOpen: isSignupOpen,
    onOpen: onSignupOpen,
    onClose: onSignupClose,
  } = useDisclosure();
  // log in modal
  const {
    isOpen: isLoginOpen,
    onOpen: onLoginOpen,
    onClose: onLoginClose,
  } = useDisclosure();

  // events set 
  const [events, setEvents] = useState<any[]>([]);
  const [, setIsLoggedIn] = useState(false);
  const [, setRole] = useState<string | null>(null);
  // make default student just in case the user wlecome sign doesnt work 
  const [userName, setUserName] = useState("Student");
  // date being set (TODO: add RSVP dates to calendar)
  const [date, setDate] = useState<Date | null>(new Date());
  // calendar viewfor rsvps 
  const [myRsvps, setMyRsvps] = useState<any[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  // session check
  const { isLoggedIn, role } = useSession();

  // gets all the events 
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.get("/events");
        setEvents(res.data);
      } catch (err) {
        console.error("Failed to fetch events:", err);
      }
    };
    const fetchMyRsvps = async () => {
      try {
        const res = await api.get("/rsvps/my");
        setMyRsvps(res.data);
      } catch (err) {
        console.error("Failed to fetch RSVPs:", err);
      }
    };

    const fetchSession = async () => {
      try {
        const res = await api.get("/auth/session");
        setUserName(res.data?.user?.name || "Student");
      } catch {
        setUserName("Student");
      }
    };

    fetchEvents();
    fetchMyRsvps();
    fetchSession();
  }, []);

  if (!(isLoggedIn && role?.toLowerCase() === "student")) {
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
      <VStack spacing="32px" align="left" mt={8}>
        <Flex
          w="100%"
          justify="flex-start"
          align="center"
          gap={10}
          flexWrap="wrap"
        >
          {/* Gets welcome + RSVP */}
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

            <Button
              borderRadius="30px"
              h="50px"
              w="200px"
              bg="brand.600"
              mb={6}
              color="white"
              _hover={{ bg: "#4F0000" }}
              fontFamily="mono"
              fontSize="18px"
              onClick={() => navigate("/my-rsvps")}
            >
              View My RSVPs
            </Button>
          </Box>

          {/* TODO: FIX UI LAYOUT */}
          <Flex gap={6} align="flex-start" flex="1">
            {/* Calendar */}
            <Box
              bg="white"
              p={6}
              borderRadius="20px"
              boxShadow="lg"
              border="1px solid #ccc"
            >
              <Calendar
                value={date}
                onChange={(val) => {
                  setDate(val as Date);
                  const clicked = myRsvps.find((e) => {
                    const eventDate = new Date(e.startTime);
                    return (
                      eventDate.getFullYear() === (val as Date).getFullYear() &&
                      eventDate.getMonth() === (val as Date).getMonth() &&
                      eventDate.getDate() === (val as Date).getDate()
                    );
                  });
                  setSelectedEvent(clicked || null);
                }}
                tileClassName={({ date }) => {
                  const isRsvped = myRsvps.some((e) => {
                    const eventDate = new Date(e.startTime);
                    return (
                      eventDate.getFullYear() === date.getFullYear() &&
                      eventDate.getMonth() === date.getMonth() &&
                      eventDate.getDate() === date.getDate()
                    );
                  });
                  return isRsvped ? "rsvped-date" : "";
                }}
              />
            </Box>

            {selectedEvent && (
              <Box
                bg="white"
                p={6}
                borderRadius="20px"
                boxShadow="lg"
                border="1px solid #ccc"
                w="350px"
              >
                <Text fontWeight="bold" fontSize="xl" color="brand.600" mb={2} fontFamily={"mono"}>
                  {selectedEvent.title}
                </Text>
                <Text fontSize="lg" mb={1} fontFamily={"mono"}>{selectedEvent.location}</Text>
                <Text color="gray.600" fontFamily="mono">
                  {new Date(selectedEvent.startTime).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  {new Date(selectedEvent.startTime).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </Text>
              </Box>
            )}
          </Flex>


        </Flex>


        <Flex justify="space-between" mb={6} mt={10}>
          <Heading
            textAlign="left"
            color="brand.600"
            fontFamily="mono"
            fontSize="60px"
            fontWeight="500"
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

        <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacingX={4} spacingY={8} w="100%">
          {events
            .filter((event) => event.status === "UPCOMING")
            .slice(0, 4).map((event) => (
              <EventCard
                key={event.id}
                {...event}
                tags={event.tags || []}
                onSignupOpen={onSignupOpen}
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
                onSignupOpen={onSignupOpen}
              />
            ))}
        </SimpleGrid>
      </VStack>
      {/* Auth modals */}
      <SignUp
        isOpen={isSignupOpen}
        onClose={onSignupClose}
        onSwitchToLogin={() => {
          onSignupClose();
          onLoginOpen();
        }}
        onLoginSuccess={() => setIsLoggedIn(true)}
      />
      <Login
        isOpen={isLoginOpen}
        onClose={onLoginClose}
        onSwitchToSignUp={() => {
          onSignupOpen();
          onLoginClose();
        }}
        onLoginSuccess={async () => {
          try {
            const res = await api.get("/auth/session");
            console.log("Updated session after login:", res.data);
            setIsLoggedIn(res.data?.active || false);
            setRole(res.data?.user?.role || null);
          } catch {
            setIsLoggedIn(false);
            setRole(null);
          }
        }}
      />
    </>
  );
}
