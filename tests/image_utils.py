import torch
from PIL import Image
import requests
from io import BytesIO
import os
import re
from transformers import (
    AutoProcessor, 
    AutoModelForCausalLM,
    AutoModelForVision2Seq,
    BlipProcessor, 
    BlipForConditionalGeneration,
    VisionEncoderDecoderModel,
    TrOCRProcessor
)
from config import Config
from typing import Optional, Tuple

class ImageProcessor:
    def __init__(self):
        self.image_model = None
        self.image_processor = None
        self.device = Config.DEVICE
        self.current_model_name = None
        
    def load_image_model(self, model_name: Optional[str] = None):
        if model_name is None:
            model_name = Config.IMAGE_MODEL_NAME
            
        if self.current_model_name == model_name and self.image_model is not None:
            return self.image_model, self.image_processor
            
        print(f"🔄 Loading image model: {model_name}")
        
        try:
            if self.image_model is not None:
                del self.image_model
                del self.image_processor
                torch.cuda.empty_cache()
                
            if "git" in model_name:
                self.image_processor = AutoProcessor.from_pretrained(
                    model_name, 
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR
                )
                self.image_model = AutoModelForCausalLM.from_pretrained(
                    model_name,
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR,
                    torch_dtype=torch.float16 if Config.USE_FP16 else torch.float32
                ).to(self.device)
                
            elif "blip" in model_name:
                self.image_processor = BlipProcessor.from_pretrained(
                    model_name, 
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR
                )
                self.image_model = BlipForConditionalGeneration.from_pretrained(
                    model_name,
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR,
                    torch_dtype=torch.float16 if Config.USE_FP16 else torch.float32
                ).to(self.device)
                
            elif "trocr" in model_name:
                self.image_processor = TrOCRProcessor.from_pretrained(
                    model_name, 
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR
                )
                self.image_model = VisionEncoderDecoderModel.from_pretrained(
                    model_name,
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR,
                    torch_dtype=torch.float16 if Config.USE_FP16 else torch.float32
                ).to(self.device)
                
            else:
                self.image_processor = AutoProcessor.from_pretrained(
                    model_name, 
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR
                )
                self.image_model = AutoModelForVision2Seq.from_pretrained(
                    model_name,
                    cache_dir=Config.IMAGE_MODEL_CACHE_DIR,
                    torch_dtype=torch.float16 if Config.USE_FP16 else torch.float32
                ).to(self.device)
                
            self.image_model.eval()
            self.current_model_name = model_name
            print(f"✅ Image model {model_name} loaded successfully!")
            
            return self.image_model, self.image_processor
            
        except Exception as e:
            print(f"❌ Error loading image model {model_name}: {e}")
            if model_name != Config.IMAGE_MODEL_NAME:
                print("🔄 Falling back to default image model")
                return self.load_image_model(Config.IMAGE_MODEL_NAME)
            raise e
    
    def process_image(self, image_path: str, question: Optional[str] = None, model_name: Optional[str] = None) -> str:
        try:
            model, processor = self.load_image_model(model_name)
            
            if image_path.startswith(('http://', 'https://')):
                response = requests.get(image_path)
                image = Image.open(BytesIO(response.content)).convert('RGB')
            else:
                image = Image.open(image_path).convert('RGB')
                
            if question:
                vietnamese_to_english = {
                    "đây là ảnh gì": "what is in this image",
                    "ảnh này là gì": "what is this image",
                    "mô tả ảnh này": "describe this image",
                    "có gì trong ảnh": "what can you see in this image",
                    "nhận diện ảnh": "identify this image",
                    "ảnh gì": "what image is this",
                    "day la anh gi": "what is in this image",
                    "anh nay la gi": "what is this image",
                    "mo ta anh nay": "describe this image",
                    "co gi trong anh": "what can you see in this image",
                    "nhan dien anh": "identify this image",
                    "anh gi": "what image is this"
                }
                
                normalized_question = question.lower().strip()
                english_question = vietnamese_to_english.get(normalized_question, question)
            else:
                english_question = "describe this image"
                
            if "git" in self.current_model_name:
                inputs = processor(images=image, text=english_question, return_tensors="pt").to(self.device)
                generated_ids = model.generate(**inputs, max_length=50)
                result = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
                
            elif "blip" in self.current_model_name:
                inputs = processor(image, english_question, return_tensors="pt").to(self.device)
                generated_ids = model.generate(**inputs, max_length=50)
                result = processor.decode(generated_ids[0], skip_special_tokens=True)
                
            elif "trocr" in self.current_model_name:
                pixel_values = processor(images=image, return_tensors="pt").pixel_values.to(self.device)
                generated_ids = model.generate(pixel_values, max_length=50)
                result = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
                
            else:
                inputs = processor(images=image, text=english_question, return_tensors="pt").to(self.device)
                generated_ids = model.generate(**inputs, max_length=50)
                result = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
                
            return result
            
        except Exception as e:
            error_msg = f"❌ Error processing image: {str(e)}"
            print(error_msg)
            return error_msg
    
    def get_available_models(self) -> list:
        return Config.IMAGE_COLLECTIONS

image_processor = ImageProcessor()

def process_image(image_path: str, question: Optional[str] = None, model_name: Optional[str] = None) -> str:
    return image_processor.process_image(image_path, question, model_name)

def get_available_image_models() -> list:
    return image_processor.get_available_models()