import api from "./api.service";
import axios from "axios";

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string; // or manifestUrl
  thumbnailUrl?: string; // If available
  status: string; // 'processing', 'completed', etc.
  createdAt: string;
  views: string;
  author: {
    name: string;
    avatar?: string;
  };
}

export interface UploadUrlResponse {
  url: string;
  key: string;
}

export const videoService = {
  async getUploadUrl(
    filename: string,
    contentType: string,
  ): Promise<UploadUrlResponse> {
    const response = await api.post("/videos/upload-url", {
      filename,
      contentType,
    });
    return response.data;
  },

  async uploadToS3(
    url: string,
    file: File,
    onProgress: (progress: number) => void,
  ): Promise<void> {
    // S3 presigned URLs usually require the specific Content-Type header
    // and sometimes x-amz-acl depending on generation config.
    // Using a direct axios call to avoid our api interceptors (auth header might not be allowed/needed for S3 presigned url if it's purely query param based, or might conflict)
    await axios.put(url, file, {
      headers: {
        "Content-Type": file.type,
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          onProgress(percentCompleted);
        }
      },
    });
  },

  async processVideo(
    filename: string,
    key: string,
    videoId?: string,
  ): Promise<void> {
    await api.post("/videos/process", {
      filename,
      key,
      videoId,
    });
  },

  async listVideos(page = 1, limit = 10): Promise<Video[]> {
    const response = await api.get("/videos", {
      params: { page, limit },
    });
    const videos = response.data.videos || response.data;
    // Map snake_case from API to camelCase interface
    return videos.map((v: any) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      url: v.video_url || v.url,
      thumbnailUrl: v.thumbnail_url || v.thumbnailUrl,
      status: v.status || "completed",
      createdAt: v.created_at || v.createdAt,
      views: v.views_count || v.views || "0",
      author: {
        name: v.username || v.author?.name || "Unknown Author",
        avatar: v.avatar_url || v.author?.avatar,
      },
    }));
  },

  async getVideo(id: string): Promise<Video> {
    const response = await api.get(`/videos/${id}`);
    const v = response.data;
    return {
      id: v.id,
      title: v.title,
      description: v.description,
      url: v.video_url || v.url,
      thumbnailUrl: v.thumbnail_url || v.thumbnailUrl,
      status: v.status || "completed",
      createdAt: v.created_at || v.createdAt,
      views: v.views_count || v.views || "0",
      author: {
        name: v.username || v.author?.name || "Unknown Author",
        avatar: v.avatar_url || v.author?.avatar,
      },
    };
  },
};
