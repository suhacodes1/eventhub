import api from "./api";

export const EventApi = {

    getEventByEventID: async (eventId: number): Promise<any> => {
        return await api.get(`/events/${eventId}`);
    },

    createEvent: async (event: any) => {
        await api.post(`/events`, event);
    },

    editEvent: async (event: any) => {
        await api.put("/events/edit", event);
    }
}