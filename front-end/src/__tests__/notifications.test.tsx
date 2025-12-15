import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Notifications from "../components/notifications";
import { SessionContext } from "../context/SessionContext";
import { MemoryRouter } from "react-router-dom";
import { NotificationProvider } from "../context/NotificationContext";
import axios from "axios";

// axios is mocked globally in setupTests, but re-declare for type help here
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock Chakra UI primitives used by Notifications
jest.mock("@chakra-ui/react", () => {
    const React = require("react");
    const mk = (tag: any) =>
        React.forwardRef((props: any, ref: any) => {
            const p: any = { ref, ...props };
            if ("isDisabled" in props) p.disabled = props.isDisabled;
            return React.createElement(tag, p, props.children);
        });
    const ButtonLike = ({ onClick, icon, children, ...rest }: any) =>
        React.createElement("button", { onClick, ...rest }, icon ?? children);
    return {
        IconButton: ButtonLike,
        Menu: mk("div"),
        MenuButton: ButtonLike,
        MenuList: mk("div"),
        MenuItem: mk("div"),
        Image: (props: any) => React.createElement("img", props),
        Spinner: () => React.createElement("div", { children: "Loading..." }),
        Text: mk("span"),
    };
});

const renderWithSessionAndNotifications = (sessionOverrides: Partial<{ isLoggedIn: boolean; role: string | null; accountId: number | null }>) => {
    const defaultSession = {
        isLoggedIn: false,
        role: null,
        accountId: null,
        setIsLoggedIn: jest.fn(),
        setRole: jest.fn(),
        setAccountId: jest.fn(),
        refreshSession: jest.fn().mockResolvedValue(undefined),
        logout: jest.fn(),
    };
    return render(
        <MemoryRouter>
            <SessionContext.Provider value={{ ...defaultSession, ...sessionOverrides }}>
                <NotificationProvider>
                    <Notifications />
                </NotificationProvider>
            </SessionContext.Provider>
        </MemoryRouter>
    );
};

describe("Notifications", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("fetches notifications on mount and shows empty state when there are no notifications", async () => {
        mockedAxios.get.mockResolvedValue({ data: [] });

        renderWithSessionAndNotifications({ isLoggedIn: true, accountId: 1 });

        await waitFor(() => expect(mockedAxios.get).toHaveBeenCalled());
        expect(mockedAxios.get.mock.calls[0][0]).toBe("/api/notifications/accounts/1");
        expect(await screen.findByText(/No notifications/i)).toBeInTheDocument();
    });

    it("marks a notification as read on click and updates the icon", async () => {
        mockedAxios.get.mockResolvedValue({
            data: [
                { id: 9, accountId: 1, type: "N", title: "New", body: "Notif", eventId: null, read: false },
            ],
        });
        mockedAxios.post.mockResolvedValueOnce({ data: {} });

        renderWithSessionAndNotifications({ isLoggedIn: true, accountId: 1 });

        const item = await screen.findByText(/New: Notif/i);
        fireEvent.click(item);

        await waitFor(() => expect(mockedAxios.post).toHaveBeenCalledWith("/api/notifications/9/read"));

        // after marking read, the unread count should be 0 → default icon
        await waitFor(() => {
            const img = screen.getByAltText("notifications") as HTMLImageElement;
            expect(img.src).toContain("/notifications.svg");
        });
    });

});