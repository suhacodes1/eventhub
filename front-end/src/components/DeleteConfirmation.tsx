import { useState } from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    Button,
    Text,
    ModalFooter,
    useToast,
} from "@chakra-ui/react";
import api from "../api";

interface DeleteConfirmationProps {
    isOpen: boolean;
    onClose: () => void;
    eventId: number;
    eventTitle: string;
    onDeleted?: () => void;
}

const DeleteConfirmation = ({ isOpen, onClose, eventId, eventTitle, onDeleted }: DeleteConfirmationProps) => {

    const toast = useToast();
    const [isDeleting, setIsDeleting] = useState(false);
    const handleDelete = async () => {
        try {
            setIsDeleting(true);
            await api.delete(`/admin/events/${eventId}/delete`);
            setIsDeleting(false);
            toast({
                title: "Event deleted",
                description: "The event has been deleted.",
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "bottom-right",
            });
            onClose();
            onDeleted?.();
        } catch (error) {
            console.error("Failed to delete event:", error);
            setIsDeleting(false);
            toast({
                title: "Failed to delete event",
                description: "Please try again.",
                status: "error",
                duration: 3000,
                isClosable: true,
                position: "bottom-right",
            });
        }
    };
    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="md" data-testid="delete-confirmation-modal">
            <ModalOverlay />
            <ModalContent
                bg="background.light"
                p={10}
                borderRadius="30"
                fontFamily="mono"
            >
                <ModalHeader
                    color="brand.500"
                    fontWeight="700"
                    fontSize="36px"
                    textAlign="center"
                >
                    Delete Event
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody textAlign="center" fontSize="20px">
                    <Text fontWeight="normal">Are you sure you want to delete</Text>
                    <Text fontWeight="bold">{eventTitle}?</Text>
                </ModalBody>
                <ModalFooter display="flex" justifyContent="center" gap={4}>
                    <Button onClick={handleDelete} bg="#D43333" color="background.light" borderRadius="full" fontWeight="bold" fontSize="18px" _hover={{ bg: "#B10909" }} isLoading={isDeleting}>Delete</Button>
                    <Button onClick={onClose} bg="brand.500" color="background.light" borderRadius="full" fontWeight="bold" fontSize="18px" _hover={{ bg: "#4F0000" }}>Cancel</Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default DeleteConfirmation;