import { useState } from "react";
import {
    Card,
    CardBody,
    Heading,
    Text,
    Button,
    Flex,
} from "@chakra-ui/react";
import { useToast } from "@chakra-ui/react";
import { useSession } from "../context/SessionContext";
import api from "../api";

export type Account = {
    id: number;
    name: string;
    email: string;
    role: string;
    active: boolean;
    joinedDate: string;
    onStatusChange: (id: number, active: boolean) => void;
};

export default function UserCard({
    id,
    name,
    email,
    role,
    active,
    joinedDate,
    onStatusChange,
}: Account) {

    const [isActive, setIsActive] = useState(active);
    const [submitting, setSubmitting] = useState(false);
    const { accountId } = useSession();
    const toast = useToast();
    const handleActivate = async () => {
        setSubmitting(true);
        // error if user tries to activate or deactivate their own account
        if (accountId === id) {
            toast({ title: "You cannot activate or deactivate your own account", status: "error", duration: 3000, isClosable: true, position: "bottom-right" });
            setSubmitting(false);
            return;
        }

        // activate or deactivate account
        try {
            const next = !isActive;
            await api.patch(`/admin/accounts/${id}/active`, null, {
                params: { active: next },
                withCredentials: true,
            });
            setIsActive(next);
            if (onStatusChange) {
                onStatusChange(id, next);
            }
            toast({ title: next ? "Account activated" : "Account deactivated", status: "success", duration: 3000, isClosable: true, position: "bottom-right" });
        } catch (err) {
            console.error("Failed to change active status of account:", err);
        } finally {
            setSubmitting(false);
        }
    };

    // formatting helper functions
    const formatRole = (role: string) => {
        return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
    };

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

    return (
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
            <CardBody>
                <Flex direction="column" gap={4} align="">
                    <Heading
                        fontSize="36px"
                        fontFamily="mono"
                        color="#000"
                        fontWeight="800"
                        noOfLines={1}
                    >
                        {name}
                    </Heading>
                    <Text fontSize="20px" color="gray.800" fontFamily="mono">
                        <span style={{ fontWeight: "bold" }}>Email:</span> {email}
                    </Text>
                    <Text fontSize="20px" color="gray.800" fontFamily="mono">
                        <span style={{ fontWeight: "bold" }}>Role:</span> {formatRole(role)}
                    </Text>
                    <Text fontSize="20px" color="gray.800" fontFamily="mono">
                        <span style={{ fontWeight: "bold" }}>Joined Date:</span> {formatDate(joinedDate)}
                    </Text>
                    <Button
                        variant="outline"
                        color={isActive ? "red" : "green"}
                        border="2px solid"
                        borderRadius="20px"
                        fontFamily="mono"
                        _hover={{ bg: isActive ? "red.100" : "green.100" }}
                        onClick={handleActivate}
                        isLoading={submitting}
                    >
                        {isActive ? "Deactivate" : "Activate"}
                    </Button>
                </Flex>
            </CardBody>
        </Card>
    );
}