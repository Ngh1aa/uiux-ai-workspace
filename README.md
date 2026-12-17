# UIUX AI Workspace

[![Checks](https://github.com/Ngh1aa/uiux-ai-workspace/actions/workflows/checks.yml/badge.svg)](https://github.com/Ngh1aa/uiux-ai-workspace/actions/workflows/checks.yml)

Bộ não thiết kế để Claude thiết kế website và app theo mọi phong cách, đúng chuẩn chất lượng ngay từ bản đầu.
Đẹp hay xấu do chủ repo chấm khi xem ảnh; công cụ trong repo chỉ bắt lỗi giao diện và luồng.

Cách dùng: trong chat, bảo Claude *"dùng repo uiux-ai-workspace để thiết kế …"*. Claude clone repo,
đọc [`START-HERE.md`](START-HERE.md) rồi làm theo.

Khi chỉ dùng repo để thiết kế, clone nông là đủ:

```sh
git clone --depth 1 https://github.com/Ngh1aa/uiux-ai-workspace
```

Ảnh, điểm và bằng chứng của các lần chạy benchmark nằm ở nhánh `benchmarks-data`, không nằm trong
`main`. Sửa chính repo, chạy benchmark hay chạy CI thì clone đầy đủ rồi lấy dữ liệu về bằng
`python scripts/fetch-benchmark-data.py` (xem [`benchmarks/README.md`](benchmarks/README.md)).

Trên Windows, đường dẫn trong repo được giữ không quá 100 ký tự (CI kiểm). Clone vào thư mục quá sâu
mà vẫn gặp `Filename too long`, bật long paths: `git config --global core.longpaths true`.

## Bên trong có gì

| Phần | Vai trò |
|---|---|
| [`START-HERE.md`](START-HERE.md) | Cửa vào duy nhất: 6 bước Claude làm theo, bắt đầu từ brand brief |
| [`BRAND-BRIEF.template.md`](BRAND-BRIEF.template.md) | Brand brief cho từng khách hàng |
| [`TASTE.md`](TASTE.md) | Chuẩn chất lượng đúng với mọi phong cách; đứng trên mọi tài liệu khác của repo |
| [`foundations/styles/`](foundations/styles/README.md) | Bộ gu tuỳ chọn (ví dụ `toi-gian`), chỉ dùng khi brief chọn |
| [`TASTE-LOG.md`](TASTE-LOG.md) | Nhật ký lỗi có thật, nguồn để cập nhật chuẩn và bộ gu |
| [`CRAFT.md`](CRAFT.md) | Kế hoạch thị giác, danh sách cấm kiểu AI generic, số liệu cốt lõi, ảnh và icon |
| [`foundations/`](foundations/README.md) | Kiến thức nền: bố cục và mật độ, Gestalt, chữ tiếng Việt, màu OKLCH, chuyển động, ảnh, tham khảo theo loại màn |
| [`GLOSSARY.md`](GLOSSARY.md) | Bảng thuật ngữ và quy tắc viết tiếng Việt |
| [`WORKFLOWS.md`](WORKFLOWS.md) | Quy trình theo cỡ việc, từ sửa nhỏ tới sản phẩm mới; website nhiều trang theo [`workflows/website-system.md`](workflows/website-system.md) |
| [`skills_UIUX/`](skills_UIUX/README.md) | Các skill UI/UX và script soát trang đã dựng |
| [`design-system/`](design-system/README.md) | Design system có test: token DTCG, 25 component, 30 pattern, font tiếng Việt, ví dụ app, `check-brand.py`, `oklch-scale.py` |
| [`benchmarks/`](benchmarks/README.md) | Bộ đề chuẩn, chỉ đo lỗi UX và luồng và [kết quả các lần chạy](benchmarks/REPORT.md) |
| `scripts/find-photos.cjs` | Tìm ảnh chụp thật miễn phí (Unsplash khi có khoá, không thì Open Images CC BY 2.0), xếp theo mức hợp design system của dự án (`--brand brand.css`), ghi bảng ảnh để chọn và `CREDITS.md`; để website không giao khung xám khi khách chưa gửi ảnh |
| `scripts/ref-extract.cjs`, `ref-palette.py` | Làm theo mẫu: đo chữ, màu, bố cục, chuyển động của một trang (link) hoặc bảng màu của một ảnh, kèm chỗ mẫu cần làm tốt hơn ([from-reference](workflows/from-reference.md)) |
| `scripts/doctor.cjs`, `new-project.cjs`, `design-check.cjs`, `site-check.cjs` | Kiểm máy, tạo khung dự án, chạy mọi checker bằng một lệnh, soát liên trang cho website nhiều trang ([README công cụ QA](skills_UIUX/ui-craft-and-visual-qa/scripts/README.md#ba-lệnh-ở-gốc-repo)) |

## Dùng với Claude Code trên máy

Clone repo một lần, rồi:

```sh
node scripts/doctor.cjs --install     # Playwright, Chromium, axe-core vào ~/.uiux-tools
node scripts/link-claude-code.cjs     # skill uiux-workspace ở ~/.claude/skills
```

Từ đó, ở bất kỳ dự án nào, nhờ Claude thiết kế giao diện là nó mở repo này và làm theo
[`START-HERE.md`](START-HERE.md). Skill chỉ ghi đường dẫn tới repo, không chép nội dung; dời repo thì chạy
lại lệnh thứ hai, gỡ bằng `--remove`.

## Kiểm tra tự động

Mỗi pull request chạy hai nhóm kiểm tra trong [`checks.yml`](.github/workflows/checks.yml):

- `foundation`: cấu trúc skill, test bộ soát tĩnh, link nội bộ trong mọi file Markdown và bảng
  kết quả bộ đề chuẩn.
- `release-candidate`: token, độ tương phản, CSS và test của design system, lớp thương hiệu của
  starter, và soát starter kit trong trình duyệt.

Khi `design-system/` thay đổi, [`design-system.yml`](.github/workflows/design-system.yml) chụp và
soát design system trên ba trình duyệt.

Chạy tay trên máy:

```sh
python skills_UIUX/scripts/validate-skills.py
python scripts/check-links.py
python design-system/scripts/validate.py
python design-system/scripts/check-brand.py design-system/starter/brand.css
```

## Lịch sử

Repo từng có cả hệ thống chạy tự động (UIUX Factory, MetaGPT, agent bên ngoài, 27 workflow CI).
Phần đó đã được gỡ khỏi `main` vì không dùng tới; bản đầy đủ còn ở nhánh
[`archive/v1-truoc-khi-gon`](https://github.com/Ngh1aa/uiux-ai-workspace/tree/archive/v1-truoc-khi-gon).

Tháng 10/2026 repo được gọn thêm một lần: gỡ khoảng 50 skill nghiên cứu, chiến lược, đo lường,
vận hành và quản trị, cùng bộ chạy tự động còn sót (flows, profiles, prompts, evals, vendor,
designlib, tài liệu lịch sử và bằng chứng). Bản trước khi gọn ở nhánh
[`archive/truoc-khi-gon-lan-2`](https://github.com/Ngh1aa/uiux-ai-workspace/tree/archive/truoc-khi-gon-lan-2).

## Licensing

Unless a file or folder says otherwise:

| What | License |
|---|---|
| Code, skills (`SKILL.md`), design tokens, CSS components, the icon sprite, scripts, tests, and code samples inside documentation | [Apache License 2.0](LICENSE) |
| Documentation in `design-system/docs/`, and review screenshots in `design-system/examples/*/review/` | [CC BY 4.0](LICENSE-DOCS) |
| Fonts in `design-system/fonts/` | SIL Open Font License 1.1 (license file next to each font) |
| Other third-party material | Their original licenses, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |

Suggested attribution: *"uiux-ai-workspace" by Ngh1aa, Apache-2.0 / CC BY 4.0, https://github.com/Ngh1aa/uiux-ai-workspace*. Keep the [NOTICE](NOTICE) file in redistributions. Third-party names, logos and trademarks shown in examples are not licensed by this repository.

Never copy or adapt files from Anthropic's source-available skills (`docx`, `pdf`, `pptx`, `xlsx`, `doc-coauthoring`) into this repository; their terms forbid redistribution and derivative works.

This is a practical summary, not legal advice.
