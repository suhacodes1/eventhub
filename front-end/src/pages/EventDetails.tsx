import FeedbackForm from "../components/FeedbackForm";
import FeedbackList from "../components/FeedbackList";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { Flex } from "@chakra-ui/react";
import { useToast } from "@chakra-ui/react";
import { IconButton } from "@chakra-ui/react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";

import { QRCodeCanvas } from "qrcode.react";
import { DeleteIcon, EditIcon } from "@chakra-ui/icons";
import DeleteConfirmation from "../components/DeleteConfirmation";
import EventFormModal from "../components/EventFormModal";
import EventSuggestions from "../components/EventSuggestions";

import {
  VStack,
  HStack,
  Box,
  Heading,
  Text,
  Spinner,
  Button,
  Tag,
  Wrap,
  WrapItem,
  Image,
  Avatar,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
} from "@chakra-ui/react";
import { useSession } from "../context/SessionContext";
import ReportModal from "../components/ReportModal";
import PhotoGalleryModal from "../components/PhotoGalleryModal";
import api from "../api";

// badge import for badges
type Badge = {
  id: number;
  name: string;
  earned: boolean;
};

export default function EventDetails() {
  // check if rsvp is alr made
  const { id } = useParams<{ id: string }>();
  // goesto different pages
  const navigate = useNavigate();
  // checks event
  const [event, setEvent] = useState<any>(null);
  // loading icon
  const [loading, setLoading] = useState(false);
  // share buton hovering
  const [isShareHover, setIsShareHover] = useState(false);
  const toast = useToast();
  // qr code token
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [isRSVPed, setIsRSVPed] = useState(false);
  const [atCapacity, setAtCapacity] = useState(false)
  // make sure only students rsvp
  // session
  const { role, accountId } = useSession();
  // refresh key
  const [feedbackRefreshKey, setFeedbackRefreshKey] = useState(0);
  // makess the suggestions component to refetch when incremented
  const [suggestionsRefreshKey, setSuggestionsRefreshKey] = useState(0);
  // coordinates for google maps
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  //modal state
  const [isReportOpen, setIsReportOpen] = useState(false);

  // api google maps 
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY as string,
  });

  //modal states for delete and edit
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  // handles location 
  const location = useLocation();

  // confirmation dialog for cancelling paid RSVP
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement>(null);

  // handle share
  const handleShare = () => {
    try {
      const url = window.location.href;
      navigator.clipboard.writeText(url);
      toast({
        title: "Link copied!",
        description: "Event URL has been copied to your clipboard.",
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
    } catch (err) {
      console.error("Share failed:", err);
      toast({
        title: "Failed to copy",
        description: "Could not copy the link. Try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
    }
  };

  // extracted function to cancel RSVP
  const cancelRSVP = async () => {
    await api.post(
      `/rsvps/${event.id}?status=CANCELLED`,
      {}
    );

    setQrCode(null);
    setIsRSVPed(false);

    toast({
      title: "RSVP cancelled",
      description: "You have cancelled your RSVP for this event.",
      status: "info",
      duration: 3000,
      isClosable: true,
      position: "bottom-right",
    });

    onClose(); // close dialog if it was open
  };

  // RSVP (handles free + paid + badges)
  const handleRSVP = async () => {
    try {
      if (!isRSVPed) {
        if (event.price > 0) {
          // Paid event → ask backend for Stripe Checkout session
          const res = await api.post(
            `/payments/session/${event.id}`,
            {});

          const { url } = res.data;

          if (url) {
            window.location.href = url;
          } else {
            toast({
              title: "Payment error",
              description: "Unable to start payment session.",
              status: "error",
              duration: 3000,
              isClosable: true,
              position: "bottom-right",
            });
          }
          return;
        } else {
          // Free event = RSVP directly
          const res = await api.post(
            `/rsvps/${event.id}?status=GOING`,
            {}
          );

          const data = res.data;

          setQrCode(data.qrCodeToken);
          setIsRSVPed(true);
          setSuggestionsRefreshKey((k) => k + 1);

          toast({
            title: "RSVP confirmed!",
            description: "You have successfully RSVPed for this event.",
            status: "success",
            duration: 3000,
            isClosable: true,
            position: "bottom-right",
          });

          // Badge notifications
          if (data.newlyAwardedBadges?.length > 0) {
            data.newlyAwardedBadges.forEach((badge: Badge) => {
              toast({
                title: "New Badge Unlocked!",
                description: badge.name,
                status: "success",
                duration: 4000,
                isClosable: true,
                position: "bottom-right",
              });
            });
          }
        }
      } else {
        // Cancel RSVP → if paid, show confirmation dialog first
        if (event.price > 0) {
          onOpen();
        } else {
          await cancelRSVP();
        }
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "RSVP failed",
        description: "Please make sure you are logged in.",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
    }
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    if (queryParams.get("payment") === "cancelled") {
      toast({
        title: "Payment cancelled",
        description: "You were not charged and your RSVP was not confirmed.",
        status: "warning",
        duration: 4000,
        isClosable: true,
        position: "bottom-right",
      });
    }
  }, [location.search, toast]);

  useEffect(() => {
    const fetchEvent = async () => {
      // location set from google maps api
      setLoading(true);
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data);

        try {
          const countRes = await api.get(`/rsvps/event/count/${id}`);
          if (res.data.capacity && countRes.data >= res.data.capacity) {
            setAtCapacity(true);
          } else {
            setAtCapacity(false);
          }
        } catch (err) {
          console.error("Failed to fetch event attendee count:", err);
          setAtCapacity(false);
        }

        if (res.data.location) {
          const geoRes = await axios.get(
            `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
              res.data.location
            )}&key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}`
          );

          if (geoRes.data.status === "OK") {
            const loc = geoRes.data.results[0].geometry.location;
            setCoords({ lat: loc.lat, lng: loc.lng });
          }
        }

        // Check if user already RSVPed
        const rsvpRes = await api.get("/rsvps/my");
        const myRsvp = rsvpRes.data.find((r: any) => r.id === parseInt(id!));

        if (myRsvp && myRsvp.status === "GOING") {
          setIsRSVPed(true);
          setQrCode(myRsvp.qrCodeToken);
        }
      } catch (err) {
        console.error("Failed to fetch event details:", err);
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) return <Spinner size="xl" />;

  if (!event) {
    return (
      <VStack spacing={6} align="start" p={6}>
        <Text fontFamily="mono">Event not found</Text>
        <Button onClick={() => navigate(-1)}>← Back</Button>
      </VStack>
    );
  }

  return (
    <>
      <HStack align="start" spacing={10} p={10} w="100%">
        {/* Left column */}
        <VStack align="start" flex="2" spacing={6}>
          {/* Back Button */}
          <Button
            onClick={() => {
              if (role?.toUpperCase() === "ADMIN") {
                navigate("/admin-dashboard");
              } else if (role?.toUpperCase() === "ORGANISER") {
                navigate("/organiser-dashboard");
              } else {
                navigate("/student-dashboard");
              }
            }}
            bg="brand.600"
            color="white"
            borderRadius="full"
            fontFamily="mono"
            _hover={{ bg: "#4F0000" }}
          >
            ← Back
          </Button>

          {/* Title & Host 
            For organiser of event, renders edit and delete event buttons*/}
          <Box>
            <HStack>
              <Heading
                fontFamily="mono"
                color="brand.600"
                mb={2}
                fontSize="60px"
              >
                {event.title}
              </Heading>
              {accountId === event.createdBy && (
                <HStack>
                  {event.status === "UPCOMING" && (
                    <Button
                      bg="brand.600"
                      color="white"
                      borderRadius="full"
                      fontFamily="mono"
                      _hover={{ bg: "#4F0000" }}
                      onClick={() => setIsEditOpen(true)}
                    >
                      <EditIcon /> Edit
                    </Button>
                  )}
                  <Button
                    bg="brand.600"
                    color="white"
                    borderRadius="full"
                    fontFamily="mono"
                    _hover={{ bg: "#4F0000" }}
                    onClick={() => setIsDeleteOpen(true)}
                  >
                    <DeleteIcon /> Delete
                  </Button>
                </HStack>
              )}
            </HStack>
            <HStack spacing={3} align="center">
              <Avatar size="sm" name={event.organiserName || "Unknown"} />
              <Text fontFamily="mono" fontSize="20px" color="gray.600">
                Hosted by <b>{event.organiserName || "Unknown"}</b>
              </Text>
            </HStack>
          </Box>

          {/* Description */}
          <Box w="100%">
            <Heading fontSize="28px" mb={2} fontFamily="mono" color="brand.600">
              Description
            </Heading>
            <Text fontFamily="mono" fontSize="22px" color="gray.700" lineHeight="tall">
              {event.description}
            </Text>
          </Box>

          {/* TAGS */}
          {event.tags && event.tags.length > 0 && (
            <Wrap>
              {event.tags.map((tag: string, idx: number) => (
                <WrapItem key={idx}>
                  <Tag
                    size="lg"
                    borderRadius="full"
                    variant="solid"
                    bg="#E57373"
                    color="black"
                    fontFamily="mono"
                  >
                    {tag}
                  </Tag>
                </WrapItem>
              ))}
            </Wrap>
          )}

          {/* Feedback/Review section: students can post only after event is completed.
              Organisers/Admins can view the list but cannot post.*/}
          <Box
            w="100%"
            p={4}
            border="1px solid #ddd"
            borderRadius="12px"
            bg="white"
            mt={6}
          >
            <Heading
              fontSize="20px"
              mb={3}
              fontFamily="mono"
              color="brand.600"
            >
              Event Feedback
            </Heading>

            {/* Show the form only when:
                1) the event already happened (COMPLETED), and
                2) the current user is a STUDENT, and
                3) the student is not the organiser of this event. */}
            {event.status === "COMPLETED" ? (
              accountId !== event.createdBy && role === "STUDENT" ? (
                <div>
                  <Heading
                    fontSize="18px"
                    mb={3}
                    fontFamily="mono"
                    color="brand.600"
                  >
                    Rate this Event
                  </Heading>
                  <FeedbackForm
                    eventId={Number(id)}
                    starSize={9} // ≈ 36px stars; small but clear
                    // after save, bump a key so the list refetches and the new item
                    // appears immediately underneath the form
                    onSaved={() => setFeedbackRefreshKey((k) => k + 1)}
                  />
                </div>
              ) : null
            ) : (
              // For upcoming events, show a friendly “not available yet” message.
              <Text fontFamily="mono" color="gray.600" mb={3}>
                Feedback not yet available — this event hasn’t occurred.
              </Text>
            )}

            {/* Everyone can see the feedback list.
              It re-fetches whenever feedbackRefreshKey changes. */}
            <FeedbackList
              eventId={Number(id)}
              refreshKey={feedbackRefreshKey}
            />
          </Box>

          {/* Suggested events (students only) */}
          {role === "STUDENT" && (
            <Box w="100%" mt={8}>
              <EventSuggestions
                eventId={Number(id)}
                refreshKey={suggestionsRefreshKey}
              />
            </Box>
          )}
        </VStack>

        {/* Right column */}
        <VStack
          align="start"
          flex="1"
          spacing={6}
          bg="rgba(217, 217, 217, 0.3)"
          p={6}
          borderRadius="12px"
          boxShadow="md"
          minW="300px"
        >
          {/* Info Section */}
          <Box>
            <Text
              fontFamily="mono"
              fontWeight="bold"
              color="brand.600"
              fontSize={22}
            >
              Date:
            </Text>
            <Text fontFamily="mono" mb={3} fontSize={22}>
              {new Date(event.startTime).toLocaleDateString(undefined, {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}{" "}
              {new Date(event.startTime).toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              })}
            </Text>

            <Text fontFamily="mono" fontWeight="bold" color="brand.600" fontSize={22}>
              Location:
            </Text>
            <Text fontFamily="mono" mb={3} fontSize={22}>
              {event.location}
            </Text>

            {event.roomDetails && (
              <>
                <Text fontFamily="mono" fontWeight="bold" color="brand.600" fontSize={22}>
                  Room:
                </Text>
                <Text fontFamily="mono" mb={3} fontSize={22}>
                  {event.roomDetails}
                </Text>
              </>
            )}

            <Text
              fontFamily="mono"
              fontWeight="bold"
              color="brand.600"
              fontSize={22}
            >
              Price:
            </Text>
            <Text fontFamily="mono" mb={3} fontSize={22}>
              {event.price === 0 ? "Free" : `$${event.price}`}
            </Text>
          </Box>
          {/* put the share button*/}

          {/* Map Preview */}
          <Box w="100%" h="300px" borderRadius="12px" overflow="hidden" border="1px solid #ddd">
            {coords ? (
              isLoaded ? (
                <GoogleMap
                  mapContainerStyle={{ width: "100%", height: "100%" }}
                  center={coords}
                  zoom={15}
                >
                  <Marker position={coords} />
                </GoogleMap>
              ) : (
                <Text fontFamily="mono" color="gray.500" p={4}>
                  Loading map...
                </Text>
              )
            ) : (
              <Text fontFamily="mono" color="gray.500" p={4}>
                No map available for this event
              </Text>
            )}
          </Box>

          {/* RSVP + Share row */}
          <HStack w="100%" spacing={3}>
            <HStack w="100%" spacing={3}>
              {role === "STUDENT" && event.status !== "COMPLETED" && (
                (isRSVPed || !atCapacity) ? (
                  <Button
                    flex="1"
                    borderRadius="full"
                    bg={isRSVPed ? "green.600" : "brand.600"}
                    color="white"
                    _hover={{ bg: isRSVPed ? "green.700" : "#4F0000" }}
                    fontFamily="mono"
                    onClick={handleRSVP}
                  >
                    {isRSVPed
                      ? "RSVP'ed!"
                      : event.price > 0
                        ? `Pay & RSVP ($${event.price})`
                        : "RSVP"}
                  </Button>
                ) : (
                  <Button
                    flex="1"
                    borderRadius="full"
                    bg="grey"
                    color="white"
                    fontFamily="mono"
                  >
                    Event at capacity
                  </Button>
                ))}

              {role === "ORGANISER" && accountId === event.createdBy && (
                <Button
                  flex="1"
                  borderRadius="full"
                  bg="brand.600"
                  color="white"
                  _hover={{ bg: "brand.700" }}
                  fontFamily="mono"
                  onClick={() => navigate(`/events/${event.id}/rsvps`)}
                >
                  View RSVPs
                </Button>
              )}
            </HStack>

            {/* Show QR code if RSVPed */}
            {qrCode && (
              <Box
                w="100%"
                p={3}
                mt={4}
                border="1px solid #ddd"
                borderRadius="12px"
                bg="gray.50"
              >
                <Text
                  fontFamily="mono"
                  mb={2}
                  color="brand.600"
                  fontWeight="bold"
                  textAlign="center"
                >
                  Your RSVP QR Code:
                </Text>
                <Flex justify="center">
                  <QRCodeCanvas value={qrCode} size={120} />
                </Flex>
              </Box>
            )}

            <IconButton
              aria-label="Share Event"
              icon={
                <Image
                  src={
                    isShareHover ? "/sharebuttonhover.svg" : "/sharebutton.svg"
                  }
                  alt="Share"
                  w="20px"
                  h="20px"
                />
              }
              onMouseEnter={() => setIsShareHover(true)}
              onMouseLeave={() => setIsShareHover(false)}
              bg="transparent"
              border="1px solid #000"
              borderRadius="full"
              _hover={{ bg: "#E0DCD4" }}
              onClick={handleShare}
            />

            <Button
              borderRadius="full"
              bg="#D43333"
              color="white"
              _hover={{ bg: "#B10909" }}
              fontFamily="mono"
              onClick={() => setIsReportOpen(true)}
            >
              Report
            </Button>
          </HStack>

          {/* Gallery Button */}
          <Button
            w="100%"
            borderRadius="full"
            bg="brand.600"
            color="white"
            _hover={{ bg: "#4F0000" }}
            fontFamily="mono"
            onClick={() => setIsGalleryOpen(true)}
          >
            View Gallery
          </Button>
        </VStack>
      </HStack>

      {/* Cancel RSVP confirmation dialog for paid events */}
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold" fontFamily={"mono"}>
              Cancel RSVP?
            </AlertDialogHeader>

            <AlertDialogBody fontFamily={"mono"}>
              This is a paid event. If you cancel, you will lose your money and will
              not be eligible for a refund. Are you sure you want to continue?
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose} fontFamily={"mono"}>
                No, keep RSVP
              </Button>
              <Button color="brand.600" onClick={cancelRSVP} ml={3} fontFamily={"mono"}>
                Yes, cancel anyway
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>

      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        reportedBy={accountId || null}
        eventId={Number(id)}
      />
      <DeleteConfirmation
        isOpen={isDeleteOpen}
        eventTitle={event.title}
        eventId={event.id}
        onClose={() => navigate(-1)}
      />
      <EventFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        eventId={event.id}
        onSubmit={() => setIsEditOpen(false)} // TODO Implement - kerry
      />
      <PhotoGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        eventId={event.id}
        organiserId={event.createdBy}
      />
    </>
  );
}
