import os
import PyPDF2
import docx
import re
import torch
from transformers import (
    AutoTokenizer, 
    AutoModelForQuestionAnswering,
    pipeline
)
from config import Config
from typing import Optional

class DocumentProcessor:
    def __init__(self):
        self.doc_model = None
        self.doc_tokenizer = None
        self.qa_pipeline = None
        self.device = Config.DEVICE
        
    def load_doc_model(self):
        if self.doc_model is not None:
            return self.doc_model, self.doc_tokenizer
            
        print("🔄 Loading document model...")
        
        try:
            self.doc_tokenizer = AutoTokenizer.from_pretrained(
                Config.DOC_MODEL_NAME,
                cache_dir=Config.DOC_MODEL_CACHE_DIR
            )
            
            self.doc_model = AutoModelForQuestionAnswering.from_pretrained(
                Config.DOC_MODEL_NAME,
                cache_dir=Config.DOC_MODEL_CACHE_DIR,
                torch_dtype=torch.float16 if Config.USE_FP16 else torch.float32
            ).to(self.device)
            
            self.qa_pipeline = pipeline(
                "question-answering",
                model=self.doc_model,
                tokenizer=self.doc_tokenizer,
                device=0 if self.device == "cuda" else -1
            )
            
            self.doc_model.eval()
            print("✅ Document model loaded successfully!")
            
            return self.doc_model, self.doc_tokenizer
            
        except Exception as e:
            print(f"❌ Error loading document model: {e}")
            # Fallback: sử dụng model BERT base cho QA
            print("🔄 Trying fallback model: bert-base-uncased")
            try:
                self.doc_tokenizer = AutoTokenizer.from_pretrained(
                    "bert-base-uncased",
                    cache_dir=Config.DOC_MODEL_CACHE_DIR
                )
                
                self.doc_model = AutoModelForQuestionAnswering.from_pretrained(
                    "bert-base-uncased",
                    cache_dir=Config.DOC_MODEL_CACHE_DIR,
                    torch_dtype=torch.float16 if Config.USE_FP16 else torch.float32
                ).to(self.device)
                
                self.qa_pipeline = pipeline(
                    "question-answering",
                    model=self.doc_model,
                    tokenizer=self.doc_tokenizer,
                    device=0 if self.device == "cuda" else -1
                )
                
                self.doc_model.eval()
                print("✅ Fallback document model loaded successfully!")
                return self.doc_model, self.doc_tokenizer
                
            except Exception as fallback_error:
                print(f"❌ Error loading fallback model: {fallback_error}")
                raise e
    
    def extract_text_from_pdf(self, file_path: str) -> str:
        try:
            text = ""
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                num_pages = len(pdf_reader.pages)
                print(f"📄 PDF có {num_pages} trang")
                
                for i, page in enumerate(pdf_reader.pages):
                    page_text = page.extract_text()
                    if page_text.strip():
                        text += f"--- Trang {i+1} ---\n{page_text}\n\n"
                    else:
                        text += f"--- Trang {i+1} --- [Không có text]\n\n"
            return text
        except Exception as e:
            raise Exception(f"Lỗi đọc PDF: {str(e)}")
    
    def extract_text_from_docx(self, file_path: str) -> str:
        try:
            doc = docx.Document(file_path)
            text = ""
            for i, paragraph in enumerate(doc.paragraphs):
                if paragraph.text.strip():
                    text += f"--- Đoạn {i+1} ---\n{paragraph.text}\n\n"
            return text
        except Exception as e:
            raise Exception(f"Lỗi đọc DOCX: {str(e)}")
    
    def extract_text_from_txt(self, file_path: str) -> str:
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                content = file.read()
                # Chia thành các đoạn
                paragraphs = content.split('\n\n')
                text = ""
                for i, para in enumerate(paragraphs):
                    if para.strip():
                        text += f"--- Đoạn {i+1} ---\n{para}\n\n"
                return text
        except Exception as e:
            raise Exception(f"Lỗi đọc TXT: {str(e)}")
    
    def extract_text_from_file(self, file_path: str) -> str:
        ext = os.path.splitext(file_path)[1].lower()
        
        if ext == '.pdf':
            return self.extract_text_from_pdf(file_path)
        elif ext == '.docx':
            return self.extract_text_from_docx(file_path)
        elif ext in ['.doc', '.rtf']:
            return self.extract_text_from_txt(file_path)
        elif ext == '.txt':
            return self.extract_text_from_txt(file_path)
        else:
            raise Exception(f"Định dạng file không được hỗ trợ: {ext}")
    
    def analyze_document_content(self, document_text: str) -> str:
        """Phân tích và tóm tắt nội dung tài liệu"""
        # Lấy 1000 ký tự đầu để phân tích
        sample_text = document_text[:1000]
        
        # Phát hiện ngôn ngữ (đơn giản)
        vietnamese_keywords = ['của', 'và', 'là', 'trong', 'được', 'có', 'này', 'khi']
        english_keywords = ['the', 'and', 'is', 'in', 'of', 'to', 'a', 'for']
        
        vi_count = sum(1 for word in vietnamese_keywords if word in sample_text.lower())
        en_count = sum(1 for word in english_keywords if word in sample_text.lower())
        
        language = "Tiếng Việt" if vi_count > en_count else "Tiếng Anh"
        
        # Phát hiện loại tài liệu
        doc_type = "Tài liệu thông thường"
        if any(keyword in sample_text.lower() for keyword in ['hợp đồng', 'contract', 'agreement']):
            doc_type = "Hợp đồng"
        elif any(keyword in sample_text.lower() for keyword in ['báo cáo', 'report', 'analysis']):
            doc_type = "Báo cáo"
        elif any(keyword in sample_text.lower() for keyword in ['hướng dẫn', 'manual', 'guide']):
            doc_type = "Hướng dẫn"
        elif any(keyword in sample_text.lower() for keyword in ['bài viết', 'article', 'essay']):
            doc_type = "Bài viết"
        
        # Đếm số từ và đoạn
        word_count = len(document_text.split())
        paragraph_count = document_text.count('--- Đoạn') or document_text.count('--- Trang')
        
        return f"""📊 Phân tích tài liệu:
• Ngôn ngữ: {language}
• Loại tài liệu: {doc_type}
• Số từ: {word_count:,}
• Số đoạn/trang: {paragraph_count}"""

    def answer_question_from_document(self, document_text: str, question: str) -> str:
        """Trả lời câu hỏi dựa trên nội dung tài liệu"""
        try:
            self.load_doc_model()
            
            # Giới hạn độ dài context để tránh lỗi
            max_context_length = 4000
            if len(document_text) > max_context_length:
                # Ưu tiên phần có chứa từ khóa trong câu hỏi
                context = self._find_relevant_context(document_text, question, max_context_length)
            else:
                context = document_text
            
            result = self.qa_pipeline(
                question=question,
                context=context
            )
            
            if result['score'] > 0.1:
                return f"✅ Câu trả lời: {result['answer']}\n🎯 Độ chính xác: {result['score']:.2f}"
            else:
                return "❌ Không tìm thấy câu trả lời phù hợp trong tài liệu"
                
        except Exception as e:
            return f"❌ Lỗi khi trả lời câu hỏi: {str(e)}"
    
    def _find_relevant_context(self, full_text: str, question: str, max_length: int) -> str:
        """Tìm phần context có liên quan đến câu hỏi"""
        # Tìm các đoạn chứa từ khóa trong câu hỏi
        question_keywords = question.lower().split()
        paragraphs = full_text.split('\n\n')
        
        relevant_paragraphs = []
        for para in paragraphs:
            if any(keyword in para.lower() for keyword in question_keywords):
                relevant_paragraphs.append(para)
        
        if relevant_paragraphs:
            # Kết hợp các đoạn có liên quan
            context = '\n\n'.join(relevant_paragraphs)
            if len(context) > max_length:
                return context[:max_length]
            return context
        
        # Nếu không tìm thấy đoạn nào liên quan, lấy phần đầu
        return full_text[:max_length]
    
    def process_document(self, file_path: str, question: Optional[str] = None) -> str:
        try:
            print(f"📖 Đang đọc tài liệu: {os.path.basename(file_path)}")
            document_text = self.extract_text_from_file(file_path)
            
            if not document_text.strip():
                return "❌ Không thể trích xuất text từ tài liệu hoặc tài liệu trống"
            
            if not question:
                # Nếu không có câu hỏi, phân tích và tóm tắt tài liệu
                analysis = self.analyze_document_content(document_text)
                
                # Tóm tắt nội dung chính
                if len(document_text) > 2000:
                    summary = document_text[:1000] + "...\n\n[📝 Tài liệu quá dài, chỉ hiển thị phần đầu. Hãy đặt câu hỏi cụ thể để được trợ giúp chi tiết hơn!]"
                else:
                    summary = document_text
                
                return f"""{analysis}

📄 Nội dung chính:
{summary}"""
            
            # Nếu có câu hỏi, trả lời dựa trên nội dung
            return self.answer_question_from_document(document_text, question)
                
        except Exception as e:
            error_msg = f"❌ Lỗi xử lý tài liệu: {str(e)}"
            print(error_msg)
            return error_msg

document_processor = DocumentProcessor()

def process_document(file_path: str, question: Optional[str] = None) -> str:
    return document_processor.process_document(file_path, question)

def get_supported_doc_formats() -> list:
    return Config.SUPPORTED_DOC_FORMATS