import { useEffect, useState } from "react";
import {
  VStack,
  Button,
  Heading,
  Wrap,
  WrapItem,
  useToast,
  Box,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import api from "../api";

interface Interest {
  id: number;
  name: string;
}

const UserInterests = () => {
  const [interests, setInterests] = useState<Interest[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // fetch available interests
    api.get("/interests").then((res) => setInterests(res.data));

    // fetch current user’s saved interests
    api
      .get("/users/me/interests")
      .then((res) => setSelected(res.data.map((ui: any) => ui.interestID)))
      .catch(() => setSelected([]));
  }, []);

  const toggleSelect = (id: number) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const handleSave = async () => {
    try {
      await api.post("/users/me/interests", selected);
      toast({ title: "Interests saved!", status: "success" });
      navigate("/student-dashboard");
    } catch (err) {
      toast({ title: "Error saving interests", status: "error" });
    }
  };

  return (
    <VStack spacing={8} p={12} align="center" fontFamily="mono" w="100%">
      <Heading
        color="brand.600"
        fontSize={{ base: "2xl", md: "3xl" }}
        fontWeight="extrabold"
        textAlign="center" fontFamily={"mono"}
      >
        Select Your Interests
      </Heading>

      <Wrap spacing={6} justify="center" maxW="900px">
        {interests.map((i) => (
          <WrapItem key={i.id}>
            <Box
              as="button"
              onClick={() => toggleSelect(i.id)}
              px={8}
              py={4}
              borderRadius="full"
              fontWeight="bold"
              fontFamily="mono"
              fontSize="lg"
              minW="150px"
              textAlign="center"
              transition="all 0.25s ease"
              bg={selected.includes(i.id) ? "brand.600" : "gray.200"}
              color={selected.includes(i.id) ? "white" : "black"}
              _hover={{
                transform: "scale(1.05)",
                bg: selected.includes(i.id) ? "brand.700" : "gray.300",
              }}
              boxShadow={
                selected.includes(i.id)
                  ? "0 4px 12px rgba(79,0,0,0.4)"
                  : "sm"
              }
            >
              {i.name.toUpperCase()}
            </Box>
          </WrapItem>
        ))}
      </Wrap>

      <Button
  onClick={handleSave}
  bg="brand.600"
  color="white"
  borderRadius="xl"       
  px={12}
  py={6}
  fontSize="lg"
  fontFamily="mono"
  fontWeight="bold"
  mt={10}                
  _hover={{ bg: "brand.700", transform: "translateY(-2px)" }}
  boxShadow="0 6px 16px rgba(79,0,0,0.4)"
>
  Save & Continue
</Button>
    </VStack>
  );
};

export default UserInterests;
