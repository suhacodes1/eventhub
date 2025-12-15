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
  Select,
  useToast,
  Link,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useSession } from "../context/SessionContext";
import api from "../api";

interface SignUpProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
  onLoginSuccess: () => void;
}

const SignUp = ({ isOpen, onClose, onSwitchToLogin, onLoginSuccess }: SignUpProps) => {
  // refresh the session to get user 
  const { refreshSession } = useSession();
  // role set (student and organiser only)
  const [role, setRole] = useState("");
  // set email
  const [email, setEmail] = useState("");
  // set password 
  const [password, setPassword] = useState("");
  // confirm password set 
  const [confirm, setConfirm] = useState("");
  // set name 
  const [name, setName] = useState("");
  // messages toast 
  const toast = useToast();
  // routing 
  const navigate = useNavigate();

  // error handling - if any of these fields are not inputed 
  const handleSignup = async () => {
    if (!name || !email || !password || !confirm || !role) {
      toast({ title: "Please fill in all fields", status: "warning", duration: 3000, isClosable: true, position: "bottom-right" });
      return;
    }
    // error handling - if passwords don't match 
    if (password !== confirm) {
      toast({ title: "Passwords do not match", status: "error", duration: 3000, isClosable: true, position: "bottom-right" });
      return;
    }
    // strong password checks 
    const strongPassword = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!strongPassword.test(password)) {
      toast({
        title: "Password must be >= 8 characters long, include 1 uppercase & 1 number",
        status: "warning",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
      return;
    }
    // calls signup 
    try {
      const res = await api.post(
        "/auth/signup",
        {
          name,
          email: email.toLowerCase().trim(),
          password,
          role: role.toUpperCase(),
        }
      );
      // toast message once sign up is done 
      toast({ title: "Signup successful", status: "success", duration: 3000, isClosable: true, position: "bottom-right" });
      onLoginSuccess();

      // convert to lower case since in the DB its upper case 
      const userRole = res.data.role?.toLowerCase();
      if (userRole === "student") {
        // before u get to dashboard must enter user interests
        navigate("/user-interests");
        //navigate("/student-dashboard");
      } else if (userRole === "organiser") {
        navigate("/organiser-dashboard");
      } else if (userRole === "admin") {
        navigate("/admin-dashboard");
      }
      // clals session 
      await refreshSession();
      onClose();
      // error handling if email exists 
    } catch (err: any) {
      const status = err.response?.status;
      let message = "Signup failed";

      if (status === 400 && err.response?.data?.includes("exists")) {
        message = "Email already exists. Please sign in instead.";
      }

      toast({ title: message, status: "error", duration: 3000, isClosable: true, position: "bottom-right" });
    }
  };


  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered>
      <ModalOverlay />
      <ModalContent bg="background.light" p={8} borderRadius="md" fontFamily="mono">
        <ModalHeader
          color="brand.500"
          fontWeight="700"
          fontSize="24px"
          textAlign="center"
        >
          SIGN UP
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4} align="stretch">
            <Text fontWeight="bold">Name</Text>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              bg="#E0DCD4"
              border="none"
            />

            <Text fontWeight="bold">Email</Text>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              bg="#E0DCD4"
              border="none"
            />

            <Text fontWeight="bold">Role</Text>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Select Role"
              bg="#E0DCD4"
              border="none"
            >
              <option value="student">Student</option>
              <option value="organiser">Organiser</option>
            </Select>

            <Text fontWeight="bold">Password</Text>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              bg="#E0DCD4"
              border="none"
            />

            <Text fontWeight="bold">Confirm Password</Text>
            <Input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm Password"
              bg="#E0DCD4"
              border="none"
            />

            <Button
              onClick={handleSignup}
              bg="brand.500"
              color="white"
              w="100%"
              borderRadius="full"
              fontWeight="bold"
              fontSize="18px"
              _hover={{ bg: "#4F0000" }}
            >
              Sign Up
            </Button>

            <Text fontSize="sm" textAlign="center">
              Already have an account?{" "}
              <Link
                color="brand.500"
                fontWeight="bold"
                cursor="pointer"
                onClick={() => {
                  onClose();
                  onSwitchToLogin();
                }}
              >
                Log In
              </Link>
            </Text>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
};

export default SignUp;
