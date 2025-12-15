import EventForm from "./EventForm";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Box,
} from "@chakra-ui/react";

interface EventFormModalProps {
  isOpen: boolean;
  eventId: number;
  onClose: () => void;
  onSubmit: () => void;
}

const EventFormModal = ({
  isOpen,
  eventId,
  onClose,
  onSubmit,
}: EventFormModalProps) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent
        bg="background.light"
        px={10}
        py={6}
        borderRadius="30"
        fontFamily="mono"
        maxW="66vw"
        mx="auto"
        w="100%"
      >
        <ModalHeader
          color="brand.500"
          fontWeight="700"
          fontSize="36px"
          textAlign="center"
        >
          Edit Event
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Box w="100%">
            <EventForm
              eventId={eventId}
              onClose={onClose}
              onSubmit={onSubmit}
            />
          </Box>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default EventFormModal;
