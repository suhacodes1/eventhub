import { useState } from "react";
import {
  Card,
  CardBody,
  Heading,
  Text,
  Button,
  Flex,
  Box,
  HStack,
} from "@chakra-ui/react";
import { QRCodeCanvas } from "qrcode.react";
import { useNavigate } from "react-router-dom";

type Props = {
  id: number;
  title: string;
  startTime: string;
  location: string;
  qrCodeToken?: string | null;
  onCancel?: (id: number) => void;
};

const fmt = (iso: string) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true });
  return `${date} ${time}`;
};

export default function RsvpRow({
  id,
  title,
  startTime,
  location,
  qrCodeToken,
  onCancel,
}: Props) {
  const [showQR, setShowQR] = useState(false);
  const navigate = useNavigate();

  return (
    <Card
      w="100%"
      bg="#D9D9D94D"
      borderRadius="28px"
      border="2px solid #000"
      boxShadow="lg"
    >
      <CardBody>
        <Flex direction={{ base: "column", md: "row" }} gap={4} align="stretch">
          {/* Left: details */}
          <Box flex="1">
            <Heading
              fontSize="28px"
              fontFamily="mono"
              color="#000"
              fontWeight="800"
              noOfLines={1}
            >
              {title}
            </Heading>

            <Text mt={2} color="red.600" fontWeight="semibold" fontFamily="mono">
              {fmt(startTime)}
            </Text>

            <Text mt={1} fontFamily="mono" fontSize="lg">
              {location}
            </Text>

            <HStack mt={4} spacing={3}>
              <Button
                onClick={() => navigate(`/eventdetails/${id}`)}
                borderRadius="20px"
                bg="#6B0000"
                color="#FFF"
                _hover={{ bg: "#4F0000" }}
                fontFamily="mono"
              >
                Details
              </Button>

              {!!qrCodeToken && (
                <Button
                  variant="outline"
                  border="2px solid"
                  borderRadius="20px"
                  fontFamily="mono"
                  onClick={() => setShowQR((v) => !v)}
                >
                  {showQR ? "Hide QR" : "Show QR"}
                </Button>
              )}

              {onCancel && (
                <Button
                  variant="outline"
                  border="2px solid"
                  borderRadius="20px"
                  fontFamily="mono"
                  onClick={() => onCancel(id)}
                >
                  Cancel
                </Button>
              )}
            </HStack>
          </Box>

          {/* Right: QR panel */}
          {showQR && qrCodeToken && (
            <Box
              w={{ base: "100%", md: "220px" }}
              bg="#FFF8D6"
              border="2px dashed #000"
              borderRadius="16px"
              display="grid"
              placeItems="center"
              p={3}
            >
              <QRCodeCanvas value={qrCodeToken} size={140} />
            </Box>
          )}
        </Flex>
      </CardBody>
    </Card>
  );
}
