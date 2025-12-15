// src/__tests__/FeedbackList.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import FeedbackList from "../components/FeedbackList";

// --- Minimal Chakra stubs (lightweight + stable) ---
jest.mock("@chakra-ui/react", () => {
  const React = require("react");
  const mk = (tag: any) =>
    React.forwardRef((props: any, ref: any) =>
      React.createElement(tag, { ref, ...props }, props.children)
    );
  return {
    Box: mk("div"),
    HStack: mk("div"),
    VStack: mk("div"),
    Text: mk("span"),
    Divider: mk("hr"),
  };
});

// --- StarIcon stub (so we can count stars reliably) ---
jest.mock("@chakra-ui/icons", () => {
  const React = require("react");
  return {
    StarIcon: (props: any) =>
      React.createElement("span", {
        "data-testid": "star",
        "data-color": props?.color,
      }),
  };
});

// --- API mock ---
jest.mock("../feedbackApi", () => ({
  getEventFeedback: jest.fn(),
}));
import { getEventFeedback } from "../feedbackApi";
const mockGetEventFeedback = getEventFeedback as jest.MockedFunction<typeof getEventFeedback>;

describe("FeedbackList (simple tests)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 1) No items -> renders nothing (null)
  it("renders nothing when there is no feedback", async () => {
    mockGetEventFeedback.mockResolvedValueOnce([]);

    const { container } = render(<FeedbackList eventId={42} />);
    // Effect runs, but component should end up returning null for empty list
    await waitFor(() => expect(mockGetEventFeedback).toHaveBeenCalledWith(42));
    expect(container).toBeEmptyDOMElement();
  });

  // 2) One feedback item -> shows stars, author (or Anonymous), and comment
  it("renders a feedback item with stars, author name, and comment", async () => {
    mockGetEventFeedback.mockResolvedValueOnce([
      {
        id: 1,
        rating: 4,
        comment: "Great event!",
        authorName: "Alice",
        createdAt: undefined, // avoid locale/date flakiness
      },
    ] as any);

    render(<FeedbackList eventId={7} />);
    await waitFor(() => expect(mockGetEventFeedback).toHaveBeenCalledWith(7));

    // Stars (always 5 per row — color handled by component, but we just count)
    expect(screen.getAllByTestId("star")).toHaveLength(5);

    // Author + comment
    expect(screen.getByText(/alice/i)).toBeInTheDocument();
    expect(screen.getByText("Great event!")).toBeInTheDocument();
  });

  // 3) Re-fetch on refreshKey change and replace old items
  it("re-fetches when refreshKey changes and shows new feedback", async () => {
    mockGetEventFeedback
      .mockResolvedValueOnce([
        { id: 1, rating: 5, comment: "Old", authorName: "Bob" },
      ] as any) // first load
      .mockResolvedValueOnce([
        { id: 2, rating: 3, comment: "New", authorName: "Carol" },
      ] as any); // after refreshKey bump

    const { rerender } = render(<FeedbackList eventId={9} refreshKey={0} />);
    await waitFor(() => expect(screen.getByText("Old")).toBeInTheDocument());

    rerender(<FeedbackList eventId={9} refreshKey={1} />);
    await waitFor(() => expect(screen.getByText("New")).toBeInTheDocument());
    expect(screen.queryByText("Old")).toBeNull();
  });
});
