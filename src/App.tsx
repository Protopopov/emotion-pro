import { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { VideoFeed } from './components/VideoFeed';
import { EmotionDisplay } from './components/EmotionDisplay';
import { EmotionTimeline } from './components/EmotionTimeline';
import './App.css';
import './components/EmotionTimeline.css';

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [detectedEmotion, setDetectedEmotion] = useState<string | null>(null);
  const [detectionScore, setDetectionScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ time: number; emotion: string; score: number }>>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [hasAgreed, setHasAgreed] = useState(false);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setIsModelLoaded(true);
        if (hasAgreed) {
          startVideo();
        }
      } catch (err) {
        console.error("Failed to load models", err);
        setError("Failed to load AI models");
      }
    };
    loadModels();
  }, []);

  const startVideo = () => {
    navigator.mediaDevices
      .getUserMedia({ video: {} })
      .then((stream) => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch((err) => {
        console.error("Error accessing webcam", err);
        setError("Could not access webcam");
      });
  };

  const handleAgree = () => {
    setHasAgreed(true);
    startVideo();
  };

  useEffect(() => {
    let interval: any;
    if (isModelLoaded && !isPaused && videoRef.current) {
      interval = setInterval(async () => {
        if (videoRef.current && videoRef.current.readyState === 4) {
          const detections = await faceapi
            .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()
            .withFaceExpressions();

          if (detections.length > 0) {
            const expressions = detections[0].expressions;
            const sorted = expressions.asSortedArray();
            const highest = sorted[0];

            setDetectedEmotion(highest.expression);
            setDetectionScore(highest.probability);
            if (!(highest.expression === 'neutral' && highest.probability >= 0.9)) {
              setHistory((prev) => [...prev, { time: Date.now(), emotion: highest.expression, score: highest.probability }]);
            }
          }
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isModelLoaded, isPaused]);

  const handleVideoPlay = () => {
    // Logic moved to useEffect
  };

  return (
    <div className="App">
      <h1>Emotion Recognizer</h1>
      {!hasAgreed && (
        <div className="disclaimer-overlay">
          <div className="disclaimer-modal">
            <h2>Safety & Privacy Notice</h2>
            <p>
              This application is for <strong>entertainment purposes only</strong>.
            </p>
            <p>
              <strong>Your privacy is important:</strong> All processing is done locally
              in your browser. Your video data is <strong>never</strong> recorded, stored,
              or uploaded to any server.
            </p>
            <button onClick={handleAgree} className="agree-btn">
              I Understand & Start
            </button>
          </div>
        </div>
      )}

      {error && <div className="error">{error}</div>}
      {!isModelLoaded && !error && <div className="loading">Loading AI Models...</div>}

      {hasAgreed && (
        <>
          <div className="controls">
            <button onClick={() => setIsPaused(!isPaused)} className="pause-btn">
              {isPaused ? 'Resume Recognition' : 'Pause Recognition'}
            </button>
          </div>

          <div className="main-content">
            <VideoFeed ref={videoRef} onVideoPlay={handleVideoPlay} />
            <EmotionDisplay emotion={detectedEmotion} score={detectionScore} />
            <EmotionTimeline history={history} />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
