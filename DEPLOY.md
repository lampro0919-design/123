# 배포 가이드 (Vercel + Supabase)

## 1. Supabase 설정

1. [supabase.com](https://supabase.com) 접속 → 새 프로젝트 생성
2. SQL Editor에서 `supabase/schema.sql` 내용 실행
3. 프로젝트 설정에서 API 키 확인:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY` (절대 공개 금지)

## 2. Vercel 배포

1. GitHub에 저장소 push (`.env.local`은 `.gitignore`에 포함되어 자동 제외됨)
2. [vercel.com](https://vercel.com) → Import Project → GitHub 저장소 선택
3. Environment Variables 추가:

```
APP_PASSWORD=원하는_비밀번호
SESSION_SECRET=랜덤_긴_문자열_최소32자
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

4. Deploy 클릭

## 3. 로컬 개발

```bash
# .env.local 파일 생성
cp .env.local.example .env.local
# 값 채우기

# 개발 서버 실행
npm run dev
```

## 4. PWA 아이콘 설정

`public/icons/` 폴더에 다음 파일 필요:
- `icon-192.png` (192×192)
- `icon-512.png` (512×512)

`scripts/generate-icons.mjs` 실행 후 SVG → PNG 변환:
```bash
node scripts/generate-icons.mjs
```

## 5. 환경변수 설명

| 변수 | 설명 | 위치 |
|------|------|------|
| `APP_PASSWORD` | 로그인 비밀번호 | 서버만 |
| `SESSION_SECRET` | JWT 서명 키 (32자 이상) | 서버만 |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL | 공개 가능 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon 키 | 공개 가능 |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase 관리자 키 | 절대 비공개 |
