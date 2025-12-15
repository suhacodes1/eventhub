import { fireEvent, screen, within } from "@testing-library/react";
import axios from "axios";
import AdminLogs from "../pages/AdminLogs";
import { renderWithSession } from "../test-utils";


// axios mock
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// toast mock
const mockToast = jest.fn();

// mock chakra
jest.mock("@chakra-ui/react", () => ({
    Table: ({ children }: any) => <div>{children}</div>,
    TableContainer: ({ children }: any) => <div>{children}</div>,
    Thead: ({ children }: any) => <div>{children}</div>,
    Tbody: ({ children }: any) => <div>{children}</div>,
    Tr: ({ children }: any) => <div>{children}</div>,
    Th: ({ children }: any) => <div>{children}</div>,
    Td: ({ children }: any) => <div>{children}</div>,
    Text: ({ children }: any) => <span>{children}</span>,
}));

describe("AdminLogs", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // test case 1
    it("should render with logs", async () => {
        mockedAxios.get.mockResolvedValueOnce({ data: [{ id: 1, action: "create", entity: "user", entityId: 1, userEmail: "test@test.com", timestamp: "2021-01-01", details: "test" }] });
        renderWithSession(<AdminLogs />, { isLoggedIn: true, role: "admin", accountId: 1 });
        expect(await screen.findByText("create")).toBeInTheDocument();
        expect(await screen.findByText("user")).toBeInTheDocument();
        expect(await screen.findByText("1")).toBeInTheDocument();
        expect(await screen.findByText("test@test.com")).toBeInTheDocument();
        expect(await screen.findByText("test")).toBeInTheDocument();
    });

    // test case 2
    it("should render with no logs", async () => {
        mockedAxios.get.mockResolvedValueOnce({ data: [] });
        renderWithSession(<AdminLogs />, { isLoggedIn: true, role: "admin", accountId: 1 });
        expect(await screen.findByText("No logs found")).toBeInTheDocument();
    });
});