import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SignUp from "../components/SignUp";
import { SessionContext } from "../context/SessionContext";
import axios from "axios";

// mock axios 
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// mock toast 
const mockToast = jest.fn();

// replace chakra 
jest.mock("@chakra-ui/react", () => ({
  useToast: () => mockToast,
  Modal: ({ children }: any) => <div>{children}</div>,
  ModalOverlay: ({ children }: any) => <div>{children}</div>,
  ModalContent: ({ children }: any) => <div>{children}</div>,
  ModalHeader: ({ children }: any) => <h2>{children}</h2>,
  ModalBody: ({ children }: any) => <div>{children}</div>,
  ModalCloseButton: () => <button>x</button>,
  VStack: ({ children }: any) => <div>{children}</div>,
  Input: (props: any) => <input {...props} />,
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  Text: ({ children }: any) => <span>{children}</span>,
  Link: ({ children, onClick }: any) => <a onClick={onClick}>{children}</a>,
  Select: ({ children, value, onChange, placeholder }: any) => (
    <select value={value} onChange={onChange}>
      <option value="">{placeholder}</option>
      {children}
    </select>
  ),
}));

// mock react router dom
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

// helper function for context
const renderSignUp = (overrides: any = {}, props: any = {}) =>
  render(
    <MemoryRouter>
      <SessionContext.Provider value={{ refreshSession: jest.fn(), ...overrides }}>
        <SignUp
          isOpen={true}
          onClose={jest.fn()}
          onSwitchToLogin={jest.fn()}
          onLoginSuccess={jest.fn()}
          {...props}
        />
      </SessionContext.Provider>
    </MemoryRouter>
  );

describe("SignUp Component", () => {
  beforeEach(() => jest.clearAllMocks());
  //1
  it("renders header", () => {
    // check that the header shows up
    renderSignUp();
    expect(screen.getByRole("heading", { name: /sign up/i })).toBeInTheDocument();
  });
  //2
  it("shows warning if fields are missing", () => {
    // if we click sign up without filling inputs
    renderSignUp();
    fireEvent.click(screen.getByText("Sign Up"));
    // should show warning
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Please fill in all fields" })
    );
  });
  //3
  it("shows error if passwords do not match", () => {
    // fill name and email
    renderSignUp();
    fireEvent.change(screen.getByPlaceholderText(/full name/i), {
      target: { value: "Suha" },
    });
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "suha@test.com" },
    });
    // fill password and confirm with different inputs
    const [passwordInput, confirmInput] = screen.getAllByPlaceholderText(/password/i);
    fireEvent.change(passwordInput, { target: { value: "Password1" } });
    fireEvent.change(confirmInput, { target: { value: "Password2" } });
    // choose role
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "student" },
    });
    fireEvent.click(screen.getByText("Sign Up"));
    // should show mismatch error
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Passwords do not match" })
    );
  });
  //4
  it("shows warning if password is weak", () => {
    // fill fields with weak password
    renderSignUp();
    fireEvent.change(screen.getByPlaceholderText(/full name/i), {
      target: { value: "Suha" },
    });
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "suha@test.com" },
    });
    const [passwordInput, confirmInput] = screen.getAllByPlaceholderText(/password/i);
    fireEvent.change(passwordInput, { target: { value: "weak" } });
    fireEvent.change(confirmInput, { target: { value: "weak" } });
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "student" },
    });
    fireEvent.click(screen.getByText("Sign Up"));
    // should show password strength warning
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: expect.stringContaining("Password must be"),
      })
    );
  });
  //5
  it("navigates student dashboard on success", async () => {
    // student dashboard is shown
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { role: "STUDENT" },
    });
    renderSignUp();
    // fill form properly
    fireEvent.change(screen.getByPlaceholderText(/full name/i), {
      target: { value: "Suha" },
    });
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "suha@test.com" },
    });
    const [passwordInput, confirmInput] = screen.getAllByPlaceholderText(/password/i);
    fireEvent.change(passwordInput, { target: { value: "Password1" } });
    fireEvent.change(confirmInput, { target: { value: "Password1" } });
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "student" },
    });
    fireEvent.click(screen.getByText("Sign Up"));
    // show student dashboard
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/user-interests");
    });
  });
  //6
  it("shows error if email already exists", async () => {
    // backend returning email exists error
    mockedAxios.post.mockRejectedValueOnce({
      response: { status: 400, data: "exists" },
    });
    renderSignUp();
    // fill form correctly
    fireEvent.change(screen.getByPlaceholderText(/full name/i), {
      target: { value: "Suha" },
    });
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: "suha@test.com" },
    });
    const [passwordInput, confirmInput] = screen.getAllByPlaceholderText(/password/i);
    fireEvent.change(passwordInput, { target: { value: "Password1" } });
    fireEvent.change(confirmInput, { target: { value: "Password1" } });
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "student" },
    });
    fireEvent.click(screen.getByText("Sign Up"));
    // should show email exists error
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Email already exists. Please sign in instead.",
          status: "error",
        })
      );
    });
  });
  //7
  it("calls onSwitchToLogin when Log In link clicked", () => {
    // check that clicking the log in link goes to modal
    const mockSwitch = jest.fn();
    const mockClose = jest.fn();
    renderSignUp({}, { onSwitchToLogin: mockSwitch, onClose: mockClose });
    fireEvent.click(screen.getByText(/log in/i));
    expect(mockClose).toHaveBeenCalled();
    expect(mockSwitch).toHaveBeenCalled();
  });
});
