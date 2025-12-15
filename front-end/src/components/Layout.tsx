import { Box, Flex, Text } from "@chakra-ui/react";
import { ReactNode } from "react";
import Header from "./Header";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <Flex direction="column" minH="100vh">
      {/* Header */}
      <Header />

      {/* Main content */}
      <Box flex="1" p={6} bg="background.light">
        {children}
      </Box>

      {/* Footer */}
      <Box as="footer" bg="brand.600" py={4} color="white" fontFamily="mono">
        <Flex maxW="6xl" mx="auto" justify="space-around" align="center">
          <Text fontWeight="bold">Ben</Text>
          <Text fontWeight="bold">Farhan</Text>
          <Text fontWeight="bold">Kerry</Text>
          <Text fontWeight="bold">Nathan</Text>
          <Text fontWeight="bold">Suha</Text>
          <Text fontWeight="bold">Shrish</Text>
        </Flex>
        <Text fontSize="sm" textAlign="center" mt={2} opacity={0.8}>
          © 2025 EventHub
        </Text>
      </Box>
    </Flex>
  );
}
