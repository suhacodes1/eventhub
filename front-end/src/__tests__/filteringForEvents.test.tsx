import React from "react";
import { screen, waitFor } from "@testing-library/react";
import axios from "axios";
import SearchResults from "../pages/SearchResults";
import { renderWithSession } from "../test-utils";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

jest.mock("../components/EventCard", () => {
    return function MockEventCard(props: any) {
        return (
            <div data-testid={`card-${props.id}`}>
                <div>{props.title}</div>
                <div>{props.location}</div>
            </div>
        );
    };
});

// events for testing
const baseEvents = [
    {
        id: 1,
        title: "Spring Festival at RMIT",
        description: "",
        startTime: "2024-06-10T10:00:00Z",
        location: "RMIT",
        price: 0,
        status: "UPCOMING",
        createdBy: 1,
        tags: [],
    },
    {
        id: 2,
        title: "Summer Gala at RMIT",
        description: "",
        startTime: "2024-07-15T10:00:00Z",
        location: "RMIT",
        price: 0,
        status: "UPCOMING",
        createdBy: 1,
        tags: [],
    },
    {
        id: 3,
        title: "Autumn Meetup at Monash",
        description: "",
        startTime: "2024-09-20T10:00:00Z",
        location: "Monash",
        price: 0,
        status: "COMPLETED",
        createdBy: 1,
        tags: [],
    },
];

describe("Event filtering", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // test case 1
    it("shows results filtered by keyword", async () => {
        mockedAxios.get.mockResolvedValueOnce({ data: { active: true, user: { role: "admin", id: 1 } } });
        mockedAxios.get.mockResolvedValueOnce({ data: [baseEvents[1]] });

        // updates url to search with keyword
        window.history.pushState({}, "", "/search?keyword=Summer");
        renderWithSession(<SearchResults />, { isLoggedIn: true, role: "admin", accountId: 1 });

        expect(await screen.findByText("Summer Gala at RMIT")).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.queryByText("Spring Festival at RMIT")).not.toBeInTheDocument();
            expect(screen.queryByText("Autumn Meetup at Monash")).not.toBeInTheDocument();
        });
    });

    // test case 2
    it("shows results filtered by date", async () => {
        mockedAxios.get.mockResolvedValueOnce({ data: { active: true, user: { role: "admin", id: 1 } } });
        mockedAxios.get.mockResolvedValueOnce({ data: [baseEvents[2]] });

        // updates url to search with date
        window.history.pushState({}, "", "/search?date=2024-09-20");
        renderWithSession(<SearchResults />, { isLoggedIn: true, role: "admin", accountId: 1 });

        expect(await screen.findByText("Autumn Meetup at Monash")).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.queryByText("Spring Festival at RMIT")).not.toBeInTheDocument();
            expect(screen.queryByText("Summer Gala at RMIT")).not.toBeInTheDocument();
        });
    });

    // test case 3
    it("shows results filtered by keyword and date together", async () => {
        mockedAxios.get.mockResolvedValueOnce({ data: { active: true, user: { role: "admin", id: 1 } } });
        mockedAxios.get.mockResolvedValueOnce({ data: [baseEvents[2]] });

        // updates url to search with keyword and date
        window.history.pushState({}, "", "/search?keyword=Meetup&date=2024-09-20");
        renderWithSession(<SearchResults />, { isLoggedIn: true, role: "admin", accountId: 1 });

        expect(await screen.findByText("Autumn Meetup at Monash")).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.queryByText("Spring Festival at RMIT")).not.toBeInTheDocument();
            expect(screen.queryByText("Summer Gala at RMIT")).not.toBeInTheDocument();
        });
    });

    // test case 4
    it("shows all results if keyword and date are not specified", async () => {
        mockedAxios.get.mockResolvedValueOnce({ data: { active: true, user: { role: "admin", id: 1 } } });
        mockedAxios.get.mockResolvedValueOnce({ data: baseEvents });

        // updates url to search with no keyword and date
        window.history.pushState({}, "", "/search");
        renderWithSession(<SearchResults />, { isLoggedIn: true, role: "admin", accountId: 1 });

        expect(await screen.findByText("Autumn Meetup at Monash")).toBeInTheDocument();
        expect(await screen.findByText("Spring Festival at RMIT")).toBeInTheDocument();
        expect(await screen.findByText("Summer Gala at RMIT")).toBeInTheDocument();
    });
});
