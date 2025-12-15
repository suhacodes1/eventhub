import { Table, TableContainer, Thead, Tbody, Tr, Th, Td, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import api from "../api";


type AuditLog = {
    id: number;
    action: string;
    entity: string;
    entityId: number;
    userEmail: string;
    timestamp: string;
    details: string;
}

export default function AdminLogs() {
    const [logs, setLogs] = useState<AuditLog[]>([]);

    useEffect(() => {
        api.get("/admin/logs").then((res) => {
            setLogs(res.data);
        });
    }, []);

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
        const year = d.getFullYear();
        const ordinal = getOrdinal(day);
        const time = d.toLocaleString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });

        return `${month} ${day}${ordinal} ${year} ${time}`;
    };

    return (
        <>
            {logs.length > 0 ? (
                <TableContainer maxW="100%" overflowX="auto" bg="gray.50" borderRadius="16px" border="1px solid #000" p={4}>
                    <Table variant="striped" colorScheme="gray">
                        <Thead>
                            <Tr>
                                <Th fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Action</Th>
                                <Th fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Entity</Th>
                                <Th fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Entity ID</Th>
                                <Th fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">User Email</Th>
                                <Th fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Timestamp</Th>
                                <Th fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Details</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            {logs.map((log) => (
                                <Tr key={log.id}>
                                    <Td fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">{log.action}</Td>
                                    <Td fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">{log.entity}</Td>
                                    <Td fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">{log.entityId}</Td>
                                    <Td fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">{log.userEmail}</Td>
                                    <Td fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">{formatDate(log.timestamp)}</Td>
                                    <Td fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">{log.details}</Td>
                                </Tr>
                            ))}
                        </Tbody>
                    </Table>
                </TableContainer>
            ) : (
                <Text fontFamily="mono" fontSize="60px" fontWeight="400" lineHeight="normal" textAlign="center" mt={20}>No logs found</Text>
            )}
        </>
    );
}
