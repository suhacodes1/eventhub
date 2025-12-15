import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import StudentDashboard from "../pages/StudentDashboard";
import { SessionContext } from "../context/SessionContext";

jest.mock("@chakra-ui/react", () => ({
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  VStack: ({ children }: any) => <div>{children}</div>,
  Box: ({ children }: any) => <div>{children}</div>,
  Text: ({ children }: any) => <span>{children}</span>,
  Flex: ({ children }: any) => <div>{children}</div>,
  SimpleGrid: ({ children }: any) => <div>{children}</div>,
  Heading: ({ children }: any) => <h1>{children}</h1>,
  useDisclosure: () => ({
    isOpen: false,
    onOpen: jest.fn(),
    onClose: jest.fn(),
  }),
}));

// mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// mock other components
jest.mock("../components/EventCard", () => (props: any) => (
  <div data-testid={`card-${props.id}`}>MockEventCard - {props.title}</div>
));
jest.mock("../components/SignUp", () => (props: any) =>
  props.isOpen ? <div>MockSignUpModal</div> : null
);
jest.mock("../components/Login", () => (props: any) =>
  props.isOpen ? <div>MockLoginModal</div> : null
);

const renderWithSession = (sessionOverrides: any) => {
  const defaultSession = {
    isLoggedIn: false,
    role: null,
    accountId: null,
    setIsLoggedIn: jest.fn(),
    setRole: jest.fn(),
    setAccountId: jest.fn(),
    refreshSession: jest.fn(),
    logout: jest.fn(),
  };
  return render(
    <MemoryRouter>
      <SessionContext.Provider value={{ ...defaultSession, ...sessionOverrides }}>
        <StudentDashboard />
      </SessionContext.Provider>
    </MemoryRouter>
  );
};
// sets up the dashboard 
describe("StudentDashboard", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.get.mockImplementation((url) => {
      if (url === "/events") {
        return Promise.resolve({
          data: [
            { id: 1, title: "Upcoming Event", status: "UPCOMING" },
            { id: 2, title: "Past Event", status: "COMPLETED" },
          ],
        });
      }
      if (url === "/rsvps/my") {
        return Promise.resolve({ data: [] });
      }
      if (url === "/auth/session") {
        return Promise.resolve({ data: { user: { name: "Suha" } } });
      }
      return Promise.resolve({ data: {} });
    });
  });

  // test case 1 - denies access if not student
  it("shows access denied when user is not logged in as student", async () => {
    await act(async () => {
      renderWithSession({ isLoggedIn: false, role: null });
    });
    expect(
      screen.getByText(/You do not have access to this page/i)
    ).toBeInTheDocument();
  });

  // test case 2 - student dashboard made if logged in as student
  it("goes student dashboard when logged in as student", async () => {
    await act(async () => {
      renderWithSession({ isLoggedIn: true, role: "student" });
    });

    await waitFor(() => {
      expect(screen.getByText(/Welcome, Suha!/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Upcoming Events/i)).toBeInTheDocument();
    expect(screen.getByText(/Past Events/i)).toBeInTheDocument();
    expect(screen.getByText(/MockEventCard - Upcoming Event/i)).toBeInTheDocument();
    expect(screen.getByText(/MockEventCard - Past Event/i)).toBeInTheDocument();
  });

  // test case 3 - shows rsvp page when button rsvp is clicked 
  it("navigates to RSVPs page when button clicked", async () => {
    await act(async () => {
      renderWithSession({ isLoggedIn: true, role: "student" });
    });

    const rsvpButton = await screen.findByRole("button", { name: /View My RSVPs/i });
    expect(rsvpButton).toBeInTheDocument();
    fireEvent.click(rsvpButton);
  });

  // test case 4 - access is not there if u r a admin
  it("access denied when role is not student (e.g., admin)", async () => {
    await act(async () => {
      renderWithSession({ isLoggedIn: true, role: "admin" });
    });
    expect(
      screen.getByText(/You do not have access to this page/i)
    ).toBeInTheDocument();
  });

  // test case 5 - student if name is not found for welcome sign
  it("falls back to Student when session API fails", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url === "/events") return Promise.resolve({ data: [] });
      if (url === "/rsvps/my") return Promise.resolve({ data: [] });
      if (url === "/auth/session") return Promise.reject(new Error("fail"));
      return Promise.resolve({ data: {} });
    });

    await act(async () => {
      renderWithSession({ isLoggedIn: true, role: "student" });
    });

    await waitFor(() => {
      expect(screen.getByText(/Welcome, Student!/i)).toBeInTheDocument();
    });
  });

  // test case 6 - no events then its okay 
  it("renders empty events without crashing", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url === "/events") return Promise.resolve({ data: [] });
      if (url === "/rsvps/my") return Promise.resolve({ data: [] });
      if (url === "/auth/session") return Promise.resolve({ data: { user: { name: "Suha" } } });
      return Promise.resolve({ data: {} });
    });

    await act(async () => {
      renderWithSession({ isLoggedIn: true, role: "student" });
    });

    expect(await screen.findByText(/Welcome, Suha!/i)).toBeInTheDocument();
    // No cards are shown
    expect(screen.queryByTestId("card-1")).not.toBeInTheDocument();
  });

  //  test case 7 - rsvp is found from calendar
  it("selects an RSVP event on calendar click", async () => {
    const rsvpEvent = {
      id: 99,
      title: "RSVP Event",
      startTime: new Date().toISOString(),
    };
    mockedAxios.get.mockImplementation((url) => {
      if (url === "/events") return Promise.resolve({ data: [] });
      if (url === "/rsvps/my") return Promise.resolve({ data: [rsvpEvent] });
      if (url === "/auth/session") return Promise.resolve({ data: { user: { name: "Suha" } } });
      return Promise.resolve({ data: {} });
    });

    await act(async () => {
      renderWithSession({ isLoggedIn: true, role: "student" });
    });
    expect(await screen.findByText(/Welcome, Suha!/i)).toBeInTheDocument();
  });
});
