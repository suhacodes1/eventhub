import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  HStack,
  Textarea,
  Text,
  useToast,
} from "@chakra-ui/react";
import { StarIcon } from "@chakra-ui/icons";
import { postFeedback } from "../feedbackApi";
import { useSession } from "../context/SessionContext";

type Props = {
  eventId: number;
  onSaved?: () => void;
  starSize?: number;
};

// badge import for badges
type Badge = {
  id: number;
  name: string;
  earned: boolean;
};

export default function FeedbackForm({ eventId, onSaved, starSize = 8 }: Props) {
  const toast = useToast();
  const { isLoggedIn, role } = useSession();

  const [rating, setRating] = useState<number>(0);
  const [hover, setHover] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const maxChars = 400;

  const canSubmit = useMemo(() => rating >= 1 && rating <= 5 && !saving, [rating, saving]);

  useEffect(() => {
    // Always start fresh when this event page loads/changes
    setRating(0);
    setComment("");
  }, [eventId]);

  if (!isLoggedIn || (role && role.toString().toUpperCase() !== "STUDENT")) {
    return (
      <Text fontFamily="mono" color="gray.600">
        Log in as a student to leave a rating and comment.
      </Text>
    );
  }

  const handleSubmit = async () => {
  if (rating < 1 || rating > 5) {
    toast({
      title: "Please choose a rating (1–5).",
      status: "warning",
      duration: 3000,
      isClosable: true,
      position: "bottom-right",
    });
    return;
  }
  if (comment.length > maxChars) {
    toast({
      title: "Comment too long (max 400).",
      status: "warning",
      duration: 3000,
      isClosable: true,
      position: "bottom-right",
    });
    return;
  }

  try {
    setSaving(true);

    const res = await postFeedback(eventId, rating, comment.trim());
    console.log("Feedback response:", res);
toast({
  title: "Feedback saved. Thanks!",
  status: "success",
  duration: 2000,
  isClosable: true,
  position: "bottom-right",
});

// Show badge unlocked right away
if (res.newlyAwardedBadges?.length > 0) {
  res.newlyAwardedBadges.forEach((badge: Badge) => {
    toast({
      title: "New Badge Unlocked!",
      status: "success",
      duration: 4000,
      isClosable: true,
      position: "bottom-right",
    });
  });
}

    // refresh parent list
    onSaved?.();

    // reset form
    setComment("");
    setRating(0);
  } catch (e: any) {
    const msg = e?.response?.data?.message || "Couldn’t save feedback";
    toast({
      title: msg,
      status: "error",
      duration: 3000,
      isClosable: true,
      position: "bottom-right",
    });
  } finally {
    setSaving(false);
  }
};

  return (
    <Box w="100%">
      <HStack spacing={3} mb={3}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Box
            key={i}
            as="button"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setRating(i)}
            aria-label={`rate-${i}`}
          >
            <StarIcon
              boxSize={starSize}
              color={(hover || rating) >= i ? "yellow.400" : "gray.300"}
            />
          </Box>
        ))}
        <Text fontFamily="mono" ml={2}>
          {rating ? `${rating}/5` : "Choose a rating"}
        </Text>
      </HStack>

      <Textarea
        placeholder="Optional comment (max 400 characters)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={maxChars}
        bg="white"
        border="1px solid #ddd"
        fontFamily="mono"
      />
      <Text fontSize="sm" color="gray.500" textAlign="right" mt={1} fontFamily="mono">
        {comment.length}/{maxChars}
      </Text>

      <Button
        mt={3}
        bg="brand.600"
        color="white"
        borderRadius="full"
        _hover={{ bg: "#4F0000" }}
        fontFamily="mono"
        isDisabled={!canSubmit}
        isLoading={saving}
        onClick={handleSubmit}
      >
        Submit Review
      </Button>
    </Box>
  );
}
