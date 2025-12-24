import api from "@/lib/axios";
import { AxiosError } from "axios";

export const registerUser = async ({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}) => {
  try {
    const res = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    return res.data;
  } catch (err) {
    if (err instanceof AxiosError) {
      const message = err.response?.data.message || "Failed to register";
      throw new Error(message);
    }
    throw err;
  }
};

export const loginUser = async (credentials: {
  email: string;
  password: string;
}) => {
  try {
    const res = await api.post("/auth/login", credentials);
    return res.data;
  } catch (err) {
    if (err instanceof AxiosError) {
      const message = err.response?.data.message || "Failed to register";
      throw new Error(message);
    }
    throw err;
  }
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout");
  } catch (err) {
    if (err instanceof AxiosError) {
      const message = err.response?.data.message || "Failed to logout";
      throw new Error(message);
    }
    throw err;
  }
};

export const refreshAccessToken = async () => {
  try {
    const res = await api.post("/auth/refresh");
    return res.data;
  } catch (err) {
    if (err instanceof AxiosError) {
      const message =
        err.response?.data.message || "Failed to refresh access token";
      throw new Error(message);
    }
    throw err;
  }
};
