import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import UserInterests from "../components/UserInterests";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";


jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// mock Chakra UI toast + components to avoid render errors
jest.mock("@chakra-ui/react", () => {
  return {
    VStack: ({ children }: any) => <div>{children}</div>,
    Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
    Heading: ({ children }: any) => <h1>{children}</h1>,
    Wrap: ({ children }: any) => <div>{children}</div>,
    WrapItem: ({ children }: any) => <div>{children}</div>,
    Box: ({ children, onClick }: any) => <div onClick={onClick}>{children}</div>,
    useToast: () => jest.fn(),
  };
});

//  mock react-router navigate
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("UserInterests Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Renders heading and fetched interests
  it("renders heading and interests from API", async () => {
    // mock interests API
    mockedAxios.get.mockImplementation((url) => {
      if (url === "/interests") {
        return Promise.resolve({ data: [{ id: 1, name: "Music" }, { id: 2, name: "Sports" }] });
      }
      if (url === "/users/me/interests") {
        return Promise.resolve({ data: [{ interestID: 1 }] });
      }
      return Promise.resolve({ data: [] });
    });

    render(
      <MemoryRouter>
        <UserInterests />
      </MemoryRouter>
    );

    // heading
    expect(await screen.findByText(/Select Your Interests/i)).toBeInTheDocument();
    // interests
    expect(await screen.findByText(/MUSIC/i)).toBeInTheDocument();
    expect(await screen.findByText(/SPORTS/i)).toBeInTheDocument();
  });

  // Test 2: Saves selected interests and navigates
  it("calls API on save and navigates to student dashboard", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: [{ id: 1, name: "Music" }] }); // interests
    mockedAxios.get.mockResolvedValueOnce({ data: [] }); // saved interests
    mockedAxios.post.mockResolvedValue({}); // save interests

    render(
      <MemoryRouter>
        <UserInterests />
      </MemoryRouter>
    );

    // click on music
    const musicBtn = await screen.findByText(/MUSIC/i);
    fireEvent.click(musicBtn);

    // click on save button
    const saveBtn = await screen.findByText(/Save & Continue/i);
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "/users/me/interests",
        [1]
      );
      expect(mockNavigate).toHaveBeenCalledWith("/student-dashboard");
    });
  });
});
