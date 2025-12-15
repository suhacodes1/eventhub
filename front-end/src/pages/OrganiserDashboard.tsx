import {
  Heading,
  VStack,
  Box,
  Text,
  Button,
  Flex,
  SimpleGrid,
} from "@chakra-ui/react";

import { useNavigate } from "react-router-dom";
import EventCard from "../components/EventCard";
import { useDisclosure } from "@chakra-ui/react";
import { useState, useEffect, useCallback } from "react";
import SignUp from "../components/SignUp";
import Login from "../components/Login";
import { useSession } from "../context/SessionContext";
import EventForm from "../components/EventForm";
import api from "../api";

export default function OrganiserDashboard() {
  const { accountId, isLoggedIn, role } = useSession();
  // make default student just in case the user wlecome sign doesnt work
  const [userName, setUserName] = useState("Student");
  // route to navigate
  const navigate = useNavigate();
  // sign up modal (check if open , func to open, func to close)
  const {
    isOpen: isSignupOpen,
    onOpen: onSignupOpen,
    onClose: onSignupClose,
  } = useDisclosure();

  // log in modal (check if open , func to open, func to close)
  const {
    isOpen: isLoginOpen,
    onOpen: onLoginOpen,
    onClose: onLoginClose,
  } = useDisclosure();
  // events - get all events
  const [events, setEvents] = useState<any[]>([]);
  // remove first variable to remove errors
  const [, setIsLoggedIn] = useState(false);
  // used to remount event form
  const [formKey, setFormKey] = useState(0);

  // API calls
  const fetchEvents = useCallback(async () => {
    try {
      const res = await api.get("/events");
      const organiserEvents = (res.data as any[]).filter(
        (event) => event.createdBy === accountId
      );
      setEvents(organiserEvents);
    } catch (err) {
      console.error("Failed to fetch events:", err);
    }
  }, [accountId]);
  const fetchSession = async () => {
    try {
      const res = await api.get("/auth/session");
      setUserName(res.data?.user?.name || "Student");
    } catch {
      setUserName("Student");
    }
  };


  const refreshEvents = useCallback(() => {
    if (!accountId) return;
    fetchEvents();
  }, [accountId, fetchEvents]);

  useEffect(() => {
    fetchSession();
  }, []);

  useEffect(() => {
    if (!accountId) return;
    fetchEvents();
  }, [accountId, fetchEvents]);

  if (!(isLoggedIn && role?.toLowerCase() === "organiser")) {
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
      <VStack spacing="24px" align="left" mt={8}>
        {/* TODO: FILLER INFO PLS change */}
        <Box display="flex" flexDirection="column" alignItems="left" gap={10}>
          <Text
            color="brand.600"
            fontFamily="mono"
            fontSize="40px"
            fontWeight="400"
            lineHeight="normal"
          >
            <br />
            Welcome, {userName}!
          </Text>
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
            Your upcoming events
          </Heading>
          <Button
            variant="link"
            color="brand.600"
            fontFamily="mono"
            onClick={() => navigate(`/all-events?organiserId=${accountId}`)}
          >
            view all →
          </Button>
        </Flex>

        {/* grid of event cards that has responsive columns*/}
        <SimpleGrid
          columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
          spacingX={3}
          spacingY={8}
          w="100%"
        >
          {events
            .filter((event) => event.status === "UPCOMING")
            .slice(0, 4)
            .map((event) => (
              <EventCard
                key={event.id}
                {...event}
                tags={event.tags || []}
                onSignupOpen={onSignupOpen}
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
            Your past events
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

        {/* grid of event cards that has responsive columns*/}
        <SimpleGrid
          columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
          spacingX={3}
          spacingY={8}
          w="100%"
        >
          {events
            .filter((event) => event.status === "COMPLETED")
            .slice(0, 4)
            .map((event) => (
              <EventCard
                key={event.id}
                {...event}
                tags={event.tags || []}
                onSignupOpen={onSignupOpen}
              />
            ))}
        </SimpleGrid>
        <Heading
          textAlign="left"
          color="brand.600"
          fontFamily="mono"
          fontSize="60px"
          fontWeight="500"
          lineHeight="normal"
        >
          Create new event
        </Heading>
        <Box w="64%">
          <EventForm
            key={formKey}
            eventId={null}
            onSubmit={() => {
              refreshEvents();
              setFormKey((prev) => prev + 1);
            }}
            onClose={() => {
              setFormKey((prev) => prev + 1);
            }}
          />
        </Box>
      </VStack>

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
        onLoginSuccess={() => setIsLoggedIn(true)}
      />
    </>
  );
}
