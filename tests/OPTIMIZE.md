# 🔑 Các yếu tố quan trọng để các mô hình LLMs đạt tốc độ cao (for Windows).

1. Giảm kích thước & tối ưu model
- Dùng quantization (GGUF / GGML, 4–8bit) thay vì FP16/FP32.
- Dùng tensor cores FP16/INT8 của GPU thông qua thư viện bitsandbytes).

2. Inference engine tối ưu
- Dùng llama.cpp (native trên Windows) để giảm overhead Python và tăng tốc độ inference.

3. Giảm overhead Python
- chọn engine native (llama.cpp, exllama) thay vì Transformers thuần, giảm tải cho Python runtime.

4. Tối ưu quá trình sinh tokens
- Streaming generation (token-by-token) qua CLI hoặc API của llama.cpp để trả token ngay mà không chờ hoàn tất cả câu.