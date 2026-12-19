// 모든 페이지가 같이 쓰는 함수 모음

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// ---------- 저장: Supabase (설정값은 config.js) ----------

const db = MOA_CONFIG.url && MOA_CONFIG.key ? supabase.createClient(MOA_CONFIG.url, MOA_CONFIG.key) : null;

if (!db) {
  const bar = el("div", "setup-notice");
  bar.append(el("strong", null, "Supabase 설정이 필요합니다"), " — config.js에 주소와 키를 넣어 주세요");
  document.body.prepend(bar);
}

// 요청 결과에서 데이터를 꺼낸다. 실패하면 화면에 보여 줄 Error를 던진다
function unwrap({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

function client() {
  if (!db) throw new Error("Supabase 설정이 필요합니다");
  return db;
}

// ---------- 계정 ----------

const AUTH_MESSAGES = {
  user_already_exists: "이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.",
  invalid_credentials: "이메일 또는 비밀번호가 맞지 않습니다.",
  email_not_confirmed: "메일로 받은 확인 링크를 먼저 눌러 주세요.",
  weak_password: "비밀번호를 더 길게 정해 주세요.",
};

function authError(error) {
  return new Error(AUTH_MESSAGES[error.code] || error.message);
}

async function signUp(email, password) {
  const { data, error } = await client().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { emailRedirectTo: new URL("login.html", location.href).href },
  });
  if (error) throw authError(error);
  if (!data.session) throw new Error("확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요.");
}

async function signIn(email, password) {
  const { error } = await client().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw authError(error);
}

async function signOut() {
  await client().auth.signOut();
}

async function currentUser() {
  if (!db) return null;
  const { data } = await db.auth.getSession();
  return data.session?.user ?? null;
}

// ---------- 보드 ----------

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const rows = unwrap(await client().from("boards").select("*, cards(count)")
    .eq("owner", userId).order("created_at", { ascending: false }));
  return rows.map(b => ({ ...b, card_count: b.cards[0]?.count ?? 0 }));
}

async function createBoard({ title, description }) {
  return unwrap(await client().from("boards").insert({ title, description }).select().single());
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function getBoard(id) {
  if (!UUID.test(id)) return null;
  return unwrap(await client().rpc("get_board", { p_id: id }))[0] || null;
}

// ---------- 카드 ----------

// { ids: 지금 있는 카드 id, cards: 그중 have에 없는 카드 }. 최신이 앞
async function fetchCards(boardId, have) {
  return unwrap(await client().rpc("sync_cards", { p_board: boardId, p_have: have }));
}

async function addCard({ board_id, author_name, content, color, image }) {
  return unwrap(await client().rpc("add_card", {
    p_board: board_id, p_name: author_name, p_content: content, p_color: color, p_image: image,
  }));
}

// 보드 주인만 지울 수 있다 (DB 규칙이 막는다)
async function deleteCard(id) {
  const rows = unwrap(await client().from("cards").delete().eq("id", id).select("id"));
  if (!rows.length) throw new Error("보드 주인만 지울 수 있습니다");
}

// 보드의 카드가 바뀌면 onChange를 부른다. 연결(재연결) 때도 불러서 놓친 변경을 메운다
function watchBoard(id, onChange, onStatus) {
  client().channel("board:" + id)
    .on("broadcast", { event: "changed" }, onChange)
    .subscribe(status => {
      onStatus(status === "SUBSCRIBED");
      if (status === "SUBSCRIBED") onChange();
    });
}

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
