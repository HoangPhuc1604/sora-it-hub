#!/usr/bin/env python3
import sys
import signal
from typing import Optional
from chat_engine import chat_stream, clear_conversation, get_chat_stats
from model_utils import cleanup_resources
from config import Config

class ChatInterface:
    def __init__(self):
        self.running = True
        self.setup_signal_handlers()
    
    def setup_signal_handlers(self):
        def signal_handler(sig, frame):
            print("\n\n🛑 Shutting down gracefully...")
            self.cleanup_and_exit()
        signal.signal(signal.SIGINT, signal_handler)
        if hasattr(signal, 'SIGTERM'):
            signal.signal(signal.SIGTERM, signal_handler)
    
    def print_welcome(self):
        print("🤖 ============================================")
        print("    🚀 Fast LLM Chat Interface")
        print("    📝 Optimized for Windows Performance")
        print("============================================")
        print()
        Config.print_config()
        print()
        print("💡 Commands:")
        print("   /clear  - Clear conversation history")
        print("   /stats  - Show statistics")
        print("   /help   - Show this help")
        print("   exit    - Quit the program")
        print()
        print("🎯 Ready to chat! (Loading model on first message...)")
        print("=" * 48)
        print()
    
    def print_help(self):
        print("\n📖 Help:")
        print("  - Gõ tin nhắn bình thường để chat với AI")
        print("  - AI sẽ trả lời theo từng token (streaming)")
        print("  - /clear: Xóa lịch sử hội thoại")
        print("  - /stats: Xem thống kê hệ thống")
        print("  - exit, quit, q: Thoát chương trình")
        print()
    
    def handle_command(self, user_input: str) -> bool:
        command = user_input.lower().strip()
        if command == "/clear":
            clear_conversation()
            return True
        elif command == "/stats":
            self.print_stats()
            return True
        elif command == "/help":
            self.print_help()
            return True
        elif command in ["exit", "quit", "q"]:
            self.running = False
            return True
        return False
    
    def print_stats(self):
        stats = get_chat_stats()
        print("\n📊 System Statistics:")
        print(f"  Model: {stats['model_name']}")
        print(f"  Device: {stats['device']}")
        print(f"  History Length: {stats['history_length']} messages")
        print(f"  Streaming: {Config.ENABLE_STREAMING}")
        print(f"  Quantization: {Config.USE_QUANTIZATION}")
        print()
    
    def format_streaming_response(self, response_generator):
        print("🤖 Assistant: ", end="", flush=True)
        full_response = ""
        try:
            for token in response_generator:
                if token and not token.isspace() or (token.isspace() and full_response):
                    print(token, end="", flush=True)
                    full_response += token
        except KeyboardInterrupt:
            print("\n⏹️ Generation interrupted by user")
            return full_response
        except Exception as e:
            print(f"\n❌ Error: {e}")
            return full_response
        print()
        return full_response
    
    def get_user_input(self) -> Optional[str]:
        try:
            return input("👤 You: ").strip()
        except (KeyboardInterrupt, EOFError):
            print("\n")
            self.running = False
            return None
        except Exception as e:
            print(f"❌ Input error: {e}")
            return None
    
    def run(self):
        self.print_welcome()
        while self.running:
            user_input = self.get_user_input()
            if not user_input:
                continue
            if self.handle_command(user_input):
                continue
            try:
                response_generator = chat_stream(user_input)
                self.format_streaming_response(response_generator)
                print()
            except Exception as e:
                print(f"❌ Chat error: {e}")
                print("💡 Thử lại hoặc gõ /help để xem hướng dẫn")
                print()
        self.cleanup_and_exit()
    
    def cleanup_and_exit(self):
        print("🧹 Cleaning up resources...")
        cleanup_resources()
        print("👋 Goodbye!")
        sys.exit(0)

def main():
    try:
        chat_interface = ChatInterface()
        chat_interface.run()
    except KeyboardInterrupt:
        print("\n👋 Goodbye!")
    except Exception as e:
        print(f"❌ Fatal error: {e}")
        cleanup_resources()
        sys.exit(1)

if __name__ == "__main__":
    main()