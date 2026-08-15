# train.py - YOLOv8 setup using current directory

from ultralytics import YOLO
import yaml
import os

# -----------------------------
# Use current working directory
# -----------------------------
cwd = os.getcwd()  # current directory

images_path = os.path.join(cwd, "images")
labels_path = os.path.join(cwd, "labels")
classes_file = os.path.join(cwd, "classes.txt")
dataset_yaml_file = os.path.join(cwd, "dataset.yaml")
runs_dir = os.path.join(cwd, "runs")

# -----------------------------
# Read classes
# -----------------------------
with open(classes_file) as f:
    class_names = [line.strip() for line in f.readlines()]

num_classes = len(class_names)
print(f"Classes: {class_names}")

# -----------------------------
# Create dataset.yaml
# -----------------------------
dataset_yaml = {
    "train": images_path,
    "val": images_path,  # temporary; ideally split train/val
    "nc": num_classes,
    "names": class_names
}

with open(dataset_yaml_file, "w") as f:
    yaml.dump(dataset_yaml, f)

print(f"dataset.yaml created at {dataset_yaml_file}")

# -----------------------------
# Load YOLOv8 model
# -----------------------------
model = YOLO("yolov8n.pt")  # use yolov8s.pt for larger model

# -----------------------------
# Train YOLOv8
# -----------------------------
model.train(
    data=dataset_yaml_file,
    epochs=150,
    imgsz=640,
    batch=3,  # adjust according to your GPU
    project=runs_dir,
    name="SIH",
    exist_ok=True
)

print(f"Training complete. Results saved in {os.path.join(runs_dir, 'SIH')}")