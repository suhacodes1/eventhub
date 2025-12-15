import { useCallback, useEffect, useState } from "react";
import {
  Button,
  FormControl,
  FormLabel,
  Box,
  SimpleGrid,
  HStack,
  NumberInput,
  NumberInputField,
  Input,
  Textarea,
  Text,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverBody,
  PopoverArrow,
  PopoverCloseButton,
  useToast,
  useTheme,
} from "@chakra-ui/react";
import Select from "react-select";
import { useSession } from "../context/SessionContext";
import { CalendarIcon } from "@chakra-ui/icons";
import {
  InputGroup,
  InputRightElement,
  IconButton,
} from "@chakra-ui/react";
import { Portal } from "@chakra-ui/react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../theme/CalendarTheme.css";
import { EventApi } from "../eventApi";
import { TagApi } from "./tagApi";


interface EventFormProps {
  // null for new event, number for editing existing event
  eventId: number | null;
  onSubmit: () => void;
  onClose: () => void;
}

// time conssitent 
const formatDateTimeLocal = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const EventForm = ({ eventId, onSubmit, onClose }: EventFormProps) => {
  const { accountId } = useSession();
  const toast = useToast();

  //for styling non chakra ui components
  const theme = useTheme();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
    location: "",
    roomDetails: "",
    capacity: 0,
    price: 0.0,
    tags: [] as string[],
  });

  //Fetch event details if editing an existing event
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const fetchEvent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await EventApi.getEventByEventID(eventId!);
      setEvent(res.data);
    } catch (err) {
      console.error("Failed to fetch event details:", err);
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  const fillFormData = useCallback(() => {
    if (!event) return;
    setFormData({
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      location: event.location,
      roomDetails: event.roomDetails,
      capacity: event.capacity,
      price: event.price,
      tags: event.tags,
    });
  }, [event]);

  const [allTags, setAllTags] = useState<string[]>([]);
  const fetchAllTags = async () => {
    try {
      setAllTags(await TagApi.getAllTags());
    } catch (err) {
      console.error("Failed to fetch event details:", err);
    }
  };
  useEffect(() => {
    fetchAllTags();
    if (eventId !== null) {
      fetchEvent();
    }
  }, [eventId, fetchEvent]);

  useEffect(() => {
    if (event) {
      fillFormData();
    }
  }, [event, fillFormData]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    // Title required
    if (!formData.title.trim()) {
      toast({ title: "Validation Error", description: "Title is required.", status: "error" });
      return false;
    }

    // Capacity must be > 0
    if (formData.capacity <= 0) {
      toast({ title: "Validation Error", description: "Capacity must be greater than 0.", status: "error" });
      return false;
    }

    // validation checks
    const now = new Date();
    const start = formData.startTime ? new Date(formData.startTime) : null;
    const end = formData.endTime ? new Date(formData.endTime) : null;

    if (!start) {
      toast({ title: "Validation Error", description: "Start time is required.", status: "error" });
      return false;
    }

    if (end && end < start) {
      toast({ title: "Validation Error", description: "End time cannot be before start time.", status: "error" });
      return false;
    }

    if (start < now) {
      toast({
        title: "Validation Error",
        description: "Start time cannot be in the past.",
        status: "error",
      });
      return false;
    }

    return true;
  };


  const handleSubmit = async () => {
    if (eventId === null) {
      await createEvent();
    } else {
      await updateEvent();
    }
  };

  const createEvent = async () => {

    if (!validateForm()) return;
    if (!accountId) {
      toast({
        title: "Error Creating Event",
        description: "Could not find account Id.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }
    try {
      const req = {
        ...formData,
        createdBy: accountId,
        startTime: formData.startTime ? new Date(formData.startTime).toISOString() : null,
        endTime: formData.endTime ? new Date(formData.endTime).toISOString() : null,
      };
      await EventApi.createEvent(req);

      toast({
        title: "Event Created",
        description: "Your event has been successfully created.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      onSubmit();
      onClose();
    } catch (err) {
      toast({
        title: "Creation Failed",
        description: "There was an error creating your event.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      console.error("Failed to create event:", err);
    }
  };

  const updateEvent = async () => {
    if (!accountId) {
      toast({
        title: "Error Editing Event",
        description: "Could not find account Id.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      throw new Error("No account ID found. Cannot create event.");
    }
    try {
      const req = {
        ...formData,
        createdBy: accountId,
        id: eventId,
      };
      await EventApi.editEvent(req);
      toast({
        title: "Event Edited",
        description: "Your event has been successfully edited.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
      onSubmit();
    } catch (err) {
      toast({
        title: "Editing Failed",
        description: "There was an error editing your event.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      console.error("Failed to create event:", err);
    }
  };

  //For adding new tags
  const [newTagName, setNewTagName] = useState("");
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  return (
    <div>
      {loading ? (
        <Text>Loading...</Text>
      ) : (
        <div>
          <Box w="100%" display="flex">
            <Box w="100%">
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                <FormControl>
                  <FormLabel
                    fontSize="18px"
                    color="gray.800"
                    mb={2}
                    noOfLines={2}
                    fontFamily="mono"
                  >
                    Title
                  </FormLabel>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    bg="#D9D9D9"
                    borderRadius="16px"
                    h="45px"
                    border="none"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel
                    fontSize="18px"
                    color="gray.800"
                    mb={2}
                    noOfLines={2}
                    fontFamily="mono"
                  >
                    Description
                  </FormLabel>
                  <Textarea
                    value={formData.description}
                    onChange={(e) =>
                      handleChange("description", e.target.value)
                    }
                    bg="#D9D9D9"
                    borderRadius="16px"
                    h="45px"
                    border="none"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="18px" color="gray.800" mb={2} fontFamily="mono">
                    Start Time
                  </FormLabel>
                  <InputGroup>
                    {/* Native input (typing allowed) */}
                    <Input
                      value={formData.startTime}
                      type="datetime-local"
                      onChange={(e) => handleChange("startTime", e.target.value)}
                      placeholder="Select start date & time"
                      bg="#D9D9D9"
                      borderRadius="16px"
                      h="45px"
                      border="none"
                    />
                    <InputRightElement h="full">
                      <Popover placement="bottom-start">
                        <PopoverTrigger>
                          <IconButton
                            aria-label="Select start date"
                            icon={<CalendarIcon />}
                            variant="ghost"
                            size="sm"
                          />
                        </PopoverTrigger>
                        <Portal>
                          <PopoverContent w="auto" border="none" boxShadow="lg" p={4} zIndex={1500}>
                            {/* Calendar (date only) */}
                            <Calendar
                              value={formData.startTime ? new Date(formData.startTime) : new Date()}
                              onChange={(val) => {
                                const current = formData.startTime
                                  ? new Date(formData.startTime)
                                  : new Date();
                                const selectedDate = val as Date;

                                // preserve hours/minutes
                                selectedDate.setHours(current.getHours());
                                selectedDate.setMinutes(current.getMinutes());

                                handleChange("startTime", formatDateTimeLocal(selectedDate));
                              }}
                              className="custom-calendar"
                            />
                            {/* Time picker */}
                            <Input
                              type="time"
                              mt={3}
                              value={
                                formData.startTime
                                  ? new Date(formData.startTime).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false,
                                  })
                                  : ""
                              }
                              onChange={(e) => {
                                const date = formData.startTime
                                  ? new Date(formData.startTime)
                                  : new Date();
                                const [hours, minutes] = e.target.value.split(":");
                                date.setHours(Number(hours));
                                date.setMinutes(Number(minutes));
                                handleChange("startTime", formatDateTimeLocal(date));
                              }}
                            />
                          </PopoverContent>
                        </Portal>
                      </Popover>
                    </InputRightElement>
                  </InputGroup>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="18px" color="gray.800" mb={2} fontFamily="mono">
                    End Time
                  </FormLabel>
                  <InputGroup>
                    {/* Native input (typing allowed) */}
                    <Input
                      value={formData.endTime}
                      type="datetime-local"
                      onChange={(e) => handleChange("endTime", e.target.value)}
                      placeholder="Select end date & time"
                      bg="#D9D9D9"
                      borderRadius="16px"
                      h="45px"
                      border="none"
                    />
                    <InputRightElement h="full">
                      <Popover placement="bottom-start">
                        <PopoverTrigger>
                          <IconButton
                            aria-label="Select end date"
                            icon={<CalendarIcon />}
                            variant="ghost"
                            size="sm"
                          />
                        </PopoverTrigger>
                        <Portal>
                          <PopoverContent w="auto" border="none" boxShadow="lg" p={4} zIndex={1500}>
                            {/* Calendar (date only) */}
                            <Calendar
                              value={formData.endTime ? new Date(formData.endTime) : new Date()}
                              onChange={(val) => {
                                const current = formData.endTime
                                  ? new Date(formData.endTime)
                                  : new Date();
                                const selectedDate = val as Date;

                                // preserve hours/minutes
                                selectedDate.setHours(current.getHours());
                                selectedDate.setMinutes(current.getMinutes());

                                handleChange("endTime", formatDateTimeLocal(selectedDate));
                              }}
                              className="custom-calendar"
                            />
                            {/* Time picker */}
                            <Input
                              type="time"
                              mt={3}
                              value={
                                formData.endTime
                                  ? new Date(formData.endTime).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false,
                                  })
                                  : ""
                              }
                              onChange={(e) => {
                                const date = formData.endTime
                                  ? new Date(formData.endTime)
                                  : new Date();
                                const [hours, minutes] = e.target.value.split(":");
                                date.setHours(Number(hours));
                                date.setMinutes(Number(minutes));
                                handleChange("endTime", formatDateTimeLocal(date));
                              }}
                            />
                          </PopoverContent>
                        </Portal>
                      </Popover>
                    </InputRightElement>
                  </InputGroup>
                </FormControl>


                <FormControl>
                  <FormLabel
                    fontSize="18px"
                    color="gray.800"
                    mb={2}
                    noOfLines={2}
                    fontFamily="mono"
                  >
                    Location
                  </FormLabel>
                  <Input
                    value={formData.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    bg="#D9D9D9"
                    borderRadius="16px"
                    h="45px"
                    border="none"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel
                    fontSize="18px"
                    color="gray.800"
                    mb={2}
                    noOfLines={2}
                    fontFamily="mono"
                  >
                    Room Details
                  </FormLabel>
                  <Input
                    value={formData.roomDetails}
                    onChange={(e) => handleChange("roomDetails", e.target.value)}
                    bg="#D9D9D9"
                    borderRadius="16px"
                    h="45px"
                    border="none"
                  />
                </FormControl>


                <div>
                  <FormControl>
                    <FormLabel
                      fontSize="18px"
                      color="gray.800"
                      mb={2}
                      noOfLines={2}
                      fontFamily="mono"
                    >
                      Tags
                    </FormLabel>
                    {/* Special select box with weird styling rules, allows user to select multiple options */}
                    <Select
                      isMulti
                      name="tags"
                      options={allTags.map((tag) => ({
                        value: tag,
                        label: tag,
                      }))}
                      value={formData.tags.map((tag) => ({
                        value: tag,
                        label: tag,
                      }))}
                      onChange={(selectedOptions) => {
                        const tags = selectedOptions
                          ? selectedOptions.map((option) => option.value)
                          : [];
                        handleChange("tags", tags);
                      }}
                      styles={{
                        control: (base, state) => ({
                          ...base,
                          backgroundColor: "#D9D9D9",
                          borderRadius: "16px",
                          border: "none",
                          minHeight: "45px",
                          boxShadow: state.isFocused
                            ? "0 0 0 2px #D43333"
                            : "none",
                          fontFamily: theme.fonts.mono,
                          fontSize: "16px",
                        }),
                        multiValue: (base) => ({
                          ...base,
                          backgroundColor: "#D43333",
                          borderRadius: "12px",
                          padding: "2px 6px",
                          color: "white",
                        }),
                        multiValueLabel: (base) => ({
                          ...base,
                          color: "white",
                          fontWeight: "bold",
                        }),
                        multiValueRemove: (base) => ({
                          ...base,
                          color: "white",
                          ":hover": {
                            backgroundColor: "#B10909",
                            color: "white",
                          },
                        }),
                        placeholder: (base) => ({
                          ...base,
                          color: "#666",
                        }),
                        input: (base) => ({
                          ...base,
                          color: "#333",
                        }),
                        menu: (base) => ({
                          ...base,
                          borderRadius: "12px",
                          zIndex: 10,
                          backgroundColor: "#D9D9D9",
                        }),
                        option: (base, state) => ({
                          ...base,
                          backgroundColor: state.isFocused
                            ? "#D43333"
                            : "#D9D9D9",
                          color: state.isFocused ? "#fff" : "#333",
                          fontSize: "16px",
                          padding: "10px",
                        }),
                      }}
                    />
                  </FormControl>

                  <Popover
                    isOpen={isPopoverOpen}
                    onClose={() => setIsPopoverOpen(false)}
                    placement="right"
                  >
                    <PopoverTrigger>
                      <Button
                        bg="#D43333"
                        color="background.light"
                        borderRadius="full"
                        fontWeight="bold"
                        fontSize="18px"
                        _hover={{ bg: "#B10909" }}
                        onClick={() => setIsPopoverOpen(true)}
                        m={1}
                        fontFamily="mono"
                      >
                        Create New Tag
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      bg="background.light"
                      p={10}
                      borderRadius="30"
                      fontFamily="mono"
                    >
                      <PopoverArrow />
                      <PopoverCloseButton />
                      <PopoverHeader>Add New Tag</PopoverHeader>
                      <PopoverBody>
                        <Input
                          placeholder="Tag name"
                          value={newTagName}
                          onChange={(e) => setNewTagName(e.target.value)}
                          mb={2}
                          bg="#D9D9D9"
                          borderRadius="16px"
                          h="45px"
                          border="none"
                        />
                        <Button
                          bg="#D43333"
                          color="background.light"
                          borderRadius="full"
                          fontWeight="bold"
                          fontSize="18px"
                          _hover={{ bg: "#B10909" }}
                          onClick={() => {
                            const trimmed = newTagName.trim();
                            if (trimmed && !allTags.includes(trimmed)) {
                              setAllTags((prev) => [...prev, trimmed]);
                              setFormData((prev) => ({
                                ...prev,
                                tags: [...prev.tags, trimmed],
                              }));
                            }
                            setNewTagName("");
                            setIsPopoverOpen(false);
                          }}
                        >
                          Create Tag
                        </Button>
                      </PopoverBody>
                    </PopoverContent>
                  </Popover>
                </div>

                <FormControl>
                  <FormLabel
                    fontSize="18px"
                    color="gray.800"
                    mb={2}
                    noOfLines={2}
                    fontFamily="mono"
                  >
                    Capacity
                  </FormLabel>
                  <NumberInput
                    value={formData.capacity}
                    onChange={(val) => handleChange("capacity", Number(val))}
                    bg="#D9D9D9"
                    borderRadius="16px"
                    h="45px"
                    border="none"
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>

                <FormControl>
                  <FormLabel
                    fontSize="18px"
                    color="gray.800"
                    mb={2}
                    noOfLines={2}
                    fontFamily="mono"
                  >
                    Price
                  </FormLabel>
                  <NumberInput
                    precision={2}
                    step={0.01}
                    value={formData.price}
                    onChange={(val) => handleChange("price", val)}
                    bg="#D9D9D9"
                    borderRadius="16px"
                    h="45px"
                    border="none"
                  >
                    <NumberInputField />
                  </NumberInput>
                </FormControl>

              </SimpleGrid>
            </Box>
          </Box>
          <HStack padding={10}>
            <Button
              onClick={handleSubmit}
              bg="#D43333"
              color="background.light"
              borderRadius="full"
              fontWeight="bold"
              fontFamily={"mono"}
              fontSize="18px"
              _hover={{ bg: "#B10909" }}
            >
              Submit
            </Button>
            <Button
              onClick={onClose}
              bg="brand.500"
              color="background.light"
              borderRadius="full"
              fontWeight="bold"
              fontFamily={"mono"}
              fontSize="18px"
              _hover={{ bg: "#4F0000" }}
            >
              Cancel
            </Button>
          </HStack>
        </div>
      )}
    </div>
  );
};

export default EventForm;
