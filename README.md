# Person-Detection-ML-model\
# Person Detection ML Model

A real-time person detection system built with **YOLOv8n** and **OpenCV**. The model detects and localizes people in images, video files, and live webcam streams, drawing bounding boxes around each detected person.

## Features

- Real-time person detection using the YOLOv8n (nano) model for fast inference
- Works with static images, video files, and live webcam feed
- Bounding boxes with confidence scores drawn on detected persons
- Lightweight and easy to run on CPU or GPU

## Tech Stack

- **Python 3**
- **Ultralytics YOLOv8n** – pretrained object detection model
- **OpenCV** – video/image capture and rendering

## Installation

1. Clone the repository
   ```bash
   git clone https://github.com/swaminathan-0803/Person-Detection-ML-model.git
   cd Person-Detection-ML-model
   ```

2. Create a virtual environment (optional but recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate   # On Windows: venv\Scripts\activate
   ```

3. Install dependencies
   ```bash
   pip install ultralytics opencv-python
   ```

## Usage

Run the detection script:
```bash
python detect.py
```

- To use a webcam feed, the script defaults to your system camera (index `0`).
- To run on a video file or image, pass the file path as an argument or edit the source path inside the script, e.g.:
  ```bash
  python detect.py --source path/to/video.mp4
  ```

Detected persons will be highlighted with bounding boxes and confidence scores in the output window.

## How It Works

1. OpenCV captures frames from the input source (webcam/video/image).
2. Each frame is passed to the YOLOv8n model for inference.
3. YOLOv8n outputs bounding boxes for all detected object classes; results are filtered to keep only the **"person"** class.
4. OpenCV draws the bounding boxes and labels back onto the frame for display.

## Project Structure

```
Person-Detection-ML-model/
├── detect.py          # Main detection script
├── requirements.txt   # Python dependencies
└── README.md
```
*(Update this section to match your actual file/folder names.)*

## Requirements

```
ultralytics
opencv-python
```

## Future Improvements

- Add person counting and tracking across frames
- Export results/logs (e.g., timestamps, counts) to a file
- Deploy as a web app or edge device application

## License

This project is open source and available under the [MIT License](LICENSE).
