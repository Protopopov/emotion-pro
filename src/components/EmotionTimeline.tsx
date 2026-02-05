import React, { useEffect, useRef } from 'react';
import { emotionEmojis } from './EmotionDisplay';

interface HistoryItem {
    time: number; // epoch ms
    emotion: string;
    score: number;
}

interface EmotionTimelineProps {
    history: HistoryItem[];
}

export const EmotionTimeline: React.FC<EmotionTimelineProps> = ({ history }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Filter out neutral with high confidence (>0.9)
    const filtered = history.filter(
        (h) => !(h.emotion === 'neutral' && h.score >= 0.9)
    );

    // Auto-scroll to the right whenever history updates
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
    }, [filtered]);

    return (
        <div className="timeline-section">
            <h3>Emotion Discovery Timeline</h3>
            <div className="timeline-scroll" ref={scrollRef}>
                <div className="timeline-track">
                    {filtered.map((item, index) => (
                        <div key={`${item.time}-${index}`} className="timeline-item">
                            <span className="timeline-emoji" title={`${item.emotion} (${Math.round(item.score * 100)}%)`}>
                                {emotionEmojis[item.emotion] || '🤔'}
                            </span>
                            <span className="timeline-time">
                                {new Date(item.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                        </div>
                    ))}
                    {filtered.length === 0 && (
                        <div className="timeline-placeholder">Waiting for significant emotions...</div>
                    )}
                </div>
            </div>
        </div>
    );
};
