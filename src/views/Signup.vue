<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-900 text-white"
  >
    <div class="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
      <h2 class="text-3xl font-bold mb-6 text-center text-green-500">
        Sign Up
      </h2>
      <form @submit.prevent="handleSignup" class="space-y-6">
        <div>
          <label for="username" class="block text-sm font-medium text-gray-300"
            >Username</label
          >
          <input
            v-model="username"
            type="text"
            id="username"
            required
            class="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label for="email" class="block text-sm font-medium text-gray-300"
            >Email</label
          >
          <input
            v-model="email"
            type="email"
            id="email"
            required
            class="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label for="password" class="block text-sm font-medium text-gray-300"
            >Password</label
          >
          <input
            v-model="password"
            type="password"
            id="password"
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
          <span v-if="loading">Loading...</span>
          <span v-else>Sign Up</span>
        </button>
      </form>
      <div class="mt-4 text-center">
        <p class="text-sm text-gray-400">
          Already have an account?
          <router-link
            to="/login"
            class="font-medium text-green-500 hover:text-green-400"
            >Login</router-link
          >
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "../stores/auth.store";
import { useRouter } from "vue-router";

const username = ref("");
const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

const authStore = useAuthStore();
const router = useRouter();

const handleSignup = async () => {
  loading.value = true;
  error.value = "";
  try {
    await authStore.signup({
      username: username.value,
      email: email.value,
      password: password.value,
    });
    // Generally after signup we might want to login automatically or redirect to login.
    // The prompt says "create login, signup", usually signup -> login is a good flow, or signup -> home if it auto-logins.
    // The API response for signup is 201 Created. It doesn't explicitly return a token (typically).
    // So let's redirect to Login with a message or just to Login.
    router.push("/login");
  } catch (err: any) {
    error.value =
      err.response?.data?.message || "Signup failed. Please try again.";
  } finally {
    loading.value = false;
  }
};
</script>
