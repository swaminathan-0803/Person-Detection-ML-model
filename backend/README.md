# Hand Detection Server

A Flask server that uses YOLOv5 for real-time hand detection and gesture recognition.

## Features

- **YOLOv5 Hand Detection**: Uses a custom trained model (`best.pt`) for accurate hand detection
- **Gesture Classification**: Basic gesture recognition (open hand, fist, etc.)
- **REST API**: Clean API endpoints for integration with frontend
- **Real-time Processing**: Fast inference with GPU support
- **CORS Enabled**: Ready for web frontend integration

## Installation

1. **Install Python Dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Place Your Model File**:
   - Ensure your trained YOLOv5 model is placed at: `backend/model/best.pt`
   - The model should be trained for hand detection

3. **Test the Setup**:
   ```bash
   python test_model.py
   ```

## Usage

1. **Start the Server**:
   ```bash
   python server.py
   ```

2. **Server Endpoints**:
   - `GET /health` - Health check
   - `POST /detect` - Detect hands in image
   - `POST /gesture` - Handle gesture data (compatible with frontend)
   - `GET /gestures` - Get gesture history
   - `POST /clear` - Clear gesture history
   - `GET /model/info` - Get model information

## API Usage Examples

### Health Check
```bash
curl http://localhost:5000/health
```

### Detect Hands in Image
```bash
curl -X POST http://localhost:5000/detect \
  -H "Content-Type: application/json" \
  -d '{"image": "base64_encoded_image_data"}'
```

### Send Gesture Data
```bash
curl -X POST http://localhost:5000/gesture \
  -H "Content-Type: application/json" \
  -d '{"gesture": "open", "confidence": 0.95, "timestamp": "2024-01-01T00:00:00Z"}'
```

## Model Requirements

- **Format**: YOLOv5 PyTorch model (`.pt` file)
- **Classes**: Should detect hands (class 0 or custom class)
- **Input**: RGB images
- **Output**: Bounding boxes with confidence scores

## Configuration

The server automatically detects:
- **Device**: GPU if available, otherwise CPU
- **Confidence Threshold**: 0.5 (adjustable in code)
- **Model Path**: `backend/model/best.pt`

## Troubleshooting

1. **Model Not Found**: Ensure `best.pt` is in `backend/model/` directory
2. **CUDA Errors**: Install PyTorch with CUDA support or use CPU
3. **Import Errors**: Run `pip install -r requirements.txt`
4. **Memory Issues**: Reduce batch size or use CPU

## Integration with Frontend

This server is designed to work with the React frontend. The frontend sends gesture data to `/gesture` endpoint and can optionally send images to `/detect` for real-time hand detection.

## Performance

- **GPU**: ~30-60 FPS (depending on GPU)
- **CPU**: ~5-15 FPS (depending on CPU)
- **Memory**: ~2-4GB RAM usage
- **Model Size**: Depends on your trained model
