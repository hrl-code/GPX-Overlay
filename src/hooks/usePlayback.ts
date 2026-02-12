import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/app-store';

/**
 * Hook to handle automatic playback
 * Updates currentTime when isPlaying is true
 */
export function usePlayback() {
  const { isPlaying, currentTime, setCurrentTime, setIsPlaying, gpxMetrics, videoDuration } = useAppStore();

  // Calculate total duration
  const totalDuration = Math.max(
    gpxMetrics ? gpxMetrics.totalTime * 1000 : 0,
    videoDuration ? videoDuration * 1000 : 0,
    60000
  );

  useEffect(() => {
    if (!isPlaying) return;

    let lastTime = Date.now();
    let animationFrameId: number;

    const tick = () => {
      const now = Date.now();
      const deltaTime = now - lastTime;
      lastTime = now;

      // Get current time from store
      const prevTime = useAppStore.getState().currentTime;
      const newTime = prevTime + deltaTime;
      
      // Stop at end
      if (newTime >= totalDuration) {
        setIsPlaying(false);
        setCurrentTime(totalDuration);
        return;
      }
      
      setCurrentTime(newTime);
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPlaying, totalDuration, setCurrentTime, setIsPlaying]);
}
