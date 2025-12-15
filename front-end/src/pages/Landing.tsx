import { Heading, VStack, Box, Text, Button, Flex, SimpleGrid, Spinner } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useDisclosure } from "@chakra-ui/react";
import { useState, useEffect } from "react";
import SignUp from "../components/SignUp";
import Login from "../components/Login";
import { useSession } from "../context/SessionContext";
import api from "../api";


export default function Landing() {
  const navigate = useNavigate();
  // sign up modal function
  const {
    isOpen: isSignupOpen,
    onOpen: onSignupOpen,
    onClose: onSignupClose,
  } = useDisclosure();
  // log in modal function
  const {
    isOpen: isLoginOpen,
    onOpen: onLoginOpen,
    onClose: onLoginClose,
  } = useDisclosure();
  // sets events
  const [events, setEvents] = useState<any[]>([]);
  // checks if loading 
  const [, setLoading] = useState(false);
  // use session context 
  const { isLoggedIn, role, setIsLoggedIn, setRole } = useSession();
  // checks if session is logged in 
  const [sessionLoaded, setSessionLoaded] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await api.get("/auth/session");

        setIsLoggedIn(res.data?.active || false);
        //  correctly grab role
        setRole(res.data?.user?.role || null);
      } catch {
        setIsLoggedIn(false);
        setRole(null);
      } finally {
        setSessionLoaded(true);
      }
    };

    checkSession();
  }, [setIsLoggedIn, setRole]);

  useEffect(() => {
  }, [isLoggedIn, role]);


  // fetch all events
  useEffect(() => {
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
  }, []);

  // refresh session once logged in 
  const refreshSession = async () => {
    try {
      const res = await api.get("/auth/session");
      setIsLoggedIn(res.data?.active || false);
      setRole(res.data?.user?.role || null);
    } catch {
      setIsLoggedIn(false);
      setRole(null);
    }
  };

  // handle "view all" button
  const handleViewAll = () => {
    if (isLoggedIn) {
      navigate("/all-events");
    } else {
      onSignupOpen(); // open signup modal instead
    }
  };

  // if logged in redirect to respective dashboard
  if (isLoggedIn && role !== null) {
    navigate(`/${role.toLowerCase()}-dashboard`);
    return null;
  }

  return (
    <>
      {/* filler info - abt the website and link to join */}
      <VStack spacing="24px" align="left" mt={8}>
        <Box display="flex" flexDirection="column" alignItems="left" gap={10}>
          <Text
            color="brand.600"
            fontFamily="mono"
            fontSize="40px"
            fontWeight="400"
            lineHeight="normal"
          >
            Looking for your next uni event? <br />
            Explore club activities, join in, and make the most of student life
            with EventHub.
          </Text>
          <Button
            variant="ghost"
            color="background.light"
            borderRadius="50px"
            h="45px"
            w="250px"
            bg="brand.600"
            _hover={{ bg: "#4F0000" }}
            fontFamily="mono"
            fontSize="20px"
            fontWeight="400"
            lineHeight="normal"
            onClick={onSignupOpen}
          >
            Join EventHub
          </Button>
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
            onClick={handleViewAll}
          >
            view all →
          </Button>
        </Flex>

        {/* grid of event cards with responsive columns */}
        {!sessionLoaded ? (
          <Spinner size="xl" />
        ) : (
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
                  tags={event.tags || []}
                  onSignupOpen={onSignupOpen}
                />
              ))}
          </SimpleGrid>

        )}
      </VStack>

      {/* if Sign Up modal is true  */}
      <SignUp
        isOpen={isSignupOpen}
        onClose={onSignupClose}
        onSwitchToLogin={() => {
          onSignupClose();
          onLoginOpen();
        }}
        onLoginSuccess={refreshSession}
      />

      {/* if Log In modal is true - switches if signup modal opens  */}
      <Login
        isOpen={isLoginOpen}
        onClose={onLoginClose}
        onSwitchToSignUp={() => {
          onSignupOpen();
          onLoginClose();
        }}
        onLoginSuccess={refreshSession}
      />

    </>
  );
}
