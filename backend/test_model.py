#!/usr/bin/env python3
"""
Test script to verify the YOLOv5 model is working correctly
"""

import torch
import os
import sys

def test_model_loading():
    """Test if the model can be loaded successfully"""
    print("Testing YOLOv5 model loading...")
    
    # Check if model file exists
    model_path = os.path.join(os.path.dirname(__file__), 'model', 'best.pt')
    
    if not os.path.exists(model_path):
        print(f"❌ Model file not found at: {model_path}")
        print("Please ensure the model file exists in backend/model/best.pt")
        return False
    
    print(f"✅ Model file found at: {model_path}")
    
    try:
        # Test device
        device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        print(f"✅ Using device: {device}")
        
        # Test model loading
        model = torch.hub.load('ultralytics/yolov5', 'custom', path=model_path, force_reload=True)
        model.to(device)
        model.eval()
        
        print("✅ Model loaded successfully!")
        print(f"Model classes: {model.names}")
        print(f"Model parameters: {sum(p.numel() for p in model.parameters())}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error loading model: {str(e)}")
        return False

def test_dependencies():
    """Test if all required dependencies are installed"""
    print("Testing dependencies...")
    
    required_packages = [
        'torch',
        'torchvision', 
        'cv2',
        'PIL',
        'numpy',
        'flask',
        'flask_cors'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            if package == 'cv2':
                import cv2
            elif package == 'PIL':
                from PIL import Image
            elif package == 'flask_cors':
                from flask_cors import CORS
            else:
                __import__(package)
            print(f"✅ {package}")
        except ImportError:
            print(f"❌ {package}")
            missing_packages.append(package)
    
    if missing_packages:
        print(f"\nMissing packages: {missing_packages}")
        print("Install them with: pip install -r requirements.txt")
        return False
    
    print("✅ All dependencies are installed!")
    return True

if __name__ == "__main__":
    print("=" * 50)
    print("Hand Detection Model Test")
    print("=" * 50)
    
    # Test dependencies
    deps_ok = test_dependencies()
    print()
    
    # Test model loading
    model_ok = test_model_loading()
    print()
    
    if deps_ok and model_ok:
        print("🎉 All tests passed! The server should work correctly.")
        sys.exit(0)
    else:
        print("❌ Some tests failed. Please fix the issues before running the server.")
        sys.exit(1)
