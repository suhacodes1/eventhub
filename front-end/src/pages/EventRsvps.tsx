import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  VStack,
  Text,
  Spinner,
  Button,
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  HStack,
} from "@chakra-ui/react";
import api from "../api";

export default function EventRsvps() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [attendees, setAttendees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventName, setEventName] = useState<string>("");

  // changes fromat for date 
  const formatDate = (date: string | number | Date) => {
    return new Date(date).toLocaleString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  useEffect(() => {
    const fetchRsvps = async () => {
      try {
        // Fetch RSVPs
        const res = await api.get(`/rsvps/event/${id}`);
        setAttendees(res.data);

        // Fetch Event details (for the title)
        const eventRes = await api.get(`/events/${id}`);
        setEventName(eventRes.data.title);
      } catch (err) {
        console.error("Failed to load RSVPs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRsvps();
  }, [id]);

  const exportToCSV = () => {
    if (attendees.length === 0) return;

    const headers = ["Name", "Email", "Date of RSVP"];
    const rows = attendees.map((a) => [
      a.name,
      a.email,
      a.dateOfRsvp ? formatDate(a.dateOfRsvp) : "N/A",
    ]);

    const csvContent =
      [headers, ...rows]
        .map((row) => row.map((field) => `"${field}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `rsvps_${eventName || id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <Spinner size="xl" />;

  return (
    <VStack align="start" spacing={6} p={6} w="100%">
      <HStack justify="space-between" w="100%">
        <Button
          onClick={() => navigate(-1)}
          bg="brand.600"
          color="white"
          fontFamily={"mono"}
          borderRadius="full"
        >
          ← Back
        </Button>
        <Button
          onClick={exportToCSV}
          bg="brand.600"
          color="white"
          fontFamily={"mono"}
          borderRadius="full"
        >
          Export List
        </Button>
      </HStack>

      <Heading fontFamily="mono" color="brand.600">
        List of RSVPs for {eventName || `Event #${id}`}
      </Heading>

      {attendees.length === 0 ? (
        <Text fontFamily="mono">No RSVPs yet</Text>
      ) : (
        <Box w="100%" border="1px solid #ddd" borderRadius="12px" bg="white">
          <Table variant="simple">
            <Thead bg="brand.600">
              <Tr>
                <Th fontFamily="mono" color="white">Name</Th>
                <Th fontFamily="mono" color="white">Email</Th>
                <Th fontFamily="mono" color="white">Date of RSVP</Th>
              </Tr>
            </Thead>
            <Tbody>
              {attendees.map((a, idx) => (
                <Tr fontFamily={"mono"} key={idx}>
                  <Td fontFamily={"mono"}>{a.name}</Td>
                  <Td fontFamily={"mono"}>{a.email}</Td>
                  <Td fontFamily={"mono"}>
                    {a.dateOfRsvp ? formatDate(a.dateOfRsvp) : "N/A"}
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      )}
    </VStack>
  );
}
