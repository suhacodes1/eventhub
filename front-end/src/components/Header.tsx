import {
  Flex,
  Spacer,
  Button,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverBody,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Portal,
  Box,
} from "@chakra-ui/react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "../theme/CalendarTheme.css";
import Login from "./Login";
import SignUp from "./SignUp";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import { useEffect } from "react";
import { useSession } from "../context/SessionContext";
import Notifications from "./notifications";
import NotificationPreferences from "./notiPref";
import api from "../api";

const Header = () => {
  // checks if signup modal shows 
  const [isSignupOpen, setSignupOpen] = useState(false);
  // checks login modal is visible 
  const [isLoginOpen, setLoginOpen] = useState(false);
  // checks if user is logged in (session check)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // notification check 
  const toast = useToast();
  // navigate to other parts 
  const navigate = useNavigate();
  // clear searched term
  const location = useLocation();
  // gets the role using context
  const { setRole, role } = useSession();
  // date for calendar set to string instead of Date
  const [date, setDate] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // added search functionality 
  const [searchTerm, setSearchTerm] = useState("");
  // clear search
  useEffect(() => {
    if (location.state?.clearSearch) {
      setSearchTerm("");
      // remove the flag so it doesn’t continue to  reload
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.state, location.pathname]);
  // search handling
  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") {
      return;
    }
    const params = new URLSearchParams();
    const keyword = searchTerm.trim();
    if (keyword) {
      params.set("keyword", keyword);
    }
    if (date) {
      params.set("date", date);
    }

    // If nothing to search, do nothing
    if (!keyword && !date) return;

    navigate(`/search?${params.toString()}`);
  };

  // runs once 
  useEffect(() => {
    const checkSession = async () => {
      try {
        // calls api with cookie = check if user is logged in (withCred = cookies are sent with req)
        const res = await api.get("/auth/session");
        if (res.data?.active) {
          // is logged in true if logged in else false 
          setIsLoggedIn(true);
        } else {
          setIsLoggedIn(false);
        }
      } catch {
        setIsLoggedIn(false);
      }
    };

    checkSession();
  }, [role]);

  // clear cookie 
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout", {});
      toast({ title: "Logged out", status: "success", duration: 3000, isClosable: true, position: "bottom-right" });

      setIsLoggedIn(false);
      setRole(null);
      // clear search item
      setSearchTerm("");
      setDate(new Date().toISOString().split("T")[0]);
      navigate("/", { replace: true });
    } catch (err: any) {
      console.error("Logout failed:", err);
      toast({
        title: "Logout failed",
        description: err.response?.data?.message || "Unexpected error",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "bottom-right",
      });
    }
  };

  const handleLogoClick = () => {
    console.log("role:", role);
    if (role?.toLowerCase() === "student") {
      navigate("/student-dashboard");
    } else if (role?.toLowerCase() === "organiser") {
      navigate("/organiser-dashboard");
    } else if (role?.toLowerCase() === "admin") {
      navigate("/admin-dashboard");
    } else {
      navigate("/");
    }
  };




  return (
    // webstie layout padding 
    <Flex
      pt={4}
      pb={4}
      pl={8}
      pr={8}
      align="center"
      justifyContent="space-between"
      flexDirection="row"
    >
      <Flex alignItems="center" gap={20}>
        <Image
          src="/logoRed.png"
          alt="EventHub Logo"
          w="125"
          h="72.6"
          objectFit="contain"
          cursor="pointer"
          onClick={handleLogoClick}
        />

        {/* Show search + calendar only if logged in */}
        {isLoggedIn && (
          <Flex alignItems="center" gap={2}>
            <InputGroup maxW="480px" w="480px" h="45px" mr="16px">
              <InputLeftElement pointerEvents="none" pl="16px" h="45px" alignItems="center">
                <Image src="/search.svg" alt="Search" w="27px" h="27px" />
              </InputLeftElement>
              <Input
                placeholder="search events"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearch}
                bg="#D9D9D9"
                borderRadius="16px"
                h="45px"
                border="none"
                pl="50px"
                pr="16px"
                _placeholder={{ color: "#000000", opacity: 0.5 }}
              />

            </InputGroup>
            {/* calendar input */}
            <InputGroup maxW="400px" w="400px" h="45px" mr="16px">
              <InputLeftElement pointerEvents="auto" pl="16px" h="45px" alignItems="center">
                {/* calendar popover */}
                <Popover isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} placement="bottom-start" closeOnBlur>
                  <PopoverTrigger>
                    <IconButton
                      aria-label="Open calendar"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsCalendarOpen((o) => !o)}
                      icon={<Image src="/calendar_month.svg" alt="Calendar" w="20px" h="20px" />}
                    />
                  </PopoverTrigger>
                  {/* portal for calendar so that its always in front of other elements*/}
                  <Portal>
                    <PopoverContent w="auto" borderRadius="16px" border="1px solid #000" zIndex={2000}>
                      <PopoverBody p={2}>
                        <Calendar
                          value={new Date(date)}
                          selectRange={false}
                          onChange={(value: any) => {
                            const picked = value as Date;
                            const local = new Date(picked.getTime() - picked.getTimezoneOffset() * 60000);
                            const newDate = local.toISOString().split("T")[0];
                            setDate(newDate);
                            setIsCalendarOpen(false);
                            const params = new URLSearchParams();
                            params.set("date", newDate);
                            navigate(`/search?${params.toString()}`);
                          }}
                        />
                      </PopoverBody>
                    </PopoverContent>
                  </Portal>
                </Popover>
                {/* date input */}
              </InputLeftElement>
              <Input
                placeholder="calendar"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                bg="#D9D9D9"
                borderRadius="16px"
                h="45px"
                border="none"
                pl="50px"
                pr="16px"
                readOnly
                onClick={() => setIsCalendarOpen(true)}
              />
            </InputGroup>
          </Flex>
        )}
      </Flex>


      <Spacer />

      {/* show profile menu - when logged in */}
      {isLoggedIn ? (
        <Box display="flex" alignItems="center" gap={6}>
          {role?.toLowerCase() === "student" && <Notifications />}
          <Menu>
            <MenuButton
              as={IconButton}
              aria-label="Profile menu"
              icon={<Image src="/profileIcon.svg" alt="Profile" w="32px" h="32px" />}
              variant="ghost"
              borderRadius="full"
            />
            <MenuList bg="background.light" shadow="lg" borderRadius="16px" border="1px solid #000">
              {(role?.toLowerCase() === "admin") && <MenuItem onClick={() => navigate("/admin-logs")} borderRadius="16px" bg="background.light" color="black" fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">View Logs</MenuItem>}
              {role?.toLowerCase() === "student" && (
                <>
                  <MenuItem
                    onClick={() => navigate("/my-badges")}
                    borderRadius="16px"
                    bg="background.light"
                    color="black"
                    fontFamily="mono"
                    fontSize="20px"
                    fontWeight="400"
                    lineHeight="normal"
                  >
                    My Badges
                  </MenuItem>

                  <MenuItem
                    onClick={() => navigate("/user-interests")}
                    borderRadius="16px"
                    bg="background.light"
                    color="black"
                    fontFamily="mono"
                    fontSize="20px"
                    fontWeight="400"
                    lineHeight="normal"
                  >
                    My Interests
                  </MenuItem>
                  <NotificationPreferences />
                </>
              )}
              <MenuItem onClick={handleLogout} borderRadius="16px" bg="background.light" color="black" fontFamily="mono" fontSize="20px" fontWeight="400" lineHeight="normal">Logout</MenuItem>
            </MenuList>
          </Menu>
        </Box>
      ) : (
        <Flex alignItems="center" gap={5}>
          <Button
            variant="outline"
            border="2px solid"
            borderRadius="50px"
            h="45px"
            color="black"
            mr={2}
            _hover={{ bg: "#E0DCD4" }}
            fontFamily="mono"
            fontSize="20px"
            fontWeight="400"
            lineHeight="normal"
            onClick={() => setLoginOpen(true)}
          >
            Login
          </Button>
          <Button
            variant="ghost"
            color="background.light"
            borderRadius="50px"
            h="45px"
            bg="brand.600"
            _hover={{ bg: "#4F0000" }}
            fontFamily="mono"
            fontSize="20px"
            fontWeight="400"
            lineHeight="normal"
            onClick={() => setSignupOpen(true)}
          >
            Sign Up
          </Button>
        </Flex>
      )}

      {/* Modals for sign up and log in */}
      <SignUp
        isOpen={isSignupOpen}
        onClose={() => setSignupOpen(false)}
        onSwitchToLogin={() => {
          setSignupOpen(false);
          setLoginOpen(true);
        }}
        onLoginSuccess={() => setIsLoggedIn(true)}
      />


      <Login
        isOpen={isLoginOpen}
        onClose={() => {
          setLoginOpen(false);
        }}
        onSwitchToSignUp={() => {
          setSignupOpen(true);
          setLoginOpen(false);
        }}
        onLoginSuccess={() => setIsLoggedIn(true)}
      />

    </Flex>
  );
};

export default Header;
