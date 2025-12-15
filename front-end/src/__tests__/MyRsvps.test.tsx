import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import MyRsvps from "../pages/MyRsvps";

jest.mock("@chakra-ui/react", () => {
  const React = require("react");
  const mk = (tag: any) =>
    React.forwardRef((props: any, ref: any) => {
      const finalProps: any = { ref, ...props };
      if ("isDisabled" in props) finalProps.disabled = props.isDisabled;
      return React.createElement(tag, finalProps, props.children);
    });

  return {
    VStack: mk("div"),
    Heading: mk("h2"),
    Spinner: mk("div"),
    Text: mk("span"),
    Button: mk("button"),
    useToast: () => () => {}, // no-op
  };
});

// --- Router: just capture navigations ---
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

// --- API layer mocks ---
jest.mock("../rsvpsApi", () => ({
  fetchMyUpcomingRsvps: jest.fn(),
  cancelMyRsvp: jest.fn(),
}));

import { fetchMyUpcomingRsvps, cancelMyRsvp } from "../rsvpsApi";

// --- RsvpRow: render a tiny stub we can click "Cancel" on ---
jest.mock("../components/RsvpRow", () => (props: any) => (
  <div data-testid="rsvp-row">
    <span>{props.title}</span>
    {props.onCancel && (
      <button
        data-testid={`cancel-${props.id}`}
        onClick={() => props.onCancel(props.id)}
      >
        Cancel
      </button>
    )}
  </div>
));

const mockFetch = fetchMyUpcomingRsvps as jest.MockedFunction<typeof fetchMyUpcomingRsvps>;
const mockCancel = cancelMyRsvp as jest.MockedFunction<typeof cancelMyRsvp>;

describe("MyRsvps page (simple tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 1) Renders list when API returns data
  it("shows the user's upcoming RSVPs list", async () => {
    mockFetch.mockResolvedValueOnce([
      { id: 11, title: "Tech Talk", location: "Bldg 80", startTime: "2025-09-22T10:00:00Z" },
      { id: 12, title: "Hack Night", location: "Library", startTime: "2025-09-23T11:00:00Z" },
    ] as any);

    render(<MyRsvps />);

    // Heading appears and both items render via stubbed RsvpRow
    await waitFor(() => expect(screen.getByText(/my rsvps/i)).toBeInTheDocument());
    expect(screen.getAllByTestId("rsvp-row")).toHaveLength(2);
    expect(screen.getByText("Tech Talk")).toBeInTheDocument();
    expect(screen.getByText("Hack Night")).toBeInTheDocument();
  });

  // 2) Cancelling an RSVP calls API and removes it from the list
  it("cancels an RSVP and removes it from the list", async () => {
    mockFetch.mockResolvedValueOnce([
      { id: 21, title: "Career Fair", location: "Hall A", startTime: "2025-09-24T09:00:00Z" },
    ] as any);
    mockCancel.mockResolvedValueOnce();

    render(<MyRsvps />);

    await waitFor(() => expect(screen.getByText(/my rsvps/i)).toBeInTheDocument());
    expect(screen.getByText("Career Fair")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("cancel-21"));

    await waitFor(() => {
      expect(mockCancel).toHaveBeenCalledWith(21);
      // removed from DOM after optimistic update
      expect(screen.queryByText("Career Fair")).toBeNull();
    });
  });

  // 3) Shows error message when loading fails
  it("shows an error message if RSVPs fail to load", async () => {
    mockFetch.mockRejectedValueOnce(new Error("boom"));

    render(<MyRsvps />);

    await waitFor(() =>
      expect(screen.getByText(/couldn’t load your rsvps/i)).toBeInTheDocument()
    );
  });
});
