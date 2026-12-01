# Landing nhanh (một trang)

Đường gọn cho một landing hoặc trang chủ một trang. Thay cho brand brief, khối kế hoạch thị giác và bảng màn ×
trạng thái của cỡ M; các luật trong [TASTE.md](../TASTE.md) vẫn giữ nguyên. Từ hai trang trở lên thì theo
[website-system.md](website-system.md).

Lý do có đường này: quy trình M đầy đủ quá nặng cho một trang, agent hay cắt bớt và cắt nhầm đúng bước quan
trọng (như bỏ qua playbook ngành). Mười bước dưới đây là phần không được cắt.

1. **Hỏi một lượt rồi chờ:** có ảnh thật không; phong cách lấy từ đâu (mẫu theo [from-reference](from-reference.md),
   một [bộ gu](../foundations/styles/README.md), hay để mình gợi ý); trang gồm những phần nào; nội dung thật hay mẫu.
2. **Mở playbook đúng ngành** trong [`industry-playbooks/references/`](../skills_UIUX/industry-playbooks/SKILL.md)
   (bán hàng: `ecommerce-website.md`, phần mềm: `saas-website.md`, chung: `landing-page.md`). Ghi ra một
   điều playbook đòi mà trang phải có, ví dụ thẻ sản phẩm bán hàng phải dẫn tới trang chi tiết hoặc giỏ hàng.
3. **Tạo khung:** `node scripts/new-project.cjs <thư mục> --kind landing`. Khung kiểu biên tập có sẵn chỗ giữ
   ảnh, menu, form có màn kết quả và ba chuyển động có bản tĩnh. Chỉ giữ phần brief yêu cầu.
4. **Ghi năm dòng vào `DESIGN-NOTES.md`** trước khi dựng: nguồn phong cách (mẫu hoặc bộ gu), một ý tưởng của ngành thành hình
   khối hoặc chuyển động, họ chữ, màu (nền, chữ, một màu nhấn), bo góc.
5. **Đổi `brand.css`** theo năm dòng đó, rồi chạy `python3 design-system/scripts/check-brand.py brand.css`.
6. **Hai hướng cho phần đầu trang:** giữ nguyên phần dưới, đổi hero (thêm class `hero--b` là có hướng thứ
   hai). Hai hướng phải khác cấu trúc, không chỉ khác màu.
7. **Mỗi thứ bấm được dẫn tới chỗ thật.** Chưa có trang đích thì ghi trong ghi chú giao, không để `href="#"`.
8. **Soát một lệnh:** `node scripts/design-check.cjs <trang.html> --kind web`. Lệnh soát nguồn, render ở bốn cỡ
   màn, thương hiệu và bấm thử thật (menu, Back, form có `data-flow-form`, giảm chuyển động).
9. **Mở ảnh** 390 và 1440 px, sáng và tối, đối chiếu TASTE và phong cách đã chọn.
10. **Giao:** ảnh hai hướng, link bản bấm được, lỗi đã soát, điều chưa kiểm (`UNKNOWN`), dữ liệu mẫu và ảnh
    còn thiếu. Phần nhìn ghi `CHƯA DUYỆT`; chủ repo chọn hướng và chấm.
