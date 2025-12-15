import React, { useEffect, useState } from "react";
import {
  Box,
  SimpleGrid,
  Tooltip,
  Spinner,
  Text,
  Image,
  VStack,
  Badge as CBadge,
  Button,
} from "@chakra-ui/react";
import { useSession } from "../context/SessionContext";
import { useNavigate } from "react-router-dom";
import api from "../api";

type Badge = {
  id: number;
  name: string;
  description: string;
  criteria: string;
  earned: boolean;
  awardedDate?: string;
};

const iconMap: Record<string, string> = {
  "First-Timer": "/ticket.png",
  "Frequent Attendee": "/attendee.png",
  "Event Enthusiast": "/EventEnthusiast.png",
  "Reviewer": "/Reviewer.png",
};


const Badges = () => {
  // gets badges
  const [badges, setBadges] = useState<Badge[]>([]);
  // loading screen - UI
  const [loading, setLoading] = useState(true);
  const { accountId, role } = useSession();
  // back button navigate
  const navigate = useNavigate();


  // gets the badges per user
  useEffect(() => {
    if (!accountId) return;
    const fetchBadges = async () => {
      try {
        const res = await api.get(`/users/${accountId}/badges`);
        setBadges(res.data);
      } catch (err) {
        console.error("Error fetching badges:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBadges();
  }, [accountId]);
  // back button logic
  const handleBack = () => {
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
    <Box p={6}>
      <Button
        onClick={handleBack}
        mb={4}
        bg="brand.600"
        color="white"
        borderRadius="full"
        fontFamily="mono"
        _hover={{ bg: "#4F0000" }}
      >
        ← Back to Dashboard
      </Button>

      <Text fontSize="3xl" fontFamily={"mono"} fontWeight="bold" mb={6} textAlign="center">
        My Badges
      </Text>

      <SimpleGrid columns={[2, 3, 4]} spacing={8}>
        {badges.map((badge) => (
          <Tooltip
            key={badge.id}
            label={
              badge.earned
                ? `${badge.name}: ${badge.criteria}`
                : `Locked — ${badge.criteria}`
            }
            placement="top"
            hasArrow
          >
            <Box
              borderWidth="2px"
              borderRadius="xl"
              p={4}
              textAlign="center"
              bg={badge.earned ? "white" : "gray.50"}
              shadow={badge.earned ? "xl" : "sm"}
              transition="all 0.2s"
              _hover={{ transform: "translateY(-5px)", shadow: "2xl" }}
            >
              <VStack spacing={3}>
                <Image
                  src={iconMap[badge.name]}
                  alt={badge.name}
                  boxSize="70px"
                  opacity={badge.earned ? 1 : 0.3}
                  filter={badge.earned ? "none" : "grayscale(80%)"}
                />
                <Text
                  fontWeight="semibold"
                  fontSize="md"
                  fontFamily={"mono"}
                  color={badge.earned ? "black" : "gray.500"}
                >
                  {badge.name}
                </Text>
                {badge.earned ? (
                  <CBadge colorScheme="green" fontSize="0.8em" fontFamily={"mono"}>
                    Unlocked
                  </CBadge>
                ) : (
                  <CBadge colorScheme="gray" fontSize="0.8em" fontFamily={"mono"}>
                    Locked
                  </CBadge>
                )}
              </VStack>
            </Box>
          </Tooltip>
        ))}
      </SimpleGrid>
    </Box>
  );
};

export default Badges;
