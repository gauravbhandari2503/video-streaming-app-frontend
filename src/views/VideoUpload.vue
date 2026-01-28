<template>
  <div
    class="max-w-2xl mx-auto p-6 bg-gray-900 text-white rounded-lg shadow-xl"
  >
    <h2 class="text-3xl font-bold mb-6 text-green-500">Upload Video</h2>

    <!-- Upload Form -->
    <div v-if="!uploading && !processing && !completed" class="space-y-6">
      <div
        class="border-2 border-dashed border-gray-600 rounded-lg p-10 text-center hover:border-green-500 transition-colors cursor-pointer"
        @click="triggerFileInput"
        @dragover.prevent
        @drop.prevent="handleDrop"
      >
        <input
          type="file"
          ref="fileInput"
          class="hidden"
          accept="video/*"
          @change="handleFileChange"
        />
        <div v-if="!selectedFile">
          <p class="text-xl mb-2">Drag & Drop or Click to Upload</p>
          <p class="text-sm text-gray-400">Supported formats: MP4, MOV, AVI</p>
        </div>
        <div v-else>
          <p class="text-lg font-semibold text-green-400">
            {{ selectedFile.name }}
          </p>
          <p class="text-sm text-gray-400">
            {{ (selectedFile.size / (1024 * 1024)).toFixed(2) }} MB
          </p>
          <button
            @click.stop="selectedFile = null"
            class="mt-4 text-sm text-red-400 hover:text-red-300 underline"
          >
            Remove
          </button>
        </div>
      </div>

      <button
        v-if="selectedFile"
        @click="startUpload"
        class="w-full py-3 px-4 bg-green-600 hover:bg-green-700 rounded-md font-bold text-lg shadow-md transition-transform transform hover:scale-105"
      >
        Start Upload
      </button>
    </div>

    <!-- Progress UI -->
    <div v-else class="space-y-6">
      <h3 class="text-xl font-semibold mb-2">
        <span v-if="uploading">Uploading...</span>
        <span v-else-if="processing">Processing...</span>
        <span v-else-if="completed">Upload Complete!</span>
      </h3>

      <!-- Progress Bar -->
      <div class="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
        <div
          class="bg-green-500 h-4 rounded-full transition-all duration-300 ease-out"
          :style="{ width: progress + '%' }"
        ></div>
      </div>
      <p class="text-right text-sm text-gray-400">{{ progress }}%</p>

      <div v-if="completed" class="text-center mt-6">
        <p class="text-green-400 mb-4">
          Your video is being processed and will be available shortly.
        </p>
        <button
          @click="resetForm"
          class="py-2 px-6 bg-gray-700 hover:bg-gray-600 rounded text-white"
        >
          Upload Another
        </button>
        <router-link
          to="/"
          class="ml-4 py-2 px-6 bg-green-600 hover:bg-green-700 rounded text-white inline-block"
        >
          View Library
        </router-link>
      </div>
    </div>

    <!-- Error Message -->
    <div
      v-if="error"
      class="mt-6 p-4 bg-red-900/50 text-red-200 rounded border border-red-800"
    >
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { videoService } from "../services/video.service";

const fileInput = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const uploading = ref(false);
const processing = ref(false);
const completed = ref(false);
const progress = ref(0);
const error = ref("");

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    selectedFile.value = file;
    error.value = "";
  }
};

const handleDrop = (event: DragEvent) => {
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    selectedFile.value = file;
    error.value = "";
  }
};

const startUpload = async () => {
  if (!selectedFile.value) return;

  uploading.value = true;
  progress.value = 0;
  error.value = "";

  try {
    // 1. Get Presigned URL
    const { url, key } = await videoService.getUploadUrl(
      selectedFile.value.name,
      selectedFile.value.type,
    );

    // 2. Upload to S3
    await videoService.uploadToS3(url, selectedFile.value, (percent) => {
      progress.value = percent;
    });

    uploading.value = false;
    processing.value = true;

    // 3. Trigger Processing
    await videoService.processVideo(selectedFile.value.name, key);

    processing.value = false;
    completed.value = true;
  } catch (err: any) {
    console.error("Upload failed", err);
    error.value =
      err.response?.data?.message ||
      err.message ||
      "Upload failed. Please try again.";
    uploading.value = false;
    processing.value = false;
  }
};

const resetForm = () => {
  selectedFile.value = null;
  uploading.value = false;
  processing.value = false;
  completed.value = false;
  progress.value = 0;
  error.value = "";
  if (fileInput.value) {
    fileInput.value.value = "";
  }
};
</script>
