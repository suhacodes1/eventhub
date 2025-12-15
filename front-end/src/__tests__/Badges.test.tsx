import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Badges from "../pages/Badges";
import { SessionContext } from "../context/SessionContext";
import axios from "axios";

// mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// mock navigate
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

// help with session
const renderBadges = (overrides: any = {}) =>
  render(
    <MemoryRouter>
      <SessionContext.Provider
        value={{ accountId: 1, role: "student", ...overrides }}
      >
        <Badges />
      </SessionContext.Provider>
    </MemoryRouter>
  );

describe("Badges Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  // 1 - shows earned and locked 
  it("renders earned and locked badges correctly", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: [
        { id: 1, name: "First-Timer", criteria: "Attend 1 event", earned: true },
        { id: 2, name: "Reviewer", criteria: "Leave a review", earned: false },
      ],
    });

    renderBadges();

    await waitFor(() => {
      expect(screen.getByText("First-Timer")).toBeInTheDocument();
      expect(screen.getByText("Reviewer")).toBeInTheDocument();
    });

    expect(screen.getByText("Unlocked")).toBeInTheDocument();
    expect(screen.getByText("Locked")).toBeInTheDocument();
  });
  // 2 - shows back button to student dashboard
  it("navigates back to student dashboard on back button click", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: [] });

    renderBadges();

    await waitFor(() => {
      expect(screen.getByText("My Badges")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/back to dashboard/i));

    expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
  });
});
