import { render, screen, fireEvent } from "@testing-library/react";
import EventCard from "../components/EventCard";
import { MemoryRouter } from "react-router-dom";
import { SessionContext, SessionContextProps } from "../context/SessionContext";

jest.mock("../components/DeleteConfirmation", () => () => <div>MockDelete</div>);
jest.mock("../components/ViewReportModal", () => () => <div>MockReport</div>);
jest.mock("../components/EventFormModal", () => () => <div>MockForm</div>);


Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn().mockResolvedValue(undefined),
  },
});

// render issue with chakra so had to mock the chakrs ui 
jest.mock("@chakra-ui/react", () => {
  return {
    Card: ({ children }: any) => <div>{children}</div>,
    CardBody: ({ children }: any) => <div>{children}</div>,
    CardFooter: ({ children }: any) => <div>{children}</div>,
    Heading: ({ children }: any) => <h1>{children}</h1>,
    Text: ({ children }: any) => <p>{children}</p>,
    Button: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
    Flex: ({ children }: any) => <div>{children}</div>,
    Tag: ({ children }: any) => <span>{children}</span>,
    TagLabel: ({ children }: any) => <span>{children}</span>,
    Wrap: ({ children }: any) => <div>{children}</div>,
    WrapItem: ({ children }: any) => <div>{children}</div>,
    IconButton: ({ onClick, ...rest }: any) => <button onClick={onClick} aria-label={rest["aria-label"]} />,
    Image: (props: any) => <img {...props} />,
    useToast: () => jest.fn(),
    Menu: ({ children }: any) => <div>{children}</div>,
    MenuButton: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
    MenuList: ({ children }: any) => <div>{children}</div>,
    MenuItem: ({ children, onClick }: any) => <div onClick={onClick}>{children}</div>,
  };
});




// helper to render with router and  context
const renderWithProviders = (
  ui: React.ReactNode,
  {
    isLoggedIn = false,
    role = null,
    accountId = null,
  }: Partial<SessionContextProps> = {}
) => {
  const defaultValue: SessionContextProps = {
    isLoggedIn,
    role,
    accountId,
    setIsLoggedIn: jest.fn(),
    setRole: jest.fn(),
    setAccountId: jest.fn(),
    refreshSession: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn(),
  };

  return render(
    <MemoryRouter>
      <SessionContext.Provider value={defaultValue}>
        {ui}
      </SessionContext.Provider>
    </MemoryRouter>
  );
};

// test case 3 enter event details and titles
describe("EventCard", () => {
  const baseProps = {
    id: 1,
    title: "Matcha Cafe Hunt",
    createdBy: 2,
    description: "Cafe Hopping",
    startTime: "2025-09-30T10:00:00",
    location: "Melbourne",
    price: 5,
    status: "UPCOMING",
    tags: ["green"],
    onSignupOpen: jest.fn(),
    onDeleted: jest.fn(),
  };

  // test case 3 
  it("renders event details", () => {
    renderWithProviders(<EventCard {...baseProps} />);
    expect(screen.getByText(/Matcha Cafe/i)).toBeInTheDocument();
    expect(screen.getByText(/Cafe Hopping/i)).toBeInTheDocument();
    expect(screen.getByText(/Melbourne/i)).toBeInTheDocument();
    expect(screen.getByText(/GREEN/i)).toBeInTheDocument();
  });


  // test case 4 : user details is not logged in 
  it("calls onSignupOpen if not logged in and View Details clicked", () => {
    const onSignupOpen = jest.fn();
    renderWithProviders(<EventCard {...baseProps} onSignupOpen={onSignupOpen} />);
    fireEvent.click(screen.getByRole("button", { name: /View Details/i }));
    expect(onSignupOpen).toHaveBeenCalled();
  });

  // test case 5: organiser shows manage event
  it("shows Manage Event menu for organiser", () => {
    renderWithProviders(<EventCard {...baseProps} createdBy={1} />, {
      isLoggedIn: true,
      role: "organiser",
      accountId: 1,
    });
    expect(screen.getByText(/Manage Event/i)).toBeInTheDocument();
  });

  // test case 6: shows manage event for admin
  it("shows Manage Event menu for admin", () => {
    renderWithProviders(<EventCard {...baseProps} />, {
      isLoggedIn: true,
      role: "admin",
      accountId: 999,
    });
    expect(screen.getByText(/Manage Event/i)).toBeInTheDocument();
  });

  // test case 7: share leads to log in 
  it("calls onSignupOpen when share clicked and not logged in", () => {
    const onSignupOpen = jest.fn();
    renderWithProviders(<EventCard {...baseProps} onSignupOpen={onSignupOpen} />);
    fireEvent.click(screen.getByLabelText(/Share Event/i));
    expect(onSignupOpen).toHaveBeenCalled();
  });
});
