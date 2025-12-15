import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminDashboard from "../pages/AdminDashboard";
import { SessionContext } from "../context/SessionContext";
import axios from "axios";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// mock chakra
jest.mock("@chakra-ui/react", () => {
  const React = require("react");
  return {
    VStack: ({ children }: any) => <div>{children}</div>,
    Box: ({ children }: any) => <div>{children}</div>,
    Flex: ({ children }: any) => <div>{children}</div>,
    SimpleGrid: ({ children }: any) => <div>{children}</div>,
    Text: ({ children }: any) => <span>{children}</span>,
    Heading: ({ children }: any) => <h2>{children}</h2>,
    Button: ({ children, ...rest }: any) => <button {...rest}>{children}</button>,
    useToast: () => jest.fn(),
  };
});

//user and event card
jest.mock("../components/UserCard", () => ({
  __esModule: true,
  default: (props: any) => <div>UserCard: {props.name}</div>,
}));

jest.mock("../components/EventCard", () => ({
  __esModule: true,
  default: (props: any) => <div>EventCard: {props.title}</div>,
}));

export interface renderWithSessionProps {
  children: React.ReactNode;
  isLoggedIn: boolean;
  role: string | null;
  accountId: number | null;
}

export function renderWithSession({ children, isLoggedIn, role, accountId }: renderWithSessionProps) {
  const values = {
    isLoggedIn,
    role,
    accountId,
    setIsLoggedIn: jest.fn(),
    setRole: jest.fn(),
    setAccountId: jest.fn(),
    refreshSession: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn(),
  };
  return render(
    <SessionContext.Provider value={values}>
      <MemoryRouter>{children}</MemoryRouter>
    </SessionContext.Provider>
  );
}


beforeEach(() => {
  mockedAxios.get.mockImplementation((url) => {
    if (url === "/events") {
      return Promise.resolve({
        data: [
          { id: 1, title: "Event 1", status: "UPCOMING" },
          { id: 2, title: "Event 2", status: "COMPLETED" },
        ],
      });
    }
    if (url === "/admin/accounts") {
      return Promise.resolve({
        data: [
          { id: 10, name: "User 1", email: "u1@example.com", role: "student", active: true },
        ],
      });
    }
    if (url === "/auth/session") {
      return Promise.resolve({ data: { user: { name: "AdminTest" } } });
    }
    return Promise.reject(new Error("Unexpected URL: " + url));
  });
});

afterEach(() => {
  jest.clearAllMocks();
});

describe("AdminDashboard", () => {
  // test case 1
  it("should render with users and events", async () => {
    renderWithSession({ children: <AdminDashboard />, isLoggedIn: true, role: "admin", accountId: 1 });

    expect(await screen.findByText("Welcome, AdminTest!")).toBeInTheDocument();
    expect(await screen.findByText(/UserCard: User 1/i)).toBeInTheDocument();
    expect(await screen.findByText(/EventCard: Event 1/i)).toBeInTheDocument();
    expect(await screen.findByText(/EventCard: Event 2/i)).toBeInTheDocument();
  });

  // test case 2
  it("should display message if unauthorised access", async () => {
    renderWithSession({ children: <AdminDashboard />, isLoggedIn: true, role: "student", accountId: 2 });

    expect(await screen.findByText(/You do not have access to this page/i)).toBeInTheDocument();
  });
});
