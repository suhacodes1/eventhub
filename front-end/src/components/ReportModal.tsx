import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Textarea,
  Button,
  Text,
  useToast,
} from "@chakra-ui/react";
import { useState } from "react";
import api from "../api";
import axios from "axios";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportedBy: number | null;
  eventId: number;
}

export default function ReportModal({
  isOpen,
  onClose,
  reportedBy,
  eventId,
}: ReportModalProps) {
  const [reportReason, setReportReason] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const toast = useToast();
  const handleReportSubmit = async () => {
    if (reportReason.length === 0) {
      toast({
        title: "Please fill in the report reason",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
      return;
    } else if (reportReason.length > 400) {
      toast({
        title: "Report reason is too long",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
      return;
    } else if (reportedBy === null) {
      toast({
        title: "Please log in to report an event",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
      return;
    }
    try {
      setIsSubmittingReport(true);
      const payload = {
        eventID: eventId,
        reportedBy: reportedBy,
        reason: reportReason.trim(),
        createdTime: new Date().toISOString().slice(0, 19),
      };
      await api.post(`/reports`, payload);
      setIsSubmittingReport(false);
      onClose();
      toast({
        title: "Report submitted",
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
    } catch (error) {
      console.error("Failed to report event:", error);
      setIsSubmittingReport(false);
      if (axios.isAxiosError(error) && error.response?.status === 400) {
        toast({
          title: "You already reported this event",
          status: "error",
          duration: 3000,
          isClosable: true,
          position: "bottom-right",
        });
        return;
      }
      toast({
        title: "Failed to report event",
        description: "Please try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
    }
  };
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size="md">
      <ModalOverlay />
      <ModalContent bg="background.light" p={6} borderRadius="20">
        <ModalHeader fontFamily="mono" color="brand.600">
          Report Event
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <Text fontFamily="mono" mb={2}>
            Please describe the issue:
          </Text>
          <Textarea
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Reason for reporting"
            fontFamily="mono"
            maxLength={400}
            isRequired
          />
        </ModalBody>
        <ModalFooter>
          <Button
            mr={3}
            onClick={onClose}
            borderRadius="full"
            fontFamily="mono"
          >
            Cancel
          </Button>
          <Button
            onClick={handleReportSubmit}
            isLoading={isSubmittingReport}
            bg="#D43333"
            color="white"
            _hover={{ bg: "#B10909" }}
            borderRadius="full"
            fontFamily="mono"
          >
            Submit Report
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
