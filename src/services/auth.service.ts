import api from "./api.service";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  username: string;
  email: string;
  password: string;
}

export const authService = {
  async login(credentials: LoginCredentials) {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  async signup(data: SignupData) {
    const response = await api.post("/auth/signup", data);
    return response.data;
  },

  async forgotPassword(email: string) {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  },

  async resetPassword(token: string, password: string) {
    const response = await api.post("/auth/reset-password", {
      token,
      password,
    });
    return response.data;
  },
};
