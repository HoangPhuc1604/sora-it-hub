from typing import Generator, Optional, List, Dict
import torch
import threading
import time
import re
import os
from model_utils import get_model_and_tokenizer, get_streamer
from config import Config
from image_utils import process_image, get_available_image_models
from doc_utils import process_document, get_supported_doc_formats

class ChatEngine:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.conversation_history: List[Dict[str, str]] = []
        self.max_history_length = 10
        self.image_models = get_available_image_models()
        self.doc_formats = get_supported_doc_formats()
        
    def initialize(self):
        if self.model is None:
            print("🚀 Initializing Chat Engine...")
            self.model, self.tokenizer = get_model_and_tokenizer()
            print("✅ Chat Engine ready!")
    
    def add_to_history(self, user_message: str, assistant_message: str):
        self.conversation_history.append({
            "role": "user", 
            "content": user_message
        })
        self.conversation_history.append({
            "role": "assistant", 
            "content": assistant_message
        })
        if len(self.conversation_history) > self.max_history_length * 2:
            self.conversation_history = self.conversation_history[-self.max_history_length * 2:]
    
    def clear_history(self):
        self.conversation_history.clear()
        print("🧹 Conversation history cleared!")
    
    def prepare_messages(self, user_input: str) -> List[Dict[str, str]]:
        messages = self.conversation_history.copy()
        messages.append({"role": "user", "content": user_input})
        return messages
    
    def is_image_query(self, user_input: str) -> bool:
        image_patterns = [
            r'\.(jpg|jpeg|png|gif|bmp|webp)(\s|$)',
            r'^/image',
            r'https?://[^\s]+\.(jpg|jpeg|png|gif|bmp|webp)',
            r'[a-zA-Z]:\\[^\\\s]+\\(?:[^\\\s]+\\)*[^\\\s]+\.(jpg|jpeg|png|gif|bmp|webp)',
            r'/[^\s]+/.*\.(jpg|jpeg|png|gif|bmp|webp)',
        ]
        
        for pattern in image_patterns:
            if re.search(pattern, user_input, re.IGNORECASE):
                return True
        return False
    
    def is_document_query(self, user_input: str) -> bool:
        doc_patterns = [
            r'\.(pdf|doc|docx|txt|rtf)(\s|$)',
            r'^/doc',
        ]
        
        for pattern in doc_patterns:
            if re.search(pattern, user_input, re.IGNORECASE):
                return True
        return False
    
    def extract_image_info(self, user_input: str) -> tuple:
        image_path = None
        question = None
        model_name = None
        
        parts = user_input.split()
        image_extensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
        
        for part in parts:
            if any(part.lower().endswith(ext) for ext in image_extensions):
                image_path = part
                break
        
        if not image_path:
            patterns = [
                r'https?://[^\s]+\.(jpg|jpeg|png|gif|bmp|webp)',
                r'[a-zA-Z]:\\[^\\\s]+\\(?:[^\\\s]+\\)*[^\\\s]+\.(jpg|jpeg|png|gif|bmp|webp)',
            ]
            
            for pattern in patterns:
                match = re.search(pattern, user_input, re.IGNORECASE)
                if match:
                    image_path = match.group(0)
                    break
        
        if not image_path:
            return None, None, None, "❌ Không tìm thấy đường dẫn ảnh hợp lệ"
        
        if not image_path.startswith(('http://', 'https://')):
            image_path = os.path.normpath(image_path)
            
            if not os.path.exists(image_path):
                potential_paths = [
                    image_path,
                    os.path.join(os.getcwd(), image_path),
                    os.path.expanduser(image_path),
                    os.path.abspath(image_path)
                ]
                
                for path in potential_paths:
                    if os.path.exists(path):
                        image_path = path
                        break
                else:
                    return None, None, None, f"❌ File không tồn tại: {image_path}"
        
        remaining_input = user_input.replace(image_path, '').strip()
        
        model_pattern = r'/model:([^\s]+)'
        model_match = re.search(model_pattern, remaining_input, re.IGNORECASE)
        if model_match:
            model_name = model_match.group(1)
            remaining_input = re.sub(model_pattern, '', remaining_input, flags=re.IGNORECASE).strip()
            if model_name not in self.image_models:
                return None, None, None, f"❌ Model không hỗ trợ. Danh sách model: {', '.join(self.image_models[:5])}..."
        
        question = remaining_input if remaining_input else None
        
        return image_path, question, model_name, None
    
    def extract_doc_info(self, user_input: str) -> tuple:
        doc_path = None
        question = None
        
        patterns = [
            r'[a-zA-Z]:\\[^\\\s]+\\(?:[^\\\s]+\\)*[^\\\s]+\.(pdf|doc|docx|txt|rtf)',
            r'/[^\s]+/.*\.(pdf|doc|docx|txt|rtf)',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, user_input, re.IGNORECASE)
            if match:
                doc_path = match.group(0)
                break
        
        if not doc_path:
            for part in user_input.split():
                if any(part.lower().endswith(ext) for ext in self.doc_formats):
                    doc_path = part
                    break
        
        if not doc_path:
            return None, None, "❌ Không tìm thấy đường dẫn tài liệu hợp lệ"
        
        if not os.path.exists(doc_path):
            return None, None, f"❌ File không tồn tại: {doc_path}"
        
        remaining_input = user_input.replace(doc_path, '').strip()
        
        question = remaining_input if remaining_input else None
        
        return doc_path, question, None
    
    def chat_stream(self, user_input: str) -> Generator[str, None, None]:
        if self.is_document_query(user_input):
            doc_path, question, error = self.extract_doc_info(user_input)
            
            if error:
                yield error
                return
                
            try:
                yield f"📄 Đang xử lý tài liệu: {doc_path}\n"
                if question:
                    yield f"❓ Câu hỏi: {question}\n"
                
                yield "⏳ Đang đọc và phân tích..."
                
                result = process_document(doc_path, question)
                
                full_response = f"Tài liệu: {doc_path}\n"
                if question:
                    full_response += f"Câu hỏi: {question}\n"
                full_response += f"Kết quả: {result}"
                
                self.add_to_history(user_input, full_response)
                yield f"\n✅ Kết quả:\n{result}"
                
            except Exception as e:
                error_msg = f"❌ Lỗi xử lý tài liệu: {str(e)}"
                yield error_msg
            return
        
        if self.is_image_query(user_input):
            image_path, question, model_name, error = self.extract_image_info(user_input)
            
            if error:
                yield error
                return
                
            if not image_path:
                yield "❌ Vui lòng cung cấp đường dẫn ảnh hợp lệ (URL hoặc local path)"
                return
                
            try:
                yield f"🖼️ Đang xử lý ảnh: {image_path}\n"
                if model_name:
                    yield f"🔧 Sử dụng model: {model_name}\n"
                if question:
                    yield f"❓ Câu hỏi: {question}\n"
                
                yield "⏳ Đang phân tích..."
                
                result = process_image(image_path, question, model_name)
                
                full_response = f"Ảnh: {image_path}\n"
                if question:
                    full_response += f"Câu hỏi: {question}\n"
                full_response += f"Kết quả: {result}"
                
                self.add_to_history(user_input, full_response)
                yield f"\n✅ Kết quả: {result}"
                
            except Exception as e:
                error_msg = f"❌ Lỗi xử lý ảnh: {str(e)}"
                yield error_msg
            return
        
        self.initialize()
        try:
            messages = self.prepare_messages(user_input)
            inputs = self.tokenizer.apply_chat_template(
                messages,
                add_generation_prompt=True,
                return_tensors="pt"
            ).to(self.model.device)
            streamer = get_streamer()
            generation_kwargs = {
                "input_ids": inputs,
                "max_new_tokens": Config.MAX_NEW_TOKENS,
                "do_sample": Config.DO_SAMPLE,
                "top_k": Config.TOP_K,
                "top_p": Config.TOP_P,
                "temperature": Config.TEMPERATURE,
                "num_return_sequences": Config.NUM_RETURN_SEQUENCES,
                "eos_token_id": self.tokenizer.eos_token_id,
                "pad_token_id": self.tokenizer.eos_token_id,
                "use_cache": Config.USE_CACHE,
            }
            if streamer and Config.ENABLE_STREAMING:
                generation_kwargs["streamer"] = streamer
                generation_thread = threading.Thread(
                    target=self.model.generate,
                    kwargs=generation_kwargs
                )
                generation_thread.start()
                full_response = ""
                for token_text in streamer:
                    if token_text:
                        full_response += token_text
                        yield token_text
                generation_thread.join()
                self.add_to_history(user_input, full_response.strip())
            else:
                with torch.no_grad():
                    outputs = self.model.generate(**generation_kwargs)
                response = self.tokenizer.decode(
                    outputs[0][len(inputs[0]):],
                    skip_special_tokens=True
                )
                self.add_to_history(user_input, response.strip())
                yield response
        except Exception as e:
            error_msg = f"❌ Error during generation: {str(e)}"
            print(error_msg)
            yield error_msg
    
    def chat(self, user_input: str) -> str:
        response_parts = []
        for token in self.chat_stream(user_input):
            response_parts.append(token)
        return "".join(response_parts)
    
    def get_stats(self) -> Dict[str, any]:
        return {
            "history_length": len(self.conversation_history),
            "device": self.model.device if self.model else "Not initialized",
            "model_name": Config.MODEL_NAME,
            "image_models_count": len(self.image_models)
        }

chat_engine = ChatEngine()

def chat_stream(user_input: str) -> Generator[str, None, None]:
    yield from chat_engine.chat_stream(user_input)

def chat(user_input: str) -> str:
    return chat_engine.chat(user_input)

def clear_conversation():
    chat_engine.clear_history()

def get_chat_stats() -> Dict[str, any]:
    return chat_engine.get_stats()

def get_image_models() -> list:
    return get_available_image_models()

def get_doc_formats() -> list:
    return get_supported_doc_formats()