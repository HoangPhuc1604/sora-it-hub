import torch
import os

class Config:
    MODEL_NAME = "deepseek-ai/deepseek-coder-7b-instruct-v1.5"
    MODEL_CACHE_DIR = "./model_cache"
    DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
    USE_QUANTIZATION = True
    QUANTIZATION_CONFIG = {
        "load_in_4bit": True,
        "load_in_8bit": False,
        "bnb_4bit_compute_dtype": torch.float16,
        "bnb_4bit_use_double_quant": True,
        "bnb_4bit_quant_type": "nf4"
    }
    USE_FP16 = True
    TORCH_DTYPE = torch.float16 if USE_FP16 else torch.float32
    MAX_NEW_TOKENS = 2048
    DO_SAMPLE = True
    TOP_K = 50
    TOP_P = 0.95
    TEMPERATURE = 0.7
    NUM_RETURN_SEQUENCES = 1
    ENABLE_STREAMING = True
    STREAM_CHUNK_SIZE = 1
    DISABLE_FLASH_ATTENTION = True
    TORCH_COMPILE = False
    MAX_MEMORY_GB = None
    USE_CACHE = True
    
    # Thêm cấu hình cho model xử lý ảnh
    IMAGE_MODEL_NAME = "microsoft/git-base-coco"
    IMAGE_MODEL_CACHE_DIR = "./image_model_cache"
    IMAGE_COLLECTIONS = [
        "microsoft/git-base-coco",
        "microsoft/git-large-coco",
        "nlpconnect/vit-gpt2-image-captioning",
        "Salesforce/blip-image-captioning-base",
        "Salesforce/blip-image-captioning-large",
        "microsoft/trocr-base-handwritten",
        "microsoft/trocr-large-handwritten",
        "microsoft/trocr-base-printed",
        "microsoft/trocr-large-printed",
        "naver-clova-ix/donut-base",
        "microsoft/beit-base-patch16-224-pt22k-ft22k",
        "openai/clip-vit-base-patch32",
        "google/vit-base-patch16-224",
        "facebook/detr-resnet-50"
    ]
    
    # Thêm cấu hình cho model xử lý tài liệu
    DOC_MODEL_NAME = "bert-base-uncased"
    DOC_MODEL_CACHE_DIR = "./doc_model_cache"
    SUPPORTED_DOC_FORMATS = ['.pdf', '.doc', '.docx', '.txt', '.rtf']
    
    @classmethod
    def setup_environment(cls):
        if cls.DISABLE_FLASH_ATTENTION:
            os.environ["DISABLE_FLASH_ATTENTION"] = "1"
        torch.set_grad_enabled(False)
        if cls.DEVICE == "cuda":
            torch.backends.cudnn.benchmark = True
            torch.backends.cuda.matmul.allow_tf32 = True
            torch.backends.cuda.enable_flash_sdp(True)
            
    @classmethod
    def get_quantization_config(cls):
        if not cls.USE_QUANTIZATION:
            return None
        try:
            from transformers import BitsAndBytesConfig
            if cls.QUANTIZATION_CONFIG["load_in_4bit"]:
                return BitsAndBytesConfig(
                    load_in_4bit=True,
                    bnb_4bit_compute_dtype=cls.QUANTIZATION_CONFIG["bnb_4bit_compute_dtype"],
                    bnb_4bit_use_double_quant=cls.QUANTIZATION_CONFIG["bnb_4bit_use_double_quant"],
                    bnb_4bit_quant_type=cls.QUANTIZATION_CONFIG["bnb_4bit_quant_type"]
                )
            elif cls.QUANTIZATION_CONFIG["load_in_8bit"]:
                return BitsAndBytesConfig(load_in_8bit=True)
        except ImportError:
            print("Warning: bitsandbytes không được cài đặt. Tắt quantization.")
            cls.USE_QUANTIZATION = False
        return None
    
    @classmethod
    def print_config(cls):
        print("=== Chat LLM Configuration ===")
        print(f"Model: {cls.MODEL_NAME}")
        print(f"Device: {cls.DEVICE}")
        print(f"Quantization: {cls.USE_QUANTIZATION}")
        print(f"FP16: {cls.USE_FP16}")
        print(f"Streaming: {cls.ENABLE_STREAMING}")
        print(f"Max tokens: {cls.MAX_NEW_TOKENS}")
        print(f"Image Model: {cls.IMAGE_MODEL_NAME}")
        print(f"Document Model: {cls.DOC_MODEL_NAME}")
        print(f"Available Image Models: {len(cls.IMAGE_COLLECTIONS)}")
        print("==============================")