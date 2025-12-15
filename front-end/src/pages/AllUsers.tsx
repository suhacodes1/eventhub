import { VStack, Heading, Text, Flex, InputGroup, InputLeftElement, Input, Image, SimpleGrid, useToast } from "@chakra-ui/react";
import UserCard from "../components/UserCard";
import { Account } from "../components/UserCard";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "../context/SessionContext";
import FilterTab from "../components/FilterTab";
import api from "../api";

export default function AllUsers() {
    const { isLoggedIn, role, accountId } = useSession();
    const toast = useToast();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [filterRole, setFilterRole] = useState<string>("");
    const [filterActive, setFilterActive] = useState<string>("");
    const [searchTerm, setSearchTerm] = useState<string>("");

    // updates the accounts when the status is changed
    const handleStatusChange = useCallback(
        (id: number, active: boolean) => {
            if (id === accountId) {
                toast({
                    title: "You cannot activate or deactivate your own account",
                    status: "error",
                    duration: 3000,
                    isClosable: true,
                    position: "bottom-right",
                });
                return; // prevent self-change
            }

            setAccounts((prev) =>
                prev.map((a) => (a.id === id ? { ...a, active } : a))
            );
        },
        [accountId, toast]
    );

    // fetches the accounts
    useEffect(() => {
        const fetchAccounts = async () => {
            const res = await api.get("/admin/accounts");
            setAccounts(res.data);
        };
        fetchAccounts();
    }, []);

    // role based access
    if (!(isLoggedIn && role?.toLowerCase() === "admin")) {
        return (
            <VStack spacing="24px" align="center" mt={8}>
                <Text fontFamily="mono" color="brand.600" fontSize="24px">
                    You do not have access to this page.
                </Text>
            </VStack>
        );
    }
    return (
        <VStack spacing="24px" align="left" mt={8}>
            <Flex justify="space-between" mb={6}>
                <Heading fontFamily="mono" color="brand.600">
                    Users
                </Heading>
                <Flex gap={4}>
                    <InputGroup maxW="480px" w="480px" h="45px" mr="16px">
                        <InputLeftElement pointerEvents="none" pl="16px" h="45px" alignItems="center">
                            <Image src="/search.svg" alt="Search" w="27px" h="27px" />
                        </InputLeftElement>
                        <Input
                            placeholder="search users"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            borderRadius="16px"
                            border="1px solid"
                            borderColor="brand.600"
                            h="45px"
                            pl="50px"
                            pr="16px"
                            fontFamily="mono"
                            _placeholder={{ color: "#000000", opacity: 0.5 }}
                        />

                    </InputGroup>
                    <FilterTab options={["student", "organiser", "admin"]} filter={filterRole} setFilter={setFilterRole} placeholder="All roles" />
                    <FilterTab options={["active", "inactive"]} filter={filterActive} setFilter={setFilterActive} placeholder="All status" />
                </Flex>
            </Flex>
            <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacingX={3} spacingY={8} w="100%" alignItems="center">
                {accounts
                    .filter((account) => filterRole === "" || account.role?.toLowerCase() === filterRole.toLowerCase())
                    .filter((account) => filterActive === "" || account.active === (filterActive.toLowerCase() === "active"))
                    .filter((account) => searchTerm === "" || account.name?.toLowerCase().includes(searchTerm.toLowerCase()) || account.email?.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map((account) => (
                        <UserCard
                            key={account.id}
                            {...account}
                            onStatusChange={handleStatusChange}
                        />
                    ))}
            </SimpleGrid>
        </VStack>
    );
}