# Luyện đề JLPT N3: Từ vựng, Ngữ pháp, Đọc hiểu

Web ôn tập và thi thử phần **文字・語彙**, **文法** và **読解** từ 25 đề JLPT N3 (7/2010 → 7/2025): 1.443 câu từ vựng/ngữ pháp và 400 câu đọc hiểu, tất cả có đáp án.

## Tính năng
- **Ôn tập**: chọn dạng bài (đọc kanji, viết kanji, điền từ, từ gần nghĩa, cách dùng từ, ngữ pháp, sắp xếp câu ★, ngữ pháp đoạn văn), chọn đề, xem đáp án ngay sau mỗi câu. Phím tắt 1–4 và Enter.
- **Đọc hiểu theo dạng**: 4 dạng bài trong đề (đoạn ngắn, đoạn vừa, đoạn dài, tìm thông tin) và 7 dạng câu hỏi (hỏi lý do, ý nghĩa phần gạch chân, ý chính/quan điểm tác giả, việc cần làm trong thư/thông báo, điền chỗ trống, chi tiết, tìm thông tin), kèm mẹo làm từng dạng. Bài đọc hiện cạnh câu hỏi; tài liệu của 問題7 hiển thị dạng ảnh để giữ nguyên bảng biểu.
- **Thi thử**: làm nguyên đề cũ hoặc đề tổng hợp ngẫu nhiên đúng cấu trúc đề thật, có phiếu tô đáp án và đồng hồ (30 phút từ vựng, 25 phút ngữ pháp, 45 phút đọc hiểu), chấm điểm theo từng dạng bài và dạng câu hỏi.
- **Dịch và giải thích**: mỗi câu (1.843 câu) có bản dịch đề, dịch 4 đáp án và giải thích ngắn. Câu đọc hiểu có thêm câu căn cứ trong bài (tô sáng ngay trong bài đọc), bản dịch đoạn căn cứ và bảng từ vựng. Bản dịch do AI soạn, nằm trong thư mục `vi/` và chỉ tải khi cần.
- **Sổ câu sai**: tự ghi lại câu làm sai để ôn lại.
- Tiến độ lưu trong trình duyệt (localStorage), không cần đăng nhập.

## Cấu trúc
- `index.html`, `style.css`, `app.js`: web tĩnh, không cần build.
- `data.js`: dữ liệu câu hỏi, trích tự động từ file PDF đề thi và file đáp án.
- `img/`: ảnh tài liệu của phần tìm thông tin (問題7), cắt từ file đề.
- `tools/`: script Python dùng để trích dữ liệu (pdfplumber), có nhận diện gạch chân, ô trống ★ và đoạn văn.

Câu hỏi thuộc bản quyền của The Japan Foundation & JEES, chỉ dùng cho mục đích tự học.
