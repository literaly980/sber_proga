import axios, { AxiosError } from "axios";
import Logger from "./logger";

const apiClient = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor for logging
apiClient.interceptors.response.use(
  (response) => {
    Logger.debug(`API Success: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    return response;
  },
  (error: AxiosError) => {
    const status = error.response?.status || "Unknown Status";
    const url = error.config?.url || "Unknown URL";
    const method = error.config?.method?.toUpperCase() || "Unknown Method";
    
    Logger.error(`API Error [${status}]: ${method} ${url}`, error.response?.data || error.message);
    
    return Promise.reject(error);
  }
);

export const api = {
  community: {
    getPosts: () => apiClient.get("/community").then(res => res.data),
    createPost: (data: { user: string; text: string; avatar: string }) => 
      apiClient.post("/community", data).then(res => res.data),
  },
  khpetPro: {
    getPosts: (role: "student" | "teacher" | "curator") =>
      apiClient.get("/khpet-pro/posts", { headers: { "x-role": role } }).then((res) => res.data),
    createPost: (data: { user: string; text: string; avatar: string; role: "student" | "teacher" | "curator" }) =>
      apiClient.post("/khpet-pro/posts", data).then((res) => res.data),
    moderate: (data: { action: "approve" | "delete"; postId: string; role: "teacher" | "curator" }) =>
      apiClient.post("/khpet-pro/moderation", data).then((res) => res.data),
    getEvents: () => apiClient.get("/khpet-pro/events").then((res) => res.data),
    createEvent: (data: { title: string; startsAt: string; location: string; role: "teacher" | "curator" }) =>
      apiClient.post("/khpet-pro/events", data).then((res) => res.data),
  },
  mentor: {
    sendMessage: (message: string, context?: string) => 
      apiClient.post("/mentor", { message, context }).then(res => res.data),
  },
};
