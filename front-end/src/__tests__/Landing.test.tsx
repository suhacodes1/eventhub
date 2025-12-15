import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SessionContext } from "../context/SessionContext";
import Landing from "../pages/Landing";
import axios from "axios";

// mock axios, useNavigate, eventcard
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../components/EventCard", () => (props: any) => (
  <div>MockEventCard - {props.title}</div>
));

// --- sign and login 
jest.mock("../components/SignUp", () => (props: any) =>
  props.isOpen ? <div>MockSignUpModal</div> : null
);
jest.mock("../components/Login", () => (props: any) =>
  props.isOpen ? <div>MockLoginModal</div> : null
);


const renderWithSession = (sessionOverrides = {}) => {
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
        <Landing />
      </SessionContext.Provider>
    </MemoryRouter>
  );
};


// prevent console clogs 
beforeEach(() => {
  jest.clearAllMocks();
});

let consoleErrorSpy: jest.SpyInstance;

beforeAll(() => {
  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => { });
});

afterAll(() => {
  consoleErrorSpy.mockRestore();
});


// show landing and join
describe("Landing Page", () => {
  it("renders description text and join button", () => {
    renderWithSession();
    expect(
      screen.getByText(/Looking for your next uni event/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Join EventHub")).toBeInTheDocument();
  });

  // test case 1: shows events that has past and completed
  it("fetches and displays only upcoming events", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/auth/session")) {
        return Promise.resolve({ data: { active: false } });
      }
      if (url.includes("/events")) {
        return Promise.resolve({
          data: [
            { id: 1, title: "Future Event", status: "UPCOMING" },
            { id: 2, title: "Past Event", status: "COMPLETED" },
          ],
        });
      }
      return Promise.reject(new Error("unexpected URL"));
    });

    renderWithSession();

    await waitFor(() => {
      expect(
        screen.getByText("MockEventCard - Future Event")
      ).toBeInTheDocument();
    });
    expect(
      screen.queryByText("MockEventCard - Past Event")
    ).not.toBeInTheDocument();
  });
  // test case 2: go to sign up if view all clicked without logging in
  it("opens signup modal if not logged in and clicking view all", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/api/auth/session")) {
        return Promise.resolve({ data: { active: false } });
      }
      if (url.includes("/api/events")) {
        return Promise.resolve({ data: [] });
      }
      return Promise.reject(new Error("unexpected URL"));
    });

    renderWithSession({ isLoggedIn: false, role: null });

    const viewAllBtn = await screen.findByText(/view all/i);
    fireEvent.click(viewAllBtn);

    expect(await screen.findByText("MockSignUpModal")).toBeInTheDocument();
  });
});
