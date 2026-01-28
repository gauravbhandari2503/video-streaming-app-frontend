<script setup lang="ts">
import type { Video } from "../../services/video.service";

defineProps<{
  video: Video;
  compact?: boolean;
}>();

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
</script>

<template>
  <div
    class="flex gap-3 cursor-pointer group"
    :class="compact ? 'flex-row' : 'flex-col'"
  >
    <!-- Thumbnail -->
    <div
      class="relative rounded-xl overflow-hidden aspect-video flex-shrink-0 bg-gray-200"
      :class="compact ? 'w-40' : 'w-full'"
    >
      <img
        v-if="video.thumbnailUrl"
        :src="video.thumbnailUrl"
        :alt="video.title"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
      <div
        v-else
        class="w-full h-full flex items-center justify-center text-gray-500"
      >
        <span class="text-xs">No Thumbnail</span>
      </div>
      <!-- Duration placeholder if available in future -->
    </div>

    <!-- Meta -->
    <div class="flex gap-3 items-start">
      <!-- Placeholder Avatar -->
      <img
        v-if="!compact && video.author.avatar"
        :src="video.author.avatar"
        class="w-9 h-9 rounded-full mt-0.5 flex-shrink-0 object-cover"
      />
      <div
        v-else-if="!compact"
        class="w-9 h-9 rounded-full bg-gray-300 mt-0.5 flex-shrink-0 flex items-center justify-center text-xs font-bold text-gray-600"
      >
        {{ video.author.name.charAt(0).toUpperCase() }}
      </div>

      <div>
        <h3
          class="font-bold text-gray-900 leading-tight mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors"
        >
          {{ video.title }}
        </h3>
        <p class="text-sm text-gray-600">{{ video.author.name }}</p>
        <p class="text-sm text-gray-600">
          <span v-if="video.views">{{ video.views }} views • </span>
          <span
            v-if="video.status !== 'completed'"
            class="uppercase text-xs font-bold mr-1"
            >{{ video.status }}</span
          >
          {{ formatDate(video.createdAt) }}
        </p>
      </div>
    </div>
  </div>
</template>
