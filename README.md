# Luyện đề JLPT N3: Từ vựng & Ngữ pháp

Web ôn tập và thi thử phần **文字・語彙** và **文法** từ 25 đề JLPT N3 (7/2010 → 7/2025), tổng cộng 1.443 câu có đáp án.

## Tính năng
- **Ôn tập**: chọn dạng bài (đọc kanji, viết kanji, điền từ, từ gần nghĩa, cách dùng từ, ngữ pháp, sắp xếp câu ★, ngữ pháp đoạn văn), chọn đề, xem đáp án ngay sau mỗi câu. Phím tắt 1–4 và Enter.
- **Thi thử**: làm nguyên đề cũ hoặc đề tổng hợp ngẫu nhiên đúng cấu trúc đề thật, có phiếu tô đáp án và đồng hồ (30 phút từ vựng + 25 phút ngữ pháp), chấm điểm theo từng dạng.
- **Sổ câu sai**: tự ghi lại câu làm sai để ôn lại.
- Tiến độ lưu trong trình duyệt (localStorage), không cần đăng nhập.

## Cấu trúc
- `index.html`, `style.css`, `app.js`: web tĩnh, không cần build.
- `data.js`: dữ liệu câu hỏi, trích tự động từ file PDF đề thi và file đáp án.
- `tools/`: script Python dùng để trích dữ liệu (pdfplumber), có nhận diện gạch chân, ô trống ★ và đoạn văn.

Câu hỏi thuộc bản quyền của The Japan Foundation & JEES, chỉ dùng cho mục đích tự học.
