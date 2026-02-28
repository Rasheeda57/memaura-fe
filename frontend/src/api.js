import axios from "axios";

const API_BASE = "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const register = (email, password) =>
  api.post("/auth/register", { email, password });

export const login = (email, password) =>
  api.post("/auth/login", { email, password });

export const logout = () => api.post("/auth/logout");

export const getMe = () => api.get("/auth/me");

export const getFrames = () => api.get("/frames");

export const createFrame = (frame) => api.post("/frames", frame);

export const updateFrame = (id, frame) => api.put(`/frames/${id}`, frame);

export const deleteFrame = (id) => api.delete(`/frames/${id}`);
