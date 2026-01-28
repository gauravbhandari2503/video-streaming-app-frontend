<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-900 text-white"
  >
    <div class="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
      <h2 class="text-3xl font-bold mb-6 text-center text-blue-500">
        Forgot Password
      </h2>
      <p class="mb-6 text-gray-400 text-center text-sm">
        Enter your email to receive a password reset link.
      </p>

      <div
        v-if="message"
        class="mb-4 p-3 bg-green-800 text-green-100 rounded text-center text-sm"
      >
        {{ message }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-300"
            >Email</label
          >
          <input
            v-model="email"
            type="email"
            id="email"
            required
            class="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div v-if="error" class="text-red-500 text-sm text-center">
          {{ error }}
        </div>

        <button
          type="submit"
          class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          :disabled="loading"
        >
          <span v-if="loading">Sending...</span>
          <span v-else>Send Reset Link</span>
        </button>
      </form>

      <div class="mt-4 text-center">
        <router-link
          to="/login"
          class="text-sm font-medium text-blue-500 hover:text-blue-400"
          >Back to Login</router-link
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { authService } from "../services/auth.service";

const email = ref("");
const message = ref("");
const error = ref("");
const loading = ref(false);

const handleSubmit = async () => {
  loading.value = true;
  error.value = "";
  message.value = "";

  try {
    await authService.forgotPassword(email.value);
    message.value = "Password reset link sent to your email!";
  } catch (err: any) {
    error.value =
      err.response?.data?.message ||
      "Failed to send reset link. Please try again.";
  } finally {
    loading.value = false;
  }
};
</script>
