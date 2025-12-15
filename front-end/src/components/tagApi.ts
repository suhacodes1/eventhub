import api from "../api";

export const TagApi = {
    getAllTags: async (): Promise<string[]> => {
        const res = await api.get("/tags");
        const tagArray: string[] = [];
        res.data.forEach((tag: { id: number; name: string }) => {
            tagArray.push(tag.name);
        });
        return tagArray;
    }
}