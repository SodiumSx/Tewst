# Key server cho split-key loader (v19/v20) trên Vercel

Endpoint `api/word.js` trả SERVER_WORD dạng text thuần. Artifact lúc chạy
gọi `game:HttpGet("https://<domain>/api/word?key=<id>")` rồi XOR số đó vào khóa.
Word sai/thiếu → payload giải ra rác → integrity fail.

## Deploy (2 cách)

### Cách A: qua dashboard (không cần cài gì)

1. Vào https://vercel.com, đăng nhập, **Add New → Project**.
2. Chọn **Deploy a different Git repository** (push thư mục `keyserver/` lên GitHub trước)
   hoặc kéo-thả thư mục qua CLI ở cách B.
3. Framework Preset: **Other**. Không cần build command.
4. Thêm biến môi trường (Settings → Environment Variables) nếu dùng chế độ không-key:
   `SERVER_WORD` = số nguyên lúc build.
5. Deploy xong nhận domain kiểu `https://ten-du-an.vercel.app`.

### Cách B: qua CLI

```bash
cd keyserver
npm i -g vercel        # một lần duy nhất
vercel link            # liên kết project
vercel env add SERVER_WORD production   # nhập số lúc build (nếu dùng không-key)
vercel --prod          # deploy production
```

Kiểm tra nhanh:

```bash
curl "https://ten-du-an.vercel.app/api/word?key=demo"
# kỳ vọng: 987654321
curl "https://ten-du-an.vercel.app/api/word"
# kỳ vọng: giá trị SERVER_WORD (hoặc 404 nếu chưa đặt env)
```

## Build artifact trỏ về endpoint

```bash
# một word chung cho mọi bản:
lua54 luraph.lua input.lua output.lua --seed 123 \
  --server-word 987654321 \
  --server-url "https://ten-du-an.vercel.app/api/word"

# word riêng theo key (thu hồi được: xóa key khỏi WORDS là bản đó chết):
lua54 luraph.lua input.lua output.lua --seed 123 \
  --server-word 987654321 \
  --server-url "https://ten-du-an.vercel.app/api/word?key=demo"
```

Quy tắc bắt buộc: số trong `WORDS`/env trên Vercel **phải khớp chính xác**
`--server-word` lúc build, nếu không artifact tự khóa.

Đổi word ở Vercel (sửa `WORDS` rồi redeploy, hoặc đổi env `SERVER_WORD`
rồi `vercel --prod`) = khóa chết toàn bộ bản cũ ngay lập tức.

## Lưu ý

- File này là Node.js serverless function mặc định của Vercel, không cần
  `package.json` hay framework.
- `Cache-Control: no-store` để Vercel/edge không cache word cũ sau khi đổi.
- Ai biết URL + key đều lấy được word (đó là bản chất split-key phía client);
  muốn chặt hơn thì thêm HWID/key-check ở endpoint trước khi trả word.
