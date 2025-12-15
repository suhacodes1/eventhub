import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../components/Login";
import { SessionContext } from "../context/SessionContext";
import axios from "axios";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockToast = jest.fn();

// mock Chakra
jest.mock("@chakra-ui/react", () => ({
  useToast: () => mockToast,
  Modal: ({ children }: any) => <div>{children}</div>,
  ModalOverlay: ({ children }: any) => <div>{children}</div>,
  ModalContent: ({ children }: any) => <div>{children}</div>,
  ModalHeader: ({ children }: any) => <h2>{children}</h2>,
  ModalBody: ({ children }: any) => <div>{children}</div>,
  ModalCloseButton: () => <button>x</button>,
  VStack: ({ children }: any) => <div>{children}</div>,
  Input: ({ isRequired, ...rest }: any) => <input {...rest} />,
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  Text: ({ children }: any) => <span>{children}</span>,
  Link: ({ children, onClick }: any) => <a onClick={onClick}>{children}</a>,
}));

// mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

// helper render
const renderLogin = (overrides: any = {}, props: any = {}) =>
  render(
    <MemoryRouter>
      <SessionContext.Provider
        value={{
          isLoggedIn: false,
          role: null,
          accountId: null,
          setIsLoggedIn: jest.fn(),
          setRole: jest.fn(),
          setAccountId: jest.fn(),
          refreshSession: jest.fn(),
          logout: jest.fn(),
          ...overrides,
        }}
      >
        <Login
          isOpen={true}
          onClose={jest.fn()}
          onSwitchToSignUp={jest.fn()}
          onLoginSuccess={jest.fn()}
          {...props}
        />
      </SessionContext.Provider>
    </MemoryRouter>
  );

describe("Login Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders Login modal header", () => {
    renderLogin();
    expect(screen.getByRole("heading", { name: /login/i })).toBeInTheDocument();
  });
  // edge case - email missing - solved
  it("shows warning if email is missing", () => {
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "pw" },
    });
    fireEvent.click(screen.getByText("Log In"));

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Please fill in your email",
        status: "warning",
      })
    );
  });
  // test case : warning edge case - password is not there 
  it("shows warning if password is missing", () => {
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.click(screen.getByText("Log In"));

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Please fill in your password",
        status: "warning",
      })
    );
  });
  // if the user is a student , they should go to student dashboard
  it("goes to student dashboard on success", async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { role: "STUDENT" },
    });
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "student@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "pw" },
    });
    fireEvent.click(screen.getByText("Log In"));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
    });
  });
  // if user is organiser go to organiser dashboard
  it("navigates to organiser dashboard on success", async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { role: "organiser" },
    });
    renderLogin();
    // email 
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "o@test.com" },
    });
    // password
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "pw" },
    });
    // log in button clicked
    fireEvent.click(screen.getByText("Log In"));

    // wait for organiser dashboard
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/organiser-dashboard");
    });
  });
  // no valid email and password
  it("shows toast on 401 error (invalid credentials)", async () => {
    mockedAxios.post.mockRejectedValueOnce({ response: { status: 401 } });
    renderLogin();

    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "x@test.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "wrong" },
    });
    fireEvent.click(screen.getByText("Log In"));

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Incorrect email or password. Please try again.",
          status: "error",
        })
      );
    });
  });
  // goes to sign up link when clicked modal
  it("calls onSwitchToSignUp when Sign Up link is clicked", () => {
    const mockSwitch = jest.fn();
    const mockClose = jest.fn();
    // modal navigated
    renderLogin({}, { onSwitchToSignUp: mockSwitch, onClose: mockClose });

    fireEvent.click(screen.getByText(/sign up/i));
    // close and the switch is made!!
    expect(mockClose).toHaveBeenCalled();
    expect(mockSwitch).toHaveBeenCalled();
  });
});
