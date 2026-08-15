from flask import Flask, Response, jsonify, request
from flask_cors import CORS
from ultralytics import YOLO
import cv2
import logging
import os
import time
import atexit

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000"],
        "methods": ["GET", "POST"],
        "allow_headers": ["Content-Type"]
    }
})

class PeopleDetectionServer:
    def __init__(self):
        self.setup_model()
        self.setup_camera()
        self.setup_detection_params()
        
    def setup_model(self):
        """Load YOLOv8 model for person detection"""
        try:
            self.model = YOLO('yolov8n.pt')
            logger.info("Loaded YOLOv8n model for person detection")
        except Exception as e:
            logger.error(f"Failed to load model: {e}")
            raise
    
    def setup_camera(self):
        """Initialize camera"""
        self.cap = cv2.VideoCapture(0)
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        self.detection_active = False
        
        if not self.cap.isOpened():
            raise RuntimeError("Failed to open camera")
    
    def setup_detection_params(self):
        """Initialize detection parameters"""
        self.confidence_threshold = 0.5
        self.last_detection_time = time.time()
        self.fps = 0
        self.person_count = 0
    
    def detect_people(self, frame):
        """Detect people in frame using YOLOv8"""
        results = self.model(frame, conf=self.confidence_threshold, classes=[0])  # class 0 is person
        self.person_count = len(results[0].boxes)
        return results[0]
    
    def calculate_fps(self):
        """Calculate FPS"""
        current_time = time.time()
        self.fps = 1 / (current_time - self.last_detection_time)
        self.last_detection_time = current_time
    
    def generate_frames(self):
        """Generate video frames with detections"""
        while True:
            success, frame = self.cap.read()
            if not success:
                break
                
            if self.detection_active:
                try:
                    results = self.detect_people(frame)
                    self.calculate_fps()
                    
                    # Draw detections
                    for box in results.boxes:
                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                        cv2.putText(frame, f"Person: {box.conf[0]:.2f}", 
                                  (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
                    
                    # Add stats overlay
                    cv2.putText(frame, f"People: {self.person_count}", (10, 30), 
                              cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                    cv2.putText(frame, f"FPS: {self.fps:.1f}", (10, 70), 
                              cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                except Exception as e:
                    logger.error(f"Detection error: {e}")
            
            ret, buffer = cv2.imencode('.jpg', frame)
            frame = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
    
    def cleanup(self):
        """Release resources"""
        if self.cap and self.cap.isOpened():
            self.cap.release()

# Initialize detector
try:
    detector = PeopleDetectionServer()
    logger.info("🚀 People Detection Server initialized successfully")
except Exception as e:
    logger.error(f"❌ Failed to initialize server: {e}")
    detector = None

@app.route('/api/test')
def test():
    """Test endpoint for frontend connectivity"""
    return jsonify({'message': 'Backend is working!'})

@app.route('/video_feed')
def video_feed():
    """Video streaming endpoint"""
    if not detector:
        return jsonify({'error': 'Detector not available'}), 503
    return Response(detector.generate_frames(),
                   mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/start_detection', methods=['POST'])
def start_detection():
    """Start people detection"""
    if not detector:
        return jsonify({'error': 'Detector not available'}), 503
    detector.detection_active = True
    return jsonify({'status': 'Detection started'})

@app.route('/stop_detection', methods=['POST'])
def stop_detection():
    """Stop people detection"""
    if not detector:
        return jsonify({'error': 'Detector not available'}), 503
    detector.detection_active = False
    return jsonify({'status': 'Detection stopped'})

@app.route('/get_detections')
def get_detections():
    """Get current detection results"""
    if not detector:
        return jsonify({'error': 'Detector not available'}), 503
    return jsonify({
        'count': detector.person_count,
        'fps': round(detector.fps, 1)
    })

# Register cleanup
atexit.register(lambda: detector.cleanup() if detector else None)

if __name__ == '__main__':
    if detector is None:
        exit(1)
    app.run(host='0.0.0.0', port=5000, debug=True)