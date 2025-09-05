from typing import Generator, Optional, List, Dict
import torch
import threading
import time
from model_utils import get_model_and_tokenizer, get_streamer
from config import Config

class ChatEngine:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.conversation_history: List[Dict[str, str]] = []
        self.max_history_length = 10
        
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
    
    def chat_stream(self, user_input: str) -> Generator[str, None, None]:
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
            "model_name": Config.MODEL_NAME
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