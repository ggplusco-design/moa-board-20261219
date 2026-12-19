# 모아보드 배포 체크리스트 (수업 방식)

구성: **코드는 GitHub**, **사이트는 Cloudflare Workers**, **데이터는 Supabase**

- `[x]` 끝남 · `[ ]` 남음 · **[사용자]** 직접 해야 하는 일
- 한 단계가 끝날 때마다 멈추고 결과를 확인한다

## 0단계. 준비

- [x] 앱을 Supabase용으로 고치기 (`app.js`, 각 HTML)
- [x] DB 설정 파일 만들기 (`supabase/schema.sql`)
- [x] 가짜 서버로 가입·보드 만들기·카드 붙이기/지우기 확인
- [x] Git, Node.js, GitHub CLI 설치와 GitHub 로그인 확인
- [x] Wrangler 설치 (4.176.0)

## 1단계. Supabase (데이터)

- [x] **[사용자]** Aside 브라우저에서 Supabase에 로그인하기 (**Continue with GitHub**)
- [x] 새 프로젝트 화면에 이름 `moa-board`, 리전 서울(ap-northeast-2) 입력
- [x] 모아보드 전용 새 프로젝트 `moa-board` 만들기
- [x] **[사용자]** DB 비밀번호 만들어 보관하기
- [x] **Create new project** 누르기 (사용자 요청으로 Claude가 누름)
- [x] SQL Editor에서 `supabase/schema.sql` 실행
- [x] 테이블 `boards`, `cards`에 RLS(보안 규칙)가 켜졌는지 확인
- [x] 공개 키로는 테이블 직접 조회가 거부되는지 확인
- [x] `config.js`에 Project URL과 publishable 키 넣기 (secret 키는 절대 넣지 않는다)

## 2단계. 내 컴퓨터에서 확인

- [x] Authentication → URL Configuration에 `http://localhost:5500/**` 등록 (확인 메일 링크가 내 컴퓨터로 돌아오게)
- [x] **[사용자]** Aside의 회원가입 화면에서 Supabase 계정 이메일로 가입하기
- [x] 가입 → 로그인 → 보드 만들기 → 카드 붙이기/지우기
- [x] **[사용자]** 가입 확인 메일이 오면 메일의 링크 누르기
- [x] 다른 창에서 붙인 카드가 바로 나타나는지 확인

## 3단계. GitHub (코드)

- [x] 비밀 키가 들어 있지 않은지 확인
- [x] 커밋하고 `main`에 push

## 4단계. Cloudflare Workers (사이트)

- [x] 설정 파일 만들기 (`wrangler.jsonc`, `.assetsignore`)
- [x] **[사용자]** Aside에서 Cloudflare에 로그인하기
- [x] **[사용자]** `wrangler login` 화면에서 **Allow** 누르기
- [x] 배포하고 사이트 주소 확인
- [x] 설정 파일을 GitHub에 push
- [x] Supabase의 Authentication → URL Configuration에 사이트 주소 등록

사이트 주소: <https://moa-board.ggplusco.workers.dev>

코드를 고친 뒤에는 GitHub push만으로 사이트가 바뀌지 않는다. 이 폴더에서 `wrangler deploy`를 다시 실행한다.

## 5단계. 마지막 점검

- [x] **[사용자]** Aside에서 배포 사이트에 로그인하고 `테스트 보드` 열기
- [x] 다른 기기(휴대폰)에서 보드 링크가 열린다
- [x] 가입하지 않은 휴대폰에서 붙인 카드가 내 화면에 바로 나타난다
- [x] 주인이 아닌 사람은 카드를 지울 수 없다 (가입 안 한 손님의 삭제 요청이 거부됨)
- [ ] **[사용자]** 참여자에게 개인정보를 올리지 말라고 알리기

## 6단계. 선택 사항

- [ ] Microsoft Clarity 연결 (카드 내용이 가려지는지 먼저 확인)
- [ ] Google Search Console에 사이트 등록

## 7단계. 내 도메인 연결

- [x] **[사용자]** 도메인 `eumai2026.com` 구매
- [x] `wrangler.jsonc`에 `moaboard.eumai2026.com` 추가하고 배포
- [x] Supabase의 Redirect URLs에 추가하고 Site URL 변경
- [x] 새 주소 접속 확인
- [ ] **[사용자]** 새 주소에서 다시 로그인하고, 새 링크를 참여자에게 보내기

사이트 주소: <https://moaboard.eumai2026.com> (기존 workers.dev 주소도 열린다)

## 알아 둘 점

- 보드 링크를 아는 누구나 카드를 붙일 수 있으니, 함께 쓸 사람에게만 보낸다.
- 예전에 브라우저에 저장한 보드와 카드는 옮겨지지 않는다.
- 사진은 DB에 함께 저장해서, 많아지면 용량이 빨리 찬다.
