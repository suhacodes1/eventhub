import { useEffect, useState } from "react";
import {
  Box,
  Heading,
  SimpleGrid,
  Text,
  Button,
  HStack,
  Skeleton,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import {
  getSuggestionsForEvent,
  type SuggestedEvent,
} from "../recommendationsApi";

export default function EventSuggestions({
  eventId,
  refreshKey = 0,
}: {
  eventId: number;
  refreshKey?: number;
}) {
  const [items, setItems] = useState<SuggestedEvent[] | null>(null);
  const [loading, setLoading] = useState(true);

  // emsure only upcoming items are suggested
  const now = Date.now();
const upcomingItems =
  items?.filter(
    (ev) => ev.startTime && new Date(ev.startTime).getTime() > now
  ) ?? [];
  useEffect(() => {
    let mounted = true;
    // reset on new event/refresh
    setLoading(true);

    (async () => {
      try {
        const res = await getSuggestionsForEvent(eventId, 6);

        if (mounted) {
          if (Array.isArray(res) && res.length > 0) {
            setItems(res);
          } else {
            setItems([]); // nothing came back
          }
        }
      } catch {
        if (mounted) setItems([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [eventId, refreshKey]);

  // Initial skeleton only (first load)
  if (loading) {
    return (
      <Box>
        <HStack justify="space-between" mb={3}>
          <Heading fontFamily="mono" color="brand.600" fontSize="28px">
            Suggested for you
          </Heading>
          <Skeleton height="16px" width="80px" />
        </HStack>
        <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} spacing={4}>
          {[...Array(3)].map((_, i) => (
            <Box key={i} border="1px solid #ddd" borderRadius="12px" bg="white">
              <Skeleton height="110px" />
              <Box p={3}>
                <Skeleton height="18px" mb={2} />
                <Skeleton height="14px" mb={1} />
                <Skeleton height="30px" width="110px" />
              </Box>
            </Box>
          ))}
        </SimpleGrid>
      </Box>
    );
  }

  if (!items || items.length === 0) {
    return (
      <Box>
        <Heading fontFamily="mono" color="brand.600" fontSize="28px" mb={3}>
          Suggested for you
        </Heading>
        <Text fontFamily="mono" color="gray.600">
          No suggestions yet — RSVP to events to get recommendations.
        </Text>
      </Box>
    );
  }

  return (
    <Box>
      <HStack justify="space-between" mb={3}>
        <Heading fontFamily="mono" color="brand.600" fontSize="28px">
          Suggested for you
        </Heading>
      </HStack>

<SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} spacing={4}>
  {upcomingItems.map((ev) => {
    const date =
      ev.startTime &&
      new Date(ev.startTime).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    const price =
      ev.price == null
        ? undefined
        : Number(ev.price) === 0
        ? "Free"
        : `$${ev.price}`;

    return (
      <Box
        key={ev.id}
        border="1px solid #ddd"
        borderRadius="12px"
        bg="white"
        overflow="hidden"
      >
        <Box p={3}>
          <Text fontFamily="mono" fontWeight="bold" mb={1}>
            {ev.title}
          </Text>
          {date && (
            <Text fontFamily="mono" color="gray.700">
              date: {date}
            </Text>
          )}
          {price && (
            <Text fontFamily="mono" color="gray.700">
              price: {price}
            </Text>
          )}
          <Button
            as={RouterLink}
            to={`/eventdetails/${ev.id}`}
            size="sm"
            mt={3}
            borderRadius="full"
            bg="brand.600"
            color="white"
            _hover={{ bg: "#4F0000" }}
            fontFamily="mono"
          >
            View Details
          </Button>
        </Box>
      </Box>
    );
  })}
</SimpleGrid>

    </Box>
  );
}
