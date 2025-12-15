import api from "./api";

export interface Photo {
    id: number;
    eventID: number;
    filepath: string;
}

export const PhotoApi ={

    getPhotosByEventId: async (eventId: number): Promise<Photo[]> => {
        const res = await api.get(`/photos/${eventId}`)
        return res.data;
    },

    uploadPhoto: async (eventID: number, filepath: string) => {
        const photo = {id: -1, eventID, filepath};
        await api.post(`/photos`, photo);
    },

    deletePhoto: async (photoId: number) => {
        await api.delete(`/photos/${photoId}`);
    },
};