# 모아보드 (MOA BOARD) — 함께 붙이는 카드 보드

보드 주인이 보드를 만들고, 보드에 카드(이름·내용·사진·색)를 붙입니다. 카드와 보드는 Supabase에 저장되고, 링크를 받은 사람은 가입 없이 카드를 붙일 수 있습니다. 붙이거나 지운 카드는 새로고침 없이 모두의 화면에 나타납니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | 첫 화면. 소개와 「보드 만들기」 버튼 |
| `login.html` | 이메일·비밀번호로 가입하고 로그인 |
| `dashboard.html` | 로그인한 사람의 보드 목록, 새 보드 만들기, 링크 복사, 로그아웃 |
| `board.html?id=보드id` | 보드 화면. 카드를 보고 붙인다. 보드 주인은 카드를 지운다 |
| `app.js` | 모든 페이지가 같이 쓰는 함수: 계정 · 보드 · 카드를 Supabase에 저장, 알림, 시간 표시 |
| `config.js` | Supabase 주소와 공개 키 |
| `supabase/schema.sql` | DB 테이블, 보안 규칙, 실시간 신호 |
| `style.css` | 모든 페이지의 디자인. 색과 글꼴은 맨 위 `:root`에서 바꾼다 |

## 처음 설정

1. [supabase.com](https://supabase.com)에서 프로젝트를 만든다.
2. SQL Editor에 `supabase/schema.sql` 전체를 붙여넣고 실행한다.
3. `config.js`에 프로젝트 주소와 publishable 키를 넣는다.
4. Authentication → URL Configuration에 앱 주소를 등록한다.

## 내 컴퓨터에서 열기

- 이 폴더에서 `python -m http.server 8000` 을 실행하고 `http://localhost:8000` 을 연다.

## 알아 둘 한계

- 보드 링크를 아는 누구나 카드를 붙일 수 있다.
- 사진은 DB에 함께 저장해서, 사진이 많으면 용량이 빨리 찬다.
- 보드에는 최신 카드 300장까지 보인다.
