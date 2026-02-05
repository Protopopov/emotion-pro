import React from 'react';

interface EmotionDisplayProps {
    emotion: string | null;
    score: number | null;
}

export const emotionEmojis: Record<string, string> = {
    neutral: '😐',
    happy: '😄',
    sad: '😢',
    angry: '😠',
    fearful: '😨',
    disgusted: '🤢',
    surprised: '😲',
};

export const EmotionDisplay: React.FC<EmotionDisplayProps> = ({ emotion, score }) => {
    if (!emotion) {
        return <div className="emotion-display">Waiting for face...</div>;
    }

    const emoji = emotionEmojis[emotion] || '🤔';
    const percentage = score ? Math.round(score * 100) : 0;

    return (
        <div className="emotion-display">
            <div className="emoji">{emoji}</div>
            <div className="label">
                {emotion.charAt(0).toUpperCase() + emotion.slice(1)} ({percentage}%)
            </div>
        </div>
    );
};
