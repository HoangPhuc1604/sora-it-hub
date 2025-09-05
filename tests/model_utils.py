from transformers import AutoTokenizer, AutoModelForCausalLM, TextIteratorStreamer
import torch
import gc
from typing import Tuple, Optional
from config import Config

class ModelManager:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.streamer = None
        self.device = Config.DEVICE
        
    def load_model_and_tokenizer(self) -> Tuple[AutoModelForCausalLM, AutoTokenizer]:
        print("🔄 Loading tokenizer...")
        self.tokenizer = AutoTokenizer.from_pretrained(
            Config.MODEL_NAME,
            cache_dir=Config.MODEL_CACHE_DIR,
            trust_remote_code=True
        )
        if self.tokenizer.pad_token is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token
        print("🔄 Loading model với các tối ưu hóa...")
        model_kwargs = {
            "cache_dir": Config.MODEL_CACHE_DIR,
            "trust_remote_code": True,
            "use_cache": Config.USE_CACHE,
        }
        quantization_config = Config.get_quantization_config()
        if quantization_config:
            print("📊 Sử dụng quantization để tiết kiệm VRAM...")
            model_kwargs["quantization_config"] = quantization_config
            model_kwargs["device_map"] = "auto"
        else:
            model_kwargs["torch_dtype"] = Config.TORCH_DTYPE
        try:
            self.model = AutoModelForCausalLM.from_pretrained(
                Config.MODEL_NAME,
                **model_kwargs
            )
            if not quantization_config:
                if Config.DEVICE == "cuda" and torch.cuda.is_available():
                    self.model = self.model.cuda()
                    print(f"🔥 Model moved to {Config.DEVICE}")
                self.model.eval()
            print("✅ Model loaded successfully!")
            self._print_memory_usage()
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            print("💡 Thử giảm quantization hoặc sử dụng CPU...")
            raise e
        return self.model, self.tokenizer
    
    def setup_streamer(self) -> TextIteratorStreamer:
        if Config.ENABLE_STREAMING and self.tokenizer:
            self.streamer = TextIteratorStreamer(
                self.tokenizer,
                skip_prompt=True,
                skip_special_tokens=True,
                timeout=30
            )
            return self.streamer
        return None
    
    def optimize_model(self):
        if self.model is None:
            return
        try:
            if Config.TORCH_COMPILE and hasattr(torch, 'compile'):
                print("🚀 Compiling model với torch.compile...")
                self.model = torch.compile(self.model, mode="reduce-overhead")
            # Bỏ qua BetterTransformer vì transformers>=4.36 đã hỗ trợ SDPA
            print("⚡ Using native scaled_dot_product_attention from PyTorch.")
        except Exception as e:
            print(f"⚠️ Warning: Không thể áp dụng một số tối ưu hóa: {e}")
    
    def cleanup_memory(self):
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            print("� Marques Cleaned up GPU memory")
    
    def _print_memory_usage(self):
        if torch.cuda.is_available():
            allocated = torch.cuda.memory_allocated() / 1024**3
            cached = torch.cuda.memory_reserved() / 1024**3
            print(f"🎯 GPU Memory - Allocated: {allocated:.2f}GB, Cached: {cached:.2f}GB")
        import psutil
        ram_usage = psutil.Process().memory_info().rss / 1024**3
        print(f"🎯 RAM Usage: {ram_usage:.2f}GB")

model_manager = ModelManager()

def get_model_and_tokenizer() -> Tuple[AutoModelForCausalLM, AutoTokenizer]:
    if model_manager.model is None or model_manager.tokenizer is None:
        Config.setup_environment()
        Config.print_config()
        model_manager.load_model_and_tokenizer()
        model_manager.optimize_model()
        model_manager.setup_streamer()
    return model_manager.model, model_manager.tokenizer

def get_streamer() -> Optional[TextIteratorStreamer]:
    return model_manager.streamer

def cleanup_resources():
    model_manager.cleanup_memory()