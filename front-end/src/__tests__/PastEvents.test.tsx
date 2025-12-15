// src/__tests__/PastEvents.test.tsx
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import PastEvents from "../pages/PastEvents";

jest.mock("@chakra-ui/react", () => {
  const React = require("react");
  const mk = (tag: any) =>
    React.forwardRef((props: any, ref: any) => {
      const p: any = { ref, ...props };
      if ("isDisabled" in props) p.disabled = props.isDisabled;
      return React.createElement(tag, p, props.children);
    });

  return {
    VStack: mk("div"),
    Heading: mk("h2"),
    SimpleGrid: mk("div"),
    Spinner: mk("div"),
    Text: mk("span"),
    Button: mk("button"),
  };
});

// ---- Router mock ----
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

// ---- axios mock (two GETs in component) ----
import axios from "axios";
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// ---- EventCard stub ----
jest.mock("../components/EventCard", () => (props: any) => (
  <div data-testid="event-card">{props.title}</div>
));

describe("PastEvents page (simple tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 1) Student sees all COMPLETED events
  it("shows completed events for a student", async () => {
    // session: student
    mockedAxios.get
      .mockResolvedValueOnce({
        data: { user: { role: "STUDENT", id: 7 } },
      }) // /api/auth/session
      .mockResolvedValueOnce({
        data: [
          { id: 1, title: "Done A", status: "COMPLETED", createdBy: 5 },
          { id: 2, title: "Upcoming B", status: "UPCOMING", createdBy: 5 },
          { id: 3, title: "Done C", status: "COMPLETED", createdBy: 9 },
        ],
      }); // /api/events

    render(<PastEvents />);

    await waitFor(() => expect(screen.getByText(/past events/i)).toBeInTheDocument());
    const cards = screen.getAllByTestId("event-card");
    expect(cards).toHaveLength(2);
    expect(screen.getByText("Done A")).toBeInTheDocument();
    expect(screen.getByText("Done C")).toBeInTheDocument();
    expect(screen.queryByText("Upcoming B")).toBeNull();
  });

  // 2) Organiser sees only their own COMPLETED events
  it("shows only organiser's completed events when organiser is logged in", async () => {
    // session: organiser id=42
    mockedAxios.get
      .mockResolvedValueOnce({
        data: { user: { role: "ORGANISER", id: 42 } },
      })
      .mockResolvedValueOnce({
        data: [
          { id: 10, title: "Mine Done", status: "COMPLETED", createdBy: 42 },
          { id: 11, title: "Others Done", status: "COMPLETED", createdBy: 99 },
          { id: 12, title: "Mine Upcoming", status: "UPCOMING", createdBy: 42 },
        ],
      });

    render(<PastEvents />);

    await waitFor(() => expect(screen.getByText(/past events/i)).toBeInTheDocument());
    const cards = screen.getAllByTestId("event-card");
    expect(cards).toHaveLength(1);
    expect(screen.getByText("Mine Done")).toBeInTheDocument();
    expect(screen.queryByText("Others Done")).toBeNull();
    expect(screen.queryByText("Mine Upcoming")).toBeNull();
  });

  // 3) Back button navigates to dashboard based on role
  it("navigates back to the correct dashboard (student)", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: { user: { role: "STUDENT", id: 7 } } }) // /api/auth/session
      .mockResolvedValueOnce({ data: [] });                                   // /api/events

    render(<PastEvents />);

    // Wait until role/accountId are applied and the events fetch has rendered the empty state
    await screen.findByRole("heading", { name: /^past events$/i });
    await screen.findByText(/no past events found/i);

    // Now click Back and assert the navigation target only (no axios call-order checks)
    fireEvent.click(screen.getByRole("button", { name: /back to dashboard/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
  });
});
