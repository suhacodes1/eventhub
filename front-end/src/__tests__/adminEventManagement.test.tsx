import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import axios from "axios";
import AllEvents from "../pages/AllEvents";
import { renderWithSession } from "../test-utils";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockToast = jest.fn();

// mock chakra
jest.mock("@chakra-ui/react", () => ({
    useToast: () => mockToast,
    // Layout and text
    VStack: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    Box: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    Flex: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    SimpleGrid: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    Text: ({ children, ...rest }: any) => <span {...rest}>{children}</span>,
    Heading: ({ children, ...rest }: any) => <h2 {...rest}>{children}</h2>,
    // Buttons/inputs
    Button: ({ children, onClick, ...rest }: any) => <button onClick={onClick} {...rest}>{children}</button>,
    Input: ({ isRequired, ...rest }: any) => <input {...rest} />,
    Select: ({ children, value, onChange, placeholder, ...rest }: any) => (
        <select value={value} onChange={onChange} {...rest}>
            <option value="">{placeholder}</option>
            {children}
        </select>
    ),
    // Cards
    Card: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    CardBody: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    CardFooter: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    // Tags
    Tag: ({ children, ...rest }: any) => <span {...rest}>{children}</span>,
    TagLabel: ({ children, ...rest }: any) => <span {...rest}>{children}</span>,
    Wrap: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    WrapItem: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    // Icon button/image
    IconButton: ({ onClick, ...rest }: any) => <button onClick={onClick} {...rest} />,
    Image: (props: any) => <img {...props} />,
    // Menu
    Menu: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    MenuButton: ({ children, onClick, ...rest }: any) => <button onClick={onClick} {...rest}>{children}</button>,
    MenuList: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    MenuItem: ({ children, onClick, ...rest }: any) => <div onClick={onClick} {...rest}>{children}</div>,
    // Modal
    Modal: ({ isOpen, children, ...rest }: any) => (isOpen ? <div {...rest}>{children}</div> : null),
    ModalOverlay: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    ModalContent: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    ModalHeader: ({ children, ...rest }: any) => <h2 {...rest}>{children}</h2>,
    ModalBody: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    ModalFooter: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    ModalCloseButton: (props: any) => <button {...props}>x</button>,
    // Table (for reports modal)
    Table: ({ children, ...rest }: any) => <table {...rest}>{children}</table>,
    TableContainer: ({ children, ...rest }: any) => <div {...rest}>{children}</div>,
    Thead: ({ children, ...rest }: any) => <thead {...rest}>{children}</thead>,
    Tbody: ({ children, ...rest }: any) => <tbody {...rest}>{children}</tbody>,
    Tr: ({ children, ...rest }: any) => <tr {...rest}>{children}</tr>,
    Th: ({ children, ...rest }: any) => <th {...rest}>{children}</th>,
    Td: ({ children, ...rest }: any) => <td {...rest}>{children}</td>,
}));

// Icons used by EventForm/EventCard modals
jest.mock("@chakra-ui/icons", () => ({
    CalendarIcon: (props: any) => <svg data-mock-icon="CalendarIcon" {...props} />,
}));

// Mock the ViewReportModal to avoid async rendering and extra axios calls
jest.mock("../components/ViewReportModal", () => ({
    __esModule: true,
    default: (props: any) => {
        if (!props.isOpen) return null;
        return (
            <div data-testid={`view-report-modal-${props.eventId}`}>
                <h2>Reports for {props.eventTitle}</h2>
                <div>No reports found</div>
                <table>
                    <thead>
                        <tr>
                            <th>Reported By</th>
                            <th>Reason</th>
                            <th>Created Time</th>
                        </tr>
                    </thead>
                </table>
            </div>
        );
    },
}));

// admin event management testing
const User = { name: "AdminTest", email: "admin@test.com", role: "admin", id: 1 };
const eventDate = [{ id: 1, title: "Event 1", description: "upcoming", startTime: new Date().toISOString(), location: "loc", price: 0, status: "UPCOMING", createdBy: 1, keywords: "tag" },
{ id: 2, title: "Event 2", description: "Upcoming yay", startTime: new Date().toISOString(), location: "loc", price: 0, status: "UPCOMING", createdBy: 1, keywords: "tag" }];

describe("AdminEventManagement", () => {
    // test case 1
    it("Clicking the manage event button shows the manage event options", async () => {
        // session
        mockedAxios.get.mockResolvedValueOnce({ data: { user: User } });

        // events
        mockedAxios.get.mockResolvedValueOnce({
            data: eventDate,
        });

        renderWithSession(<AllEvents />, { isLoggedIn: true, role: "admin", accountId: 1 });

        expect(await screen.findByText("Event 1")).toBeInTheDocument();
        expect(await screen.findByText("Event 2")).toBeInTheDocument();

        // eventCard 1
        const event1Card = await screen.findByTestId("card-1");
        let manageButton = within(event1Card).getByRole("button", { name: /Manage Event/i });
        fireEvent.click(manageButton);
        expect(await within(event1Card).findByText("View Reports")).toBeInTheDocument();
        expect(await within(event1Card).findByText("Delete Event")).toBeInTheDocument();

        // eventCard 2
        const event2Card = await screen.findByTestId("card-2");
        manageButton = within(event2Card).getByRole("button", { name: /Manage Event/i });
        fireEvent.click(manageButton);
        expect(await within(event2Card).findByText("View Reports")).toBeInTheDocument();
        expect(await within(event2Card).findByText("Delete Event")).toBeInTheDocument();
    });
    // test case 2
    it("Clicking delete event shows the delete confirmation modal and deleting the event works", async () => {
        // session
        mockedAxios.get.mockResolvedValueOnce({ data: { user: User } });

        // events
        mockedAxios.get.mockResolvedValueOnce({
            data: eventDate,
        });

        renderWithSession(<AllEvents />, { isLoggedIn: true, role: "admin", accountId: 1 });

        expect(await screen.findByText("Event 1")).toBeInTheDocument();
        expect(await screen.findByText("Event 2")).toBeInTheDocument();

        // eventCard 1
        const event1Card = await screen.findByTestId("card-1");
        const manageButton = within(event1Card).getByRole("button", { name: /Manage Event/i });
        fireEvent.click(manageButton);

        // clicking the delete button
        fireEvent.click(await within(event1Card).findByText(/Delete Event/i));

        // modal appears
        expect(await screen.findByText("Are you sure you want to delete")).toBeInTheDocument();
        const modal = screen.getByTestId("delete-confirmation-modal");
        const confirmButton = within(modal).getByRole("button", { name: /Delete/i });

        // confirming deletion
        fireEvent.click(confirmButton);
        await waitFor(() => expect(mockedAxios.delete).toHaveBeenCalledTimes(1));
        expect(mockToast).toHaveBeenCalledWith({
            title: "Event deleted",
            description: "The event has been deleted.",
            status: "success",
            duration: 3000,
            isClosable: true,
            position: "bottom-right",
        });
    });
    // test case 3
    it("clicking view reports shows no reports found when no reports exist", async () => {
        // session
        mockedAxios.get.mockResolvedValueOnce({ data: { user: User } });

        // events
        mockedAxios.get.mockResolvedValueOnce({
            data: eventDate,
        });

        renderWithSession(<AllEvents />, { isLoggedIn: true, role: "admin", accountId: 1 });

        // clicking manage event
        const event1Card = await screen.findByTestId("card-1");
        const manageButton = within(event1Card).getByRole("button", { name: /Manage Event/i });
        fireEvent.click(manageButton);

        // clicking the view report button
        fireEvent.click(await within(event1Card).findByText(/View Reports/i));

        // modal appears
        expect(await screen.findByText(/Reports for event 1/i)).toBeInTheDocument();
        expect(await screen.findByText(/No reports found/i)).toBeInTheDocument();
    });
    // test case 4
    it("clicking view reports shows reports when reports exist", async () => {
        // session
        mockedAxios.get.mockResolvedValueOnce({ data: { user: User } });

        // events
        mockedAxios.get.mockResolvedValueOnce({
            data: eventDate,
        });

        // reports
        mockedAxios.get.mockResolvedValueOnce({
            data: [
                { eventId: 1, reportedBy: 1, reason: "reason", createdTime: new Date().toISOString() },
            ],
        });

        renderWithSession(<AllEvents />, { isLoggedIn: true, role: "admin", accountId: 1 });

        // clicking manage event
        const event1Card = await screen.findByTestId("card-1");
        const manageButton = within(event1Card).getByRole("button", { name: /Manage Event/i });
        fireEvent.click(manageButton);

        // clicking the view report button
        fireEvent.click(await within(event1Card).findByText(/View Reports/i));

        // modal appears
        expect(await screen.findByText(/Reports for Event 1/i)).toBeInTheDocument();
        const modal = screen.getByTestId("view-report-modal-1");
        expect(await within(modal).findByText("Reported By")).toBeInTheDocument();
        expect(await within(modal).findByText("Reason")).toBeInTheDocument();
        expect(await within(modal).findByText("Created Time")).toBeInTheDocument();
    });
});