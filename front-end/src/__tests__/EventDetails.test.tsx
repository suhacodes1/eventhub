import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { SessionContext } from "../context/SessionContext";
import EventDetails from "../pages/EventDetails";
import axios from "axios";

// gets axios , google maps , and qr code 
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;
mockedAxios.create = jest.fn(() => mockedAxios);

jest.mock("@react-google-maps/api", () => ({
  GoogleMap: ({ children }: any) => <div>MockMap{children}</div>,
  Marker: () => <div>MockMarker</div>,
  useJsApiLoader: () => ({ isLoaded: true }),
}));

jest.mock("qrcode.react", () => ({
  QRCodeCanvas: ({ value }: any) => <div>QRCode: {value}</div>,
}));

// feedback form list delete event and report is all stored 
jest.mock("../components/FeedbackForm", () => () => <div>MockFeedbackForm</div>);
jest.mock("../components/FeedbackList", () => () => <div>MockFeedbackList</div>);
jest.mock("../components/DeleteConfirmation", () => () => <div>MockDelete</div>);
jest.mock("../components/EventFormModal", () => () => <div>MockEdit</div>);
jest.mock("../components/ReportModal", () => () => <div>MockReport</div>);
jest.mock("../components/PhotoGalleryModal", () => () => <div>MockPhotoGallery</div>);

// pre info - gotta be a student 
const renderWithSession = (sessionOverrides = {}, route = "/events/1") => {
  const defaultSession = {
    isLoggedIn: true,
    role: "STUDENT",
    accountId: 123,
    setIsLoggedIn: jest.fn(),
    setRole: jest.fn(),
    setAccountId: jest.fn(),
    refreshSession: jest.fn(),
    logout: jest.fn(),
  };

  return render(
    <MemoryRouter initialEntries={[route]}>
      <SessionContext.Provider value={{ ...defaultSession, ...sessionOverrides }}>
        <Routes>
          <Route path="/events/:id" element={<EventDetails />} />
        </Routes>
      </SessionContext.Provider>
    </MemoryRouter>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
});

// made so the 404 error doesnt clog up terminal
let consoleErrorSpy: jest.SpyInstance;
beforeAll(() => {
  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
});
afterAll(() => {
  consoleErrorSpy.mockRestore();
});


describe("EventDetails Page", () => {
  it("renders event details after loading", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/events/1")) {
        return Promise.resolve({
          data: {
            id: 1,
            title: "Suha Event",
            description: "Suha Day",
            location: "Melbourne",
            organiserName: "Suha",
            createdBy: 999,
            status: "UPCOMING",
            startTime: new Date().toISOString(),
            price: 0,
            tags: ["fun", "suha"],
          },
        });
      }
      if (url.includes("/rsvps/my")) {
        return Promise.resolve({ data: [] });
      }
      if (url.includes("maps.googleapis.com")) {
        return Promise.resolve({
          data: {
            status: "OK",
            results: [{ geometry: { location: { lat: -37.81, lng: 144.96 } } }],
          },
        });
      }
      return Promise.reject(new Error("Unexpected URL"));
    });

    await act(async () => {
      renderWithSession();
    });

    expect(await screen.findByText("Suha Event")).toBeInTheDocument();
    expect(screen.getByText("Suha Day")).toBeInTheDocument();
    expect(screen.getByText(/Hosted by/i)).toBeInTheDocument();
    expect(screen.getByText("Suha")).toBeInTheDocument();
    expect(screen.getByText("fun")).toBeInTheDocument();
    expect(screen.getByText("suha")).toBeInTheDocument();
  });

  it("lets a student RSVP and shows QR code", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/events/1")) {
        return Promise.resolve({
          data: {
            id: 1,
            title: "RSVP Event",
            description: "desc",
            organiserName: "Suha",
            createdBy: 999,
            status: "UPCOMING",
            startTime: new Date().toISOString(),
            price: 0,
          },
        });
      }
      if (url.includes("/rsvps/my")) {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: {} });
    });

    mockedAxios.post.mockResolvedValue({
      data: { qrCodeToken: "mockToken", newlyAwardedBadges: [] },
    });

    await act(async () => {
      renderWithSession();
    });

    expect(await screen.findByText("RSVP Event")).toBeInTheDocument();
    const rsvpButton = screen.getByText("RSVP");
    fireEvent.click(rsvpButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "/rsvps/1?status=GOING",
        {}
      );
      expect(screen.getByText("QRCode: mockToken")).toBeInTheDocument();
    });
  });

  it("shows 'Event not found' when API fails", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("404"));

    await act(async () => {
      renderWithSession();
    });

    expect(await screen.findByText("Event not found")).toBeInTheDocument();
  });
// Mock paid event
  it("redirects to Stripe checkout for paid events", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/events/1")) {
        return Promise.resolve({
          data: {
            id: 1,
            title: "Paid Event",
            description: "desc",
            organiserName: "Suha",
            createdBy: 999,
            status: "UPCOMING",
            startTime: new Date().toISOString(),
            price: 25,
          },
        });
      }
      if (url.includes("/rsvps/my")) {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: {} });
    });

    mockedAxios.post.mockResolvedValue({
      data: { url: "https://stripe.com/checkout-session" },
    });

    // mock window.location
    delete (window as any).location;
    (window as any).location = { href: "" };

    await act(async () => {
      renderWithSession();
    });

    const rsvpButton = await screen.findByText("Pay & RSVP ($25)");
    fireEvent.click(rsvpButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "/payments/session/1",
        {}
      );
      expect(window.location.href).toBe("https://stripe.com/checkout-session");
    });
  });

  it("changes RSVP button when event is at capacity", async () => {
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/events/1")) {
        return Promise.resolve({
          data: {
            id: 1,
            title: "RSVP Event",
            description: "desc",
            organiserName: "Kerry",
            createdBy: 999,
            status: "UPCOMING",
            startTime: new Date().toISOString(),
            price: 0,
            capacity: 100,
          },
        });
      }
      if (url.includes("/rsvps/event/count/1")) {
        return Promise.resolve({ data: 100 });
      }
      if (url.includes("/rsvps/my")) {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: {} });
    });

    await act(async () => {
      renderWithSession();
    });

    const rsvpButton = await screen.getByText("Event at capacity");
    expect(rsvpButton).toBeInTheDocument();

    fireEvent.click(rsvpButton);
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("opens photo gallery when gallery button is pressed", async () => {
    //test here
    mockedAxios.get.mockImplementation((url) => {
      if (url.includes("/events/1")) {
        return Promise.resolve({
          data: {
            id: 1,
            title: "Suha Event",
            description: "Suha Day",
            location: "Melbourne",
            organiserName: "Suha",
            createdBy: 999,
            status: "UPCOMING",
            startTime: new Date().toISOString(),
            price: 0,
            tags: ["fun", "suha"],
          },
        });
      }
      if (url.includes("/rsvps/my")) {
        return Promise.resolve({ data: [] });
      }
      if (url.includes("maps.googleapis.com")) {
        return Promise.resolve({
          data: {
            status: "OK",
            results: [{ geometry: { location: { lat: -37.81, lng: 144.96 } } }],
          },
        });
      }
      return Promise.reject(new Error("Unexpected URL"));
    });

    await act(async () => {
      renderWithSession();
    });

    const photoGalleryButton = await screen.getByText("View Gallery");
    expect(photoGalleryButton).toBeInTheDocument();

    fireEvent.click(photoGalleryButton);
    expect(screen.getByText("MockPhotoGallery")).toBeInTheDocument();
  });

});

