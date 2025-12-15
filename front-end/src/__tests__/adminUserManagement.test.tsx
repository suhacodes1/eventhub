import { fireEvent, screen, within } from "@testing-library/react";
import axios from "axios";
import AdminDashboard from "../pages/AdminDashboard";
import AllUsers from "../pages/AllUsers";
import { renderWithSession } from "../test-utils";


// axios mock
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

//toast mock
const mockToast = jest.fn();

// mock all chakra outlets 
jest.mock("@chakra-ui/react", () => ({
  Heading: ({ children }: any) => <h1>{children}</h1>,
  VStack: ({ children }: any) => <div>{children}</div>,
  Box: ({ children }: any) => <div>{children}</div>,
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  Flex: ({ children }: any) => <div>{children}</div>,
  SimpleGrid: ({ children }: any) => <div>{children}</div>,
  Text: ({ children }: any) => <span>{children}</span>,
  InputGroup: ({ children }: any) => <div>{children}</div>,
  InputLeftElement: ({ children }: any) => <div>{children}</div>,
  Input: ({ value, onChange, placeholder }: any) => (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      data-testid="mock-input"
    />
  ),
  Image: ({ alt }: any) => <img alt={alt} />,
  useToast: () => mockToast,
}));


// filtertab
jest.mock("../components/FilterTab", () => ({
  __esModule: true,
  default: ({ placeholder }: any) => (
    <div data-testid="filtertab">{placeholder}</div>
  ),
}));

//event card and user mock
jest.mock("../components/UserCard", () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`card-${props.id}`}>
      <span>{props.name}</span>
      <button onClick={() => props.onStatusChange?.(props.id, !props.active)}>
        {props.active ? "Deactivate" : "Activate"}
      </button>
    </div>
  ),
}));

jest.mock("../components/EventCard", () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid={`event-${props.id}`}>{props.title}</div>
  ),
}));

// admin user
const User = { name: "AdminTest", email: "admin@test.com", role: "admin", id: 1 };

describe("AdminUserManagement", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // test case 1
  it("should render with users with the right activation status", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: [
        { id: 1, title: "Event 1", status: "UPCOMING" },
        { id: 2, title: "Event 2", status: "COMPLETED" },
      ],
    });
    mockedAxios.get.mockResolvedValueOnce({
      data: [
        { id: 10, name: "User 1", active: true },
        { id: 11, name: "User 2", active: false },
        { id: 12, name: "User 3", active: true },
      ],
    });
    mockedAxios.get.mockResolvedValueOnce({ data: { user: User } });

    renderWithSession(<AdminDashboard />, {
      isLoggedIn: true,
      role: "admin",
      accountId: 1,
    });
    // checking whether the users and activation buttons are rendered correctly
    expect(await screen.findByText("User 1")).toBeInTheDocument();
    expect(await screen.findByText("User 2")).toBeInTheDocument();
    expect(await screen.findByText("User 3")).toBeInTheDocument();

    const deactivateButtons = await screen.findAllByText("Deactivate");
    const activateButtons = await screen.findAllByText("Activate");

    expect(deactivateButtons).toHaveLength(2);
    expect(activateButtons).toHaveLength(1);
  });

  // test case 2
  it("should update the activation status when the button is clicked", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: [
        { id: 10, name: "User 1", active: true },
        { id: 11, name: "User 2", active: false },
      ],
    });

    renderWithSession(<AllUsers />, {
      isLoggedIn: true,
      role: "admin",
      accountId: 1,
    });

    const user1Card = await screen.findByTestId("card-10");
    // clicking the deactivate button
    fireEvent.click(within(user1Card).getByText("Deactivate"));
    expect(await within(user1Card).findByText("Activate")).toBeInTheDocument();
    // testing activate button
    const user2Card = await screen.findByTestId("card-11");
    // clicking the activate button
    fireEvent.click(within(user2Card).getByText("Activate"));
    expect(await within(user2Card).findByText("Deactivate")).toBeInTheDocument();
  });

  // test case 3
  it("should not be able to activate or deactivate their own account", async () => {
    jest.unmock("../components/UserCard");

    mockedAxios.get.mockResolvedValueOnce({
      data: [{ id: 1, name: "AdminTest", active: true }],
    });

    renderWithSession(<AllUsers />, {
      isLoggedIn: true,
      role: "admin",
      accountId: 1,
    });

    const adminCard = await screen.findByTestId("card-1");
    // clicking the deactivate button
    fireEvent.click(within(adminCard).getByText("Deactivate"));
    // checking whether the toast message is called correctly
    expect(mockToast).toHaveBeenCalledWith({
      title: "You cannot activate or deactivate your own account",
      status: "error",
      duration: 3000,
      isClosable: true,
      position: "bottom-right",
    });
  });

});
