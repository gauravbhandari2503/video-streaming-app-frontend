<template>
  <div class="min-h-screen bg-gray-900 text-white">
    <!-- Player Container -->
    <div class="w-full max-w-6xl mx-auto">
      <div v-if="loading" class="flex justify-center items-center h-96">
        <div
          class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"
        ></div>
      </div>

      <div v-else-if="error" class="text-center py-20 text-red-500">
        {{ error }}
      </div>

      <div v-else-if="video">
        <!-- Video Element -->
        <div
          class="aspect-w-16 aspect-h-9 bg-black shadow-lg rounded-lg overflow-hidden"
        >
          <video
            ref="videoPlayer"
            class="w-full h-full object-contain"
            controls
            autoplay
            :poster="video.thumbnailUrl"
          >
            <!-- 
              If the backend provides a direct MP4 URL, this works.
              If it provides an HLS manifest (.m3u8), we will need hls.js.
              For now, assuming standard playback URL. 
            -->
            <source :src="video.url" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>

        <!-- Video Details -->
        <div class="p-6">
          <h1 class="text-3xl font-bold mb-2">{{ video.title }}</h1>
          <div class="flex items-center text-gray-400 text-sm mb-4">
            <span>{{ formatDate(video.createdAt) }}</span>
            <span class="mx-2">•</span>
            <span
              class="uppercase tracking-wide px-2 py-0.5 rounded bg-gray-800 text-xs"
              >{{ video.status }}</span
            >
          </div>
          <p class="text-gray-300 leading-relaxed">
            {{ video.description || "No description available." }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import Hls from "hls.js";
import { videoService, type Video } from "../services/video.service";

const route = useRoute();
const video = ref<Video | null>(null);
const loading = ref(true);
const error = ref("");
const videoPlayer = ref<HTMLVideoElement | null>(null);
let hls: Hls | null = null;

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const initPlayer = () => {
  if (!video.value || !videoPlayer.value) return;

  const videoSrc = video.value.url;

  if (Hls.isSupported() && videoSrc.includes(".m3u8")) {
    hls = new Hls();
    hls.loadSource(videoSrc);
    hls.attachMedia(videoPlayer.value);
    hls.on(Hls.Events.MANIFEST_PARSED, () => {
      videoPlayer.value
        ?.play()
        .catch((e) => console.error("Auto-play prevented", e));
    });
    hls.on(Hls.Events.ERROR, (event, data) => {
      console.error("HLS Error:", data);
      if (data.fatal) {
        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            hls?.startLoad();
            break;
          case Hls.ErrorTypes.MEDIA_ERROR:
            hls?.recoverMediaError();
            break;
          default:
            hls?.destroy();
            break;
        }
      }
    });
  } else if (videoPlayer.value.canPlayType("application/vnd.apple.mpegurl")) {
    // For Safari which has native HLS support
    videoPlayer.value.src = videoSrc;
    videoPlayer.value.addEventListener("loadedmetadata", () => {
      videoPlayer.value?.play();
    });
  } else {
    // Fallback for standard MP4
    videoPlayer.value.src = videoSrc;
  }
};

onMounted(async () => {
  const videoId = route.params.id as string;
  if (!videoId) {
    error.value = "Video ID is missing";
    loading.value = false;
    return;
  }

  try {
    video.value = await videoService.getVideo(videoId);
    // Initialize player after DOM update
    setTimeout(initPlayer, 0);
  } catch (err: any) {
    error.value = "Failed to load video";
    console.error(err);
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  if (hls) {
    hls.destroy();
  }
});
</script>
