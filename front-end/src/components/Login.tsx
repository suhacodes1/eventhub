import { useState } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  VStack,
  Input,
  Button,
  Text,
  Link,
  useToast,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useSession } from "../context/SessionContext";
import { useEffect } from "react";
import api from "../api";

// login checks : modal is open 
interface LoginProps {
  isOpen?: boolean;
  // closes the modal
  onClose: () => void;
  // siwtches to signip modal
  onSwitchToSignUp: () => void;
  // if login succeds
  onLoginSuccess: () => void;
}



const Login = ({
  isOpen = true,
  onClose = () => { },
  onSwitchToSignUp = () => { },
  onLoginSuccess = () => { },
}: LoginProps) => {
  // refresh session 
  const { refreshSession } = useSession();
  // keeps passwords emails 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // toast messages
  const toast = useToast();
  // routing 
  const navigate = useNavigate();

  // checks all fields
  const handleLogin = async () => {
    if (!password) {
      toast({ title: "Please fill in your password", status: "warning", duration: 3000, isClosable: true, position: "bottom-right" });
      return;
    } else if (!email) {
      toast({ title: "Please fill in your email", status: "warning", duration: 3000, isClosable: true, position: "bottom-right" });
      return;
    } else if (!email && !password) {
      toast({ title: "Please fill in al the fields above ", status: "warning", duration: 3000, isClosable: true, position: "bottom-right" });
      return;
    }

    // checks with email and password listed 
    try {
      const res = await api.post(
        "/auth/signin",
        { email: email.toLowerCase().trim(), password }
      );
      // 200 ok = login done !!
      if (res.status === 200) {
        toast({ title: "Login successful", status: "success", duration: 3000, isClosable: true, position: "bottom-right" });

        onLoginSuccess();
        onClose();

        // check if session is refreshed
        await refreshSession();

        try {
          // const sessionRes = await api.get("/auth/session");
        } catch (err) {
          console.error("Failed to refresh session after login:", err);
        }
        // change to lower case - DB it is upper case 
        const role = res.data.role?.toLowerCase();

        // navigate to correct dashboard 
        if (role === "student") {
          navigate("/student-dashboard");
        } else if (role === "organiser") {
          navigate("/organiser-dashboard");
        } else if (role === "admin") {
          navigate("/admin-dashboard");
        } else {
          toast({
            title: "Unknown role — please contact support.",
            status: "error",
            duration: 3000,
            isClosable: true,
            position: "bottom-right",
          });
        }
      }
      // error handling if password / email doesnt match or if sign up is not there 
    } catch (err: any) {
      const status = err.response?.status;
      let message = "Login failed";

      if (status === 401) {
        message = "Incorrect email or password. Please try again.";
      } else if (status === 404) {
        message = "Account not found. Please sign up first.";
      } else if (status === 403) {
        message = "Account deactivated please contact an administrator.";
      }
      toast({ title: message, status: "error", duration: 3000, isClosable: true, position: "bottom-right" });
    }
  };

  // used to prevent the credentials to show up again once logged out - security issue 
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
    }
  }, [isOpen]);
  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent
        bg="background.light"
        p={8}
        borderRadius="md"
        fontFamily="mono"
      >
        <ModalHeader
          color="brand.500"
          fontWeight="700"
          fontSize="24px"
          textAlign="center"
        >
          LOGIN
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4} align="stretch">
            <Text fontWeight="bold">Email</Text>
            <Input
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              bg="#E0DCD4"
              border="none"
              isRequired
            />

            <Text fontWeight="bold">Password</Text>
            <Input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              bg="#E0DCD4"
              border="none"
              isRequired
            />

            <Button
              onClick={handleLogin}
              bg="brand.500"
              color="white"
              w="100%"
              borderRadius="full"
              fontWeight="bold"
              fontSize="18px"
              _hover={{ bg: "#4F0000" }}
            >
              Log In
            </Button>

            <Text fontSize="sm" textAlign="center">
              Don&apos;t have an account yet?{" "}
              <Link
                color="brand.500"
                fontWeight="bold"
                cursor="pointer"
                onClick={() => {
                  onClose();
                  onSwitchToSignUp();
                }}
              >
                Sign Up
              </Link>
            </Text>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default Login;
