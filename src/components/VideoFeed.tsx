import { forwardRef } from 'react';

interface VideoFeedProps {
    onVideoPlay: () => void;
}

export const VideoFeed = forwardRef<HTMLVideoElement, VideoFeedProps>(({ onVideoPlay }, ref) => {
    return (
        <div className="video-container">
            <video
                ref={ref}
                autoPlay
                muted
                onPlay={onVideoPlay}
                className="video-feed"
                width="640"
                height="480"
            />
        </div>
    );
});

VideoFeed.displayName = 'VideoFeed';
