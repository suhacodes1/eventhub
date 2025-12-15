import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FeedbackForm from "../components/FeedbackForm";

jest.mock("@chakra-ui/react", () => {
  const React = require("react");

  // utility to wrap components
  const mk = (tag: any, extraProps: any = {}) =>
    React.forwardRef((props: any, ref: any) => {
      const finalProps = { ref, ...props, ...extraProps };
      // map Chakra-specific isDisabled -> disabled
      if ("isDisabled" in props) {
        finalProps.disabled = props.isDisabled;
      }
      return React.createElement(tag, finalProps, props.children);
    });

  return {
    Box: mk("div"),
    HStack: mk("div"),
    Text: mk("span"),
    Textarea: mk("textarea"),
    Button: mk("button"),
    useToast: () => () => {},
  };
});

jest.mock("@chakra-ui/icons", () => {
  const React = require("react");
  return {
    StarIcon: (props: any) =>
      React.createElement("span", { "data-testid": "star-icon", ...props }),
  };
});

// ---- App-specific mocks ----
jest.mock("../feedbackApi", () => ({ postFeedback: jest.fn() }));
jest.mock("../context/SessionContext", () => ({ useSession: jest.fn() }));

import { postFeedback } from "../feedbackApi";
import { useSession } from "../context/SessionContext";

const mockPostFeedback = postFeedback as jest.MockedFunction<typeof postFeedback>;
const mockUseSession = useSession as jest.MockedFunction<typeof useSession>;

describe("FeedbackForm (simple, passing tests)", () => {
  const onSaved = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderAsStudent = () => {
    mockUseSession.mockReturnValue({ isLoggedIn: true, role: "STUDENT" } as any);
    return render(<FeedbackForm eventId={123} onSaved={onSaved} />);
  };

  // 1) must be logged in as student
  it("shows login prompt when not logged in", () => {
    mockUseSession.mockReturnValue({ isLoggedIn: false, role: "STUDENT" } as any);
    render(<FeedbackForm eventId={1} />);
    expect(screen.getByText(/log in as a student/i)).toBeInTheDocument();
  });

  // 2) selecting a rating enables submit and updates text
  it("enables submit after choosing a rating", () => {
    renderAsStudent();
    const submit = screen.getByRole("button", { name: /submit review/i });
    expect(submit).toBeDisabled();

    // click the 4th star (aria-label set in component)
    fireEvent.click(screen.getByLabelText("rate-4"));
    expect(screen.getByText("4/5")).toBeInTheDocument();
    expect(submit).not.toBeDisabled();
  });

  // 3) comment > 400 is blocked (no API call)
  it("does not submit when comment exceeds 400 chars", () => {
    renderAsStudent();
    fireEvent.click(screen.getByLabelText("rate-5"));
    const ta = screen.getByPlaceholderText(/optional comment/i);
    fireEvent.change(ta, { target: { value: "a".repeat(401) } });
    fireEvent.click(screen.getByRole("button", { name: /submit review/i }));
    expect(mockPostFeedback).not.toHaveBeenCalled();
  });

  // 4) happy path: calls API with trimmed comment, calls onSaved, and resets
  it("submits successfully and resets form", async () => {
    renderAsStudent();
    fireEvent.click(screen.getByLabelText("rate-3"));
    const ta = screen.getByPlaceholderText(/optional comment/i);
    fireEvent.change(ta, { target: { value: "  Nice event!  " } });

    mockPostFeedback.mockResolvedValueOnce({ newlyAwardedBadges: [] } as any);

    fireEvent.click(screen.getByRole("button", { name: /submit review/i }));

    await waitFor(() => expect(mockPostFeedback).toHaveBeenCalledTimes(1));
    expect(mockPostFeedback).toHaveBeenCalledWith(123, 3, "Nice event!");
    expect(onSaved).toHaveBeenCalled();

    await waitFor(() => {
      expect(screen.getByText(/choose a rating/i)).toBeInTheDocument();
      expect((screen.getByPlaceholderText(/optional comment/i) as HTMLTextAreaElement).value).toBe("");
    });
  });
});
