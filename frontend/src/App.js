import React, { useState, useEffect, useRef, useCallback } from 'react';
import { apiCall } from './utils/api';
import './App.css';

const HandDetectionApp = () => {
  // State management
  const [isDetecting, setIsDetecting] = useState(false);
  const [handCount, setHandCount] = useState(0);
  const [confidence, setConfidence] = useState(0.5);
  const [detections, setDetections] = useState([]);
  const [modelInfo, setModelInfo] = useState({ loaded: false, type: 'Loading...' });
  const [notifications, setNotifications] = useState([]);
  const [connectionError, setConnectionError] = useState(false);
  const [stats, setStats] = useState({ count: 0, fps: 0 });
  const [error, setError] = useState(null);
  
  // Refs
  const videoRef = useRef(null);
  const intervalRef = useRef(null);
  
  // API base URL - change this to match your Flask server
  const API_BASE = 'http://localhost:5000';

  // Notification system
  const showNotification = useCallback((message, type = 'info') => {
    const id = Date.now();
    const notification = { id, message, type };
    
    setNotifications(prev => [...prev, notification]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  }, []);

  // API calls
  const apiCall = useCallback(async (endpoint, options = {}) => {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API call failed for ${endpoint}:`, error);
      setConnectionError(true);
      showNotification(`Connection error: ${error.message}`, 'error');
      throw error;
    }
  }, [showNotification]);

  // Load model information
  useEffect(() => {
    const loadModelInfo = async () => {
      try {
        const data = await apiCall('/model_info');
        setModelInfo({
          loaded: data.model_loaded,
          type: data.classes.includes('HAND') ? 'Custom HAND Model' : 'Default YOLOv8',
          classes: data.classes,
          cameraActive: data.camera_active
        });
        setConnectionError(false);
      } catch (error) {
        setModelInfo({ loaded: false, type: 'Connection Error' });
      }
    };
    
    loadModelInfo();
  }, [apiCall]);

  // Detection loop
  useEffect(() => {
    if (isDetecting) {
      intervalRef.current = setInterval(async () => {
        try {
          const data = await apiCall('/get_detections');
          setHandCount(data.count);
          setDetections(data.detections);
          setConnectionError(false);
        } catch (error) {
          // Error already handled in apiCall
        }
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isDetecting, apiCall]);

  // Test backend connectivity
  useEffect(() => {
    apiCall('/api/test')
      .then(data => console.log('Backend connected:', data))
      .catch(err => setError('Failed to connect to backend'));
  }, []);

  const toggleDetection = async () => {
    try {
      const endpoint = isDetecting ? '/stop_detection' : '/start_detection';
      await apiCall(endpoint, { method: 'POST' });
      setIsDetecting(!isDetecting);
    } catch (err) {
      setError('Failed to toggle detection');
    }
  };

  // Control functions
  const startDetection = async () => {
    try {
      const data = await apiCall('/start_detection', { method: 'POST' });
      if (data.status === 'started') {
        setIsDetecting(true);
        showNotification('Hand detection started!', 'success');
      }
    } catch (error) {
      showNotification('Failed to start detection', 'error');
    }
  };

  const stopDetection = async () => {
    try {
      const data = await apiCall('/stop_detection', { method: 'POST' });
      if (data.status === 'stopped') {
        setIsDetecting(false);
        setDetections([]);
        setHandCount(0);
        showNotification('Hand detection stopped!', 'info');
      }
    } catch (error) {
      showNotification('Failed to stop detection', 'error');
    }
  };

  const updateConfidence = async (newConfidence) => {
    try {
      const data = await apiCall('/set_confidence', {
        method: 'POST',
        body: JSON.stringify({ confidence: parseFloat(newConfidence) })
      });
      
      if (data.status === 'success') {
        setConfidence(data.confidence);
        showNotification(`Confidence updated to ${data.confidence.toFixed(2)}`, 'info');
      }
    } catch (error) {
      showNotification('Failed to update confidence', 'error');
    }
  };

  // Notification component
  const NotificationContainer = () => (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map(notification => (
        <div
          key={notification.id}
          className={`px-6 py-3 rounded-lg shadow-lg text-white font-medium transform transition-all duration-300 ${
            notification.type === 'success' ? 'bg-green-600' :
            notification.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
          } animate-slide-in`}
        >
          {notification.message}
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 min-h-screen text-white">
      <NotificationContainer />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            🤚 Hand Detection System
          </h1>
          <p className="text-xl text-gray-300">Real-time AI-powered hand detection using YOLOv8</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Video Feed */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">Live Video Feed</h2>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    isDetecting ? 'bg-green-500 animate-pulse' : 'bg-red-500 animate-pulse'
                  }`}></div>
                  <span className={`text-sm font-medium ${
                    isDetecting ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {isDetecting ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              
              <div className="relative overflow-hidden rounded-lg bg-gray-900">
                {connectionError ? (
                  <div className="aspect-video flex items-center justify-center bg-gray-800 rounded-lg">
                    <div className="text-center">
                      <div className="text-6xl mb-4">📷</div>
                      <p className="text-lg text-gray-400">Camera connection error</p>
                      <p className="text-sm text-gray-500">Check server connection</p>
                    </div>
                  </div>
                ) : (
                  <img
                    ref={videoRef}
                    src={`${API_BASE}/video_feed`}
                    alt="Video Feed"
                    className="w-full h-auto border-2 border-gray-600 rounded-lg"
                    onError={() => setConnectionError(true)}
                    onLoad={() => setConnectionError(false)}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="space-y-6">
            {/* Detection Controls */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                🎮 Detection Controls
              </h3>
              
              <div className="space-y-4">
                <button
                  onClick={startDetection}
                  disabled={isDetecting}
                  className={`w-full font-bold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg ${
                    isDetecting 
                      ? 'bg-gray-600 cursor-not-allowed' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  ▶️ Start Detection
                </button>
                
                <button
                  onClick={stopDetection}
                  disabled={!isDetecting}
                  className={`w-full font-bold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg ${
                    !isDetecting 
                      ? 'bg-gray-600 cursor-not-allowed' 
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  ⏹️ Stop Detection
                </button>
              </div>
            </div>

            {/* Confidence Settings */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                ⚙️ Settings
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Confidence Threshold: 
                    <span className="text-blue-400 font-bold ml-1">
                      {confidence.toFixed(2)}
                    </span>
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="0.9"
                    step="0.05"
                    value={confidence}
                    onChange={(e) => updateConfidence(e.target.value)}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
              </div>
            </div>

            {/* Detection Stats */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                📊 Detection Stats
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Hands Detected:</span>
                  <span className="text-2xl font-bold text-green-400">{handCount}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Status:</span>
                  <span className={`font-medium ${
                    isDetecting ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {isDetecting ? 'Active' : 'Stopped'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Model:</span>
                  <span className={`text-sm ${
                    modelInfo.loaded ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {modelInfo.type}
                  </span>
                </div>
              </div>
            </div>

            {/* Hand Information */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4 flex items-center">
                👋 Hand Information
              </h3>
              
              <div className="space-y-2 text-sm max-h-64 overflow-y-auto">
                {detections.length === 0 ? (
                  <p className="text-gray-400 text-center">No hands detected</p>
                ) : (
                  detections.map((detection, index) => {
                    const [x1, y1, x2, y2] = detection.bbox;
                    const width = x2 - x1;
                    const height = y2 - y1;
                    const [centerX, centerY] = detection.center;
                    
                    return (
                      <div
                        key={index}
                        className="bg-gray-800 rounded p-3 mb-2 border-l-4 border-green-400"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-green-400">
                            Hand {index + 1}
                          </span>
                          <span className="text-xs bg-green-600 px-2 py-1 rounded">
                            {(detection.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="text-xs text-gray-300 space-y-1">
                          <div>Position: ({centerX}, {centerY})</div>
                          <div>Size: {width}×{height}</div>
                          <div>Class: {detection.class}</div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        .slider {
          background: #374151;
        }
        
        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #1e40af;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #1e40af;
          box-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }
        
        .slider:hover::-webkit-slider-thumb {
          background: #2563eb;
          transform: scale(1.1);
        }
        
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default HandDetectionApp;