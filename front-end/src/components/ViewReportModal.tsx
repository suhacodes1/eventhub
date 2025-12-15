import { useEffect, useState } from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    Table,
    TableContainer,
    Thead,
    Tbody,
    Tr,
    Td,
    Th,
    Text,
} from "@chakra-ui/react";
import api from "../api";

interface ViewReportModalProps {
    isOpen: boolean;
    onClose: () => void;
    eventId: number;
    eventTitle: string;
    userRole: string;  
}

interface Report {
    eventId: number;
    reportedBy: number;
    reason: string;
    createdTime: string;
}

const ViewReportModal = ({ isOpen, onClose, eventId, eventTitle, userRole }: ViewReportModalProps) => {
    const [reports, setReports] = useState<Report[]>([]);
    const [, setLoading] = useState(false);
    const [, setError] = useState<string | null>(null);
const [reportNames, setReportNames] = useState<Record<number, string>>({});

useEffect(() => {
  if (!isOpen || userRole !== "ADMIN") return;

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/admin/${eventId}`, {
        headers: { Role: userRole }
      });
      setReports(res.data);

      // fetch all reporter names in parallel
      const names: Record<number, string> = {};
      await Promise.all(
        res.data.map(async (report: Report) => {
          try {
            const accRes = await api.get(`/admin/accounts/${report.reportedBy}`);
            names[report.reportedBy] = accRes.data.name;
          } catch {
            names[report.reportedBy] = "Unknown";
          }
        })
      );
      setReportNames(names);
    } catch (err) {
      setError("Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  };

  fetchReports();
}, [isOpen, eventId, userRole]);


   // const fetchAccountName = async (accountId: number) => {
      //  const res = await axios.get(`/api/admin/accounts/${accountId}`);
      //  return res.data.name;
   // };

    // for the proper date 
    const getOrdinal = (n: number) => {
        const s = ["th", "st", "nd", "rd"];
        const v = n % 100;
        return s[(v - 20) % 10] || s[v] || s[0];
    };

    // format function
    const formatDate = (dateString: string) => {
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

    if (userRole !== "ADMIN") {
        //  Don’t even render table if not admin
        return (
            <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg">
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Access Denied</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <Text fontFamily="mono" color="red.500">
                            You do not have permission to view reports.
                        </Text>
                    </ModalBody>
                </ModalContent>
            </Modal>
        );
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="2xl" data-testid={`view-report-modal-${eventId}`}>
            <ModalOverlay />
            <ModalContent bg="background.light" p={6} borderRadius="20">
                <ModalHeader fontFamily="mono" color="brand.600">
                    Reports for {eventTitle}
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    {reports.length > 0 ? (
                        <TableContainer
                            maxH="500px"
                            overflowY="auto"
                            border="1px solid #E2E8F0"
                            bg="gray.50"
                            borderRadius="12px"
                        >
                            <Table size="md" variant="striped" colorScheme="gray" fontFamily="mono" sx={{ tableLayout: "fixed" }}>
                                <Thead>
                                    <Tr>
                                        <Th position="sticky" top={0} zIndex={1} bg="gray.50">Reported By</Th>
                                        <Th position="sticky" top={0} zIndex={1} bg="gray.50">Reason</Th>
                                        <Th position="sticky" top={0} zIndex={1} bg="gray.50">Created Time</Th>
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    {reports.map(report => (
                                        <Tr key={report.reportedBy}>
                                            <Td sx={{ wordBreak: "break-word", whiteSpace: "normal" }}> {reportNames[report.reportedBy] || "Loading..."}</Td>
                                            <Td sx={{ wordBreak: "break-word", whiteSpace: "normal" }}>{report.reason}</Td>
                                            <Td sx={{ wordBreak: "break-word", whiteSpace: "normal" }}>{formatDate(report.createdTime)}</Td>
                                        </Tr>
                                    ))}
                                </Tbody>
                            </Table>
                        </TableContainer>
                    ) : (
                        <Text fontFamily="mono" fontSize="20px" color="black">No reports found</Text>
                    )}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default ViewReportModal;
