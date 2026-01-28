<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { videoService, type Video } from "../services/video.service";
import Navbar from "../components/common/Navbar.vue";
import VideoGrid from "../components/video/VideoGrid.vue";

const router = useRouter();
const videos = ref<Video[]>([]);
const loading = ref(true);

const selectVideo = (id: string) => {
  router.push(`/watch/${id}`);
};

onMounted(async () => {
  try {
    videos.value = await videoService.listVideos();
  } catch (err) {
    console.error("Failed to fetch videos", err);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-50 font-sans">
    <Navbar />

    <main class="max-w-screen-2xl mx-auto px-4 py-6">
      <h2 class="text-xl font-bold mb-6">Latest Videos</h2>

      <div v-if="loading" class="flex justify-center py-20">
        <div
          class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-green-500"
        ></div>
      </div>

      <div
        v-else-if="videos.length === 0"
        class="text-center py-10 text-gray-500"
      >
        No videos found. Upload one!
      </div>

      <VideoGrid v-else :videos="videos" @select="selectVideo" />
    </main>
  </div>
</template>
