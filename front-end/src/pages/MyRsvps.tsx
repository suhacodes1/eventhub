// src/pages/MyRsvps.tsx
import { useEffect, useState } from "react";
import {
  VStack,
  Heading,
  Spinner,
  Text,
  useToast,
  Button,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { fetchMyUpcomingRsvps, MyRsvp, cancelMyRsvp } from "../rsvpsApi";
import RsvpRow from "../components/RsvpRow";

export default function MyRsvps() {
  const [items, setItems] = useState<MyRsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const navigate = useNavigate();

  // Back handler with fallback to landing page
  const handleBack = () => {
    if (window.history.state && window.history.length > 1) {
      navigate(-1);
    } else {
      // fallback to Landing
      navigate("/"); 
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMyUpcomingRsvps();
        setItems(data);
      } catch {
        setError("Couldn’t load your RSVPs");
        toast({ title: "Couldn’t load your RSVPs", status: "error", duration: 3000, isClosable: true, position: "bottom-right" });
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  const handleCancel = async (eventId: number) => {
    try {
      await cancelMyRsvp(eventId);
      setItems((prev) => (prev ?? []).filter((e) => e.id !== eventId)); // optimistic remove
      toast({ title: "RSVP cancelled", status: "success", duration: 3000, isClosable: true, position: "bottom-right" });
    } catch {
      toast({ title: "Couldn’t cancel RSVP", status: "error", duration: 3000, isClosable: true, position: "bottom-right" });
    }
  };

  if (loading) return <Spinner size="xl" />;

  return (
    <VStack align="start" spacing={6} w="100%">
      {/* Back button */}
      <Button
        onClick={handleBack}
        bg="brand.600"
        color="white"
        borderRadius="full"
        fontFamily="mono"
        _hover={{ bg: "#4F0000" }}
      >
        ← Back
      </Button>

      <Heading textAlign="left" color="brand.600" fontFamily="mono">
        My RSVPs
      </Heading>

      {error && (
        <Text fontFamily="mono" fontSize="lg" color="red.600">
          {error}
        </Text>
      )}

      {!error && items.length === 0 && (
        <Text fontFamily="mono" fontSize="lg">
          You have no upcoming RSVP’d events.
        </Text>
      )}

      {items.length > 0 && (
        <VStack spacing={6} w="100%">
          {items.map((e) => (
            <RsvpRow
              key={e.id}
              id={e.id}
              title={e.title}
              startTime={e.startTime}
              location={e.location}
              // @ts-ignore: only present when backend sends it
              qrCodeToken={(e as any).qrCodeToken}
              onCancel={handleCancel}
            />
          ))}
        </VStack>
      )}
    </VStack>
  );
}
