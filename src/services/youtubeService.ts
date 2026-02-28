export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  category: string;
  description: string;
}

export async function getChannelVideos(): Promise<Video[]> {
  try {
    const response = await fetch('/api/videos');
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch videos from YouTube');
    }
    
    return data;
  } catch (error: any) {
    console.error("Error fetching videos:", error);
    throw error;
  }
}
