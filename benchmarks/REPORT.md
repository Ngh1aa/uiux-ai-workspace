# Kết quả bộ đề chuẩn

Sinh tự động bởi `python3 benchmarks/report.py`. Không sửa tay.
Generator SHA256: `259fd0ad774e91a2e4a751cd1514788929367f5a4a7220dc1662ca3ca967f638`.

Bảng chỉ đếm lỗi, không chấm điểm và không nói bài nào đẹp: đẹp hay xấu do chủ repo xem ảnh quyết định.
*Hard fail* theo [quality-bar-rubric](../skills_UIUX/design-critique-and-rationale/references/quality-bar-rubric.md). *Không thấy lỗi* nghĩa là checker của lần chạy đó không thấy, theo luật tại thời điểm chạy.
Cột *Soát* là lỗi/cảnh báo render; lượt mới kiểm 390/1024/1280/1440px sáng/tối và reflow 320px. Đề 04 thêm layout strict.
Lượt sửa tiếp đo khả năng cải tiến mẫu có sẵn; chỉ lượt làm mới mới dùng để đánh giá chất lượng bản đầu.
Review độc lập lượt mới gắn với packet/ảnh có hash; agent độc lập vẫn là heuristic, không phải người dùng thật.

| Lần chạy | Kiểu lượt | Review độc lập | Đề | Cỡ | Lỗi soát | Cảnh báo | Luồng | Hard fail | Kết quả |
|---|---|---|---|---|---|---|---|---|---|
| 2026-10-24-v1 | Chưa rõ | Không | 01-landing | M | 0 | 0 | UNKNOWN | 0 | UNKNOWN |
| 2026-10-24-v1 | Chưa rõ | Không | 02-app | L | 0 | 0 | UNKNOWN | 0 | UNKNOWN |
| 2026-10-24-v1 | Chưa rõ | Không | 03-dashboard | M | 0 | 0 | UNKNOWN | 1 | Còn lỗi |
| 2026-10-24-v2 | Sửa tiếp | Không | 01-landing | M | 0 | 0 | UNKNOWN | 0 | UNKNOWN |
| 2026-10-24-v2 | Sửa tiếp | Không | 02-app | L | 0 | 0 | UNKNOWN | 0 | UNKNOWN |
| 2026-10-24-v2 | Sửa tiếp | Không | 03-dashboard | M | 0 | 0 | UNKNOWN | 0 | UNKNOWN |
| 2026-10-29-fresh | Làm mới | Có | 01-landing | M | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-fresh | Làm mới | Có | 02-app | L | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-fresh | Làm mới | Có | 03-dashboard | M | 0 | 2 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-fresh | Làm mới | Có | 04-multi-role | L | 0 | 18 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-fresh | Làm mới | Có | 05-native | L | 0 | 0 | PASS | 0 | Không thấy lỗi (browser) |
| 2026-10-29-iterative-repair | Sửa tiếp | Có | 01-landing | M | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-iterative-repair | Sửa tiếp | Có | 02-app | L | 0 | 2 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-iterative-repair | Sửa tiếp | Có | 03-dashboard | M | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-iterative-repair | Đề mới (tái dùng) | Có | 04-multi-role | L | 0 | 18 | PASS | 0 | Không thấy lỗi |
| 2026-10-29-iterative-repair | Đề mới (tái dùng) | Có | 05-native | L | 0 | 0 | PASS | 0 | Không thấy lỗi (browser) |
| 2026-10-30-fresh | Làm mới | Không | 01-landing | M | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-30-fresh | Làm mới | Không | 02-app | L | 0 | 8 | PASS | 0 | Không thấy lỗi |
| 2026-10-30-fresh | Làm mới | Không | 03-dashboard | M | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-30-fresh | Làm mới | Không | 04-multi-role | L | 0 | 0 | PASS | 0 | Không thấy lỗi |
| 2026-10-30-fresh | Làm mới | Không | 05-native | L | 0 | 16 | PASS | 0 | Không thấy lỗi (browser) |

## Ghi chú từng lần chạy

- **2026-10-24-v1**: bằng chứng luồng/provenance/review lịch sử `UNKNOWN`; điểm và kết luận gốc vẫn nằm trong scores.json, bảng này không dùng.
- **2026-10-24-v1** (agent-heuristic, repo `cc0276eb89c4317a443f95cae30f66906d00fecf`), Ghi chú gốc lịch sử, chưa tái kiểm: Mốc gốc. Landing và dashboard đạt mức điểm M nhưng dashboard có hard fail thiếu trạng thái dữ liệu; app chưa đạt ngưỡng L vì tương tác mỏng và nhìn vẫn là starter kit đổi màu. Người chấm cũng là người làm, nên điểm có thể cao hơn thực tế.
- **2026-10-24-v2**: bằng chứng luồng/provenance/review lịch sử `UNKNOWN`; điểm và kết luận gốc vẫn nằm trong scores.json, bảng này không dùng.
- **2026-10-24-v2** (agent-heuristic, repo `UNKNOWN`), Ghi chú gốc lịch sử, chưa tái kiểm: Sau vòng cải tiến 1 (mẫu trạng thái web, hướng dẫn dấu ấn, mẫu chọn nhanh và thanh tổng tiền). Cả ba đề đạt ngưỡng; chiều tương tác và dấu ấn lên từ 3 thành 4. Sửa tiếp từ bản v1 chứ không làm lại từ đầu, và người chấm vẫn là người làm.
- **2026-10-29-fresh**: code local chưa commit, manifest `5f7524c544ad5fa89a554edaf5dde1435641a3a6de1fcb4ccbd9a5fa5ed995ea`; native của đề 05 `UNKNOWN` (browser-only).
- **2026-10-29-fresh** (agent-heuristic, repo `d7000758c2e2aa273785455ae91d255fe3be04e0`), Ghi chú lượt mới: Agent fresh có ngữ cảnh sạch, không xem lời giải cũ. Sau tạo mới có sửa regression bởi root; đây là kết quả sau sửa, không phải điểm first-shot. SHA chỉ định baseline HEAD; code local được định danh bằng patch/manifest/hash. Native, backend, user research và human approval UNKNOWN. Điểm còn dưới ngưỡng được giữ nguyên.
- **2026-10-29-iterative-repair**: code local chưa commit, manifest `5f7524c544ad5fa89a554edaf5dde1435641a3a6de1fcb4ccbd9a5fa5ed995ea`; native của đề 05 `UNKNOWN` (browser-only).
- **2026-10-29-iterative-repair** (agent-heuristic, repo `d7000758c2e2aa273785455ae91d255fe3be04e0`), Ghi chú lượt mới: 01/02/03 sửa từ v2. 04/05 tái dùng đề mới; không coi là cải tiến lịch sử hoặc lượt fresh độc lập thứ hai. SHA chỉ định baseline HEAD; code local được định danh bằng patch/manifest/hash. Native, backend, user research và human approval UNKNOWN. Điểm còn dưới ngưỡng được giữ nguyên.
- **2026-10-30-fresh**: code local chưa commit, manifest `f4bc3865e6ae62c39cfc3ce126438bf5ec5f0b181381604ca1e55ef624a5446e`; native của đề 05 `UNKNOWN` (browser-only).
- **2026-10-30-fresh** (agent-heuristic, repo `19c0dec1b679e841f55858e5fb67ec75e99b7a43`), Ghi chú lượt mới: 
