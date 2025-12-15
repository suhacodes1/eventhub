import { useEffect, useState } from "react";
import { Box, HStack, VStack, Text, Divider } from "@chakra-ui/react";
import { StarIcon } from "@chakra-ui/icons";
import { getEventFeedback, EventFeedback } from "../feedbackApi";

type Props = {
  eventId: number;
  refreshKey?: number; // bump to force re-fetch after submit
};

const Stars = ({ n }: { n: number }) => (
  <HStack spacing={1}>
    {Array.from({ length: 5 }, (_, i) => (
      <StarIcon key={i} boxSize={5} color={i < n ? "yellow.400" : "gray.300"} />
    ))}
  </HStack>
);

export default function FeedbackList({ eventId, refreshKey = 0 }: Props) {
  const [items, setItems] = useState<EventFeedback[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let dead = false;
    (async () => {
      setLoading(true);
      try {
        const data = await getEventFeedback(eventId);
        if (!dead) setItems(data);
      } catch {
        // ignore errors; show nothing rather than crash
        if (!dead) setItems([]);
      } finally {
        if (!dead) setLoading(false);
      }
    })();
    return () => { dead = true; };
  }, [eventId, refreshKey]);

  if (loading && items.length === 0) return null;
  if (items.length === 0) return null;

  return (
    <VStack align="stretch" spacing={4} mt={4}>
      {items.map((f) => (
        <Box
          key={f.id}
          p={4}
          border="1px solid #eee"
          borderRadius="12px"
          bg="white"
        >
          <HStack justify="space-between" mb={2}>
            <Stars n={f.rating ?? 0} />
            <Text fontSize="sm" color="gray.500" fontFamily="mono">
              {f.authorName || "Anonymous"}
              {f.createdAt
                ? ` • ${new Date(f.createdAt).toLocaleDateString()}`
                : ""}
            </Text>
          </HStack>
          {f.comment && (
            <>
              <Divider my={2} />
              <Text fontFamily="mono">{f.comment}</Text>
            </>
          )}
        </Box>
      ))}
    </VStack>
  );
}
