import {
  Card,
  CardBody,
  CardFooter,
  Heading,
  Text,
  Button,
  Flex,
  Tag,
  TagLabel,
  Wrap,
  WrapItem,
  IconButton,
  Image,
  useToast,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useSession } from "../context/SessionContext";
import { useState } from "react";
import DeleteConfirmation from "./DeleteConfirmation";
import ViewReportModal from "./ViewReportModal";
import EventFormModal from "./EventFormModal";

// props are made
interface EventCardProps {
  // event id
  id: number;
  // event desc
  title: string;
  //account Id of organiser
  createdBy: number;
  description: string;
  startTime: string;
  status: string;
  location: string;
  price?: number;
  // key words tag
  tags?: string[];
  // open sign up if not logged in
  onSignupOpen?: () => void;
  onDeleted?: () => void;
}

const EventCard = ({
  id,
  title,
  createdBy,
  description,
  startTime,
  location,
  price,
  status,
  tags = [],
  onSignupOpen,
  onDeleted,
}: EventCardProps) => {
  const navigate = useNavigate();

  // re render when logged in
  const { isLoggedIn, role, accountId } = useSession();

  // share button hover
  const [isShareHover, setIsShareHover] = useState(false);
  const toast = useToast();

  // modal states
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isViewReportOpen, setIsViewReportOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  // handle share
  const handleShare = () => {
    try {
      const url = `${window.location.origin}/eventdetails/${id}`;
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

  //some booleans to determine roles
  const isAdmin = isLoggedIn && role?.toLowerCase() === "admin";
  const isOrganiser = isLoggedIn && accountId === createdBy;
  const canManageEvent = isAdmin || isOrganiser;


  // handle navigation depending on role
  const handleViewDetails = () => {
    if (!isLoggedIn || !role) {
      // not logged in = show signup modal
      onSignupOpen?.();
    } else if (
      role.toLowerCase() === "student" ||
      role.toLowerCase() === "admin" ||
      role.toLowerCase() === "organiser"
    ) {
      navigate(`/eventdetails/${id}`);
    } else {
      // fallback
      navigate("/");
    }
  };

  // for the proper date
  const getOrdinal = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return s[(v - 20) % 10] || s[v] || s[0];
  };

  // format function
  const formatDateTime = (dateString: string) => {
    const d = new Date(dateString);

    const month = d.toLocaleString("en-US", { month: "short" });
    const day = d.getDate();
    const ordinal = getOrdinal(day);
    const time = d.toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    return `${month} ${day}${ordinal} ${time}`;
  };

  return (
    <>
      <Card
        maxW="350px"
        bg="#D9D9D94D"
        borderRadius="40px"
        boxShadow="lg"
        border="2px solid #000"
        display="flex"
        flexDirection="column"
        justifyContent="space-between"
        data-testid={`card-${id}`}
      >
        <CardBody pt={4} pb={2} px={4}>
          <Heading
            fontSize="30px"
            fontFamily="mono"
            color="#000"
            textAlign="center"
            fontWeight="800"
            noOfLines={1}
          >
            {title}
          </Heading>

          <Text
            fontSize="18px"
            color="gray.800"
            mb={2}
            noOfLines={2}
            fontFamily="mono"
          >
            {description}
          </Text>

          <Text
            fontSize="18px"
            color="red.600"
            fontWeight="semibold"
            mb={1}
            fontFamily="mono"
          >
            {formatDateTime(startTime)}
          </Text>

          <Text
            fontSize="18px"
            color="red.700"
            fontWeight="bold"
            mb={2}
            fontFamily="mono"
          >
            Price: ${price !== undefined ? price.toFixed(2) : "0.00"}
          </Text>

          <Flex align="center" gap={2} color="gray.700">
            <Text fontSize="22px" fontFamily="mono">
              {location}
            </Text>
          </Flex>
          {tags && tags.length > 0 && (
            <Wrap spacing={2} mt={2}>
              {tags.map((kw, index) => (
                <WrapItem key={index}>
                  <Tag
                    size="md"
                    borderRadius="full"
                    variant="solid"
                    bg="#E57373"
                    color="#000"
                    fontFamily="mono"
                    px={3}
                  >
                    <TagLabel>{kw.toUpperCase()}</TagLabel>
                  </Tag>
                </WrapItem>
              ))}
            </Wrap>
          )}
        </CardBody>

        <CardFooter pt={2} pb={4} px={4}>
          <Flex w="100%" justify="center" gap={2}>
            <Button
              w="80%"
              onClick={handleViewDetails}
              fontSize="16px"
              fontWeight="600"
              borderRadius="20px"
              bg="#6B0000"
              color="#FFF"
              _hover={{ bg: "#4F0000" }}
              fontFamily="mono"
            >
              View Details
            </Button>

            {//Manage event Menu which provides admins and the organiser options to manage the event
              // options depend on the role and event status
              canManageEvent && (
                <Menu>
                  <MenuButton
                    w="80%"
                    fontSize="16px"
                    fontWeight="600"
                    borderRadius="20px"
                    bg="#D43333"
                    color="background.light"
                    _hover={{ bg: "#B10909" }}
                    fontFamily="mono"
                  >
                    Manage Event
                  </MenuButton>
                  <MenuList
                    bg="background.light"
                    shadow="lg"
                    borderRadius="16px"
                    border="1px solid #000"
                  >
                    {isAdmin && (
                      <MenuItem
                        borderRadius="16px"
                        bg="background.light"
                        color="black"
                        fontFamily="mono"
                        fontSize="20px"
                        fontWeight="400"
                        lineHeight="normal"
                        onClick={() => setIsViewReportOpen(true)}
                      >
                        View Reports
                      </MenuItem>
                    )}
                    {status === "UPCOMING" && isOrganiser && (
                      <MenuItem
                        borderRadius="16px"
                        bg="background.light"
                        color="black"
                        fontFamily="mono"
                        fontSize="20px"
                        fontWeight="400"
                        lineHeight="normal"
                        onClick={() => setIsEditOpen(true)}
                      >
                        Edit Event
                      </MenuItem>
                    )}
                    <MenuItem
                      borderRadius="16px"
                      bg="background.light"
                      color="red"
                      fontFamily="mono"
                      fontSize="20px"
                      fontWeight="400"
                      lineHeight="normal"
                      onClick={() => setIsDeleteOpen(true)}
                    >
                      Delete Event
                    </MenuItem>
                  </MenuList>
                </Menu>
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
              onClick={isLoggedIn ? handleShare : onSignupOpen}
            />
          </Flex>
        </CardFooter>
      </Card>
      <DeleteConfirmation
        isOpen={isDeleteOpen}
        eventTitle={title}
        eventId={id}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={onDeleted}
      />
      <ViewReportModal
  isOpen={isViewReportOpen}
  eventTitle={title}
  eventId={id}
  onClose={() => setIsViewReportOpen(false)}
 userRole={role || "STUDENT"} 
/>
      <EventFormModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        eventId={id}
        onSubmit={() => setIsEditOpen(false)}//TODO Implement - kerry
      />
    </>
  );
};

export default EventCard;
