<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-900 text-white"
  >
    <div class="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
      <h2 class="text-3xl font-bold mb-6 text-center text-green-500">
        Reset Password
      </h2>

      <div
        v-if="message"
        class="mb-4 p-3 bg-green-800 text-green-100 rounded text-center text-sm"
      >
        {{ message }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6" v-else>
        <div>
          <label for="password" class="block text-sm font-medium text-gray-300"
            >New Password</label
          >
          <input
            v-model="password"
            type="password"
            id="password"
            required
            class="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label
            for="confirmPassword"
            class="block text-sm font-medium text-gray-300"
            >Confirm Password</label
          >
          <input
            v-model="confirmPassword"
            type="password"
            id="confirmPassword"
            required
            class="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div v-if="error" class="text-red-500 text-sm text-center">
          {{ error }}
        </div>

        <button
          type="submit"
          class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          :disabled="loading"
        >
          <span v-if="loading">Resetting...</span>
          <span v-else>Reset Password</span>
        </button>
      </form>

      <div class="mt-4 text-center" v-if="message">
        <router-link
          to="/login"
          class="text-sm font-medium text-green-500 hover:text-green-400"
          >Go to Login</router-link
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useAuthStore } from "../stores/auth.store";

const password = ref("");
const confirmPassword = ref("");
const message = ref("");
const error = ref("");
const loading = ref(false);
const token = ref("");

const route = useRoute();
const authStore = useAuthStore();

onMounted(() => {
  token.value = route.query.token as string;
  if (!token.value) {
    error.value = "Invalid or missing token.";
  }
});

const handleSubmit = async () => {
  if (password.value !== confirmPassword.value) {
    error.value = "Passwords do not match!";
    return;
  }

  loading.value = true;
  error.value = "";

  try {
    await authStore.resetPassword(token.value, password.value);
    message.value = "Password has been reset successfully. You can now login.";
  } catch (err: any) {
    error.value = err.response?.data?.message || "Failed to reset password.";
  } finally {
    loading.value = false;
  }
};
</script>
