import { defineStore } from "pinia";
import { ref, computed } from "vue";
import {
  authService,
  type LoginCredentials,
  type SignupData,
} from "../services/auth.service";
// import { useRouter } from "vue-router";

export const useAuthStore = defineStore("auth", () => {
  const user = ref<any | null>(null);
  const token = ref<string | null>(localStorage.getItem("token"));
  // const router = useRouter();

  const isAuthenticated = computed(() => !!token.value);

  function setToken(newToken: string) {
    token.value = newToken;
    localStorage.setItem("token", newToken);
  }

  function clearAuth() {
    user.value = null;
    token.value = null;
    localStorage.removeItem("token");
  }

  async function login(credentials: LoginCredentials) {
    try {
      // Assuming the response structure contains a token. Adjust based on actual API response.
      // Based on Swagger: 200 OK.
      // We might need to inspect the actual response, but usually it sends back a token.
      const response = await authService.login(credentials);
      // Assuming response.token exists. If the API returns it differently, we'll need to adjust.
      // Common pattern: { token: '...' } or { data: { token: '...' } }
      // For now, let's assume `response.token` or similar.
      // If the user didn't specify the response body in swagger, I'll assume a standard { token } or similar.
      // Re-reading swagger: "Login successful". It doesn't explicitly define the schema of the SUCCESS response body...
      // but "JSON web token will be stored in local storage".
      // I'll assume the response contains the token.

      const authToken = response.token || response.accessToken;
      if (authToken) {
        setToken(authToken);
        // define user if returned
        if (response.user) {
          user.value = response.user;
        }
      }
      return response;
    } catch (error) {
      throw error;
    }
  }

  async function signup(data: SignupData) {
    try {
      const response = await authService.signup(data);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async function resetPassword(token: string, password: string) {
    try {
      const response = await authService.resetPassword(token, password);
      return response;
    } catch (error) {
      throw error;
    }
  }

  function logout() {
    clearAuth();
    // router.push('/login'); // Can be handled in the component or here
  }

  return {
    user,
    token,
    isAuthenticated,
    login,
    signup,
    resetPassword,
    logout,
  };
});
