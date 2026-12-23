import {
  roomRef,
  participantsCollection,
  participantRef,
  submissionRef,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp
} from "./firebase.js";

const SAVING_QUIZ = [
  { q: "เป้าหมายหลักของการออมเงินในชีวิตประจำวันคืออะไร?", options: ["ใช้จ่ายให้หมดก่อนสิ้นเดือน", "ซื้อของตามกระแส", "มีเงินสำรองและบรรลุเป้าหมายในอนาคต", "เลี่ยงการทำงบประมาณ"], ans: 2 },
  { q: "กฎ 'จ่ายให้ตัวเองก่อน' (Pay Yourself First) หมายถึงอะไร?", options: ["แบ่งเงินออมทันทีที่รับรายได้ ก่อนใช้จ่าย", "ซื้อของที่อยากได้ก่อนค่อยเก็บเศษเหรียญ", "กู้เงินมาออมในบัญชีฝากประจำ", "จ่ายค่าผ่อนทั้งหมดก่อนกันเงินสำรอง"], ans: 0 },
  { q: "เงินสำรองฉุกเฉินควรมีไว้เพื่ออะไร?", options: ["เที่ยวต่างประเทศช่วงปิดเทอม", "ค่าใช้จ่ายจำเป็นเมื่อรายได้สะดุดหรือเกิดเหตุไม่คาดคิด", "ซื้อสินทรัพย์เก็งกำไรระยะสั้น", "ให้เพื่อนยืมแบบไม่มีกำหนดคืน"], ans: 1 },
  { q: "ข้อใดจัดเป็น 'เงินออม' มากกว่า 'การลงทุน'?", options: ["เงินฝากออมทรัพย์ที่เน้นรักษาเงินต้น", "หุ้นสามัญรายตัว", "เหรียญคริปโตเคอร์เรนซี", "กองทุนรวมความเสี่ยงสูงมาก"], ans: 0 },
  { q: "ถ้าได้เงินเดือน 10,000 บาท และตั้งใจออม 20% ควรออมเท่าไหร่?", options: ["200 บาท", "1,000 บาท", "2,000 บาท", "5,000 บาท"], ans: 2 },
  { q: "พฤติกรรมใดช่วยให้เก็บเงินได้สม่ำเสมอที่สุด?", options: ["รอให้เหลือท้ายเดือนค่อยออม", "โอนเงินออมแยกบัญชีอัตโนมัติทุกต้นรอบ", "ถอนเงินสดเก็บไว้ในกระเป๋ากางเกง", "พกบัตรเครดิตหลายใบเพื่อเช็กวงเงิน"], ans: 1 },
  { q: "ความแตกต่างระหว่าง 'อยากได้' กับ 'จำเป็น' สำคัญต่อการออมอย่างไร?", options: ["ช่วยคัดรายการฟุ่มเฟือยออกจากงบ", "ทำให้ไม่ต้องทำบัญชีรายรับ-รายจ่าย", "เพิ่มวงเงินกู้ได้มากขึ้น", "ลดภาษีเงินได้ทันที"], ans: 0 },
  { q: "เงินเฟ้อส่งผลต่อเงินออมที่เก็บไว้เฉยๆ อย่างไร?", options: ["ทำให้ดอกเบี้ยเงินฝากเพิ่มเป็นสองเท่า", "ไม่มีผลใดๆ ต่ออำนาจซื้อ", "อำนาจซื้อลดลงหากผลตอบแทนต่ำกว่าเงินเฟ้อ", "ทำให้เงินต้นหายไปครึ่งหนึ่งทุกปี"], ans: 2 },
  { q: "การออมระยะสั้น (เช่น ซื้ออุปกรณ์เรียนใน 3 เดือน) เหมาะกับแบบใด?", options: ["สภาพคล่องสูง ไม่เสี่ยงเงินต้นแกว่ง", "ล็อกเงินยาว 5 ปีขึ้นไป", "ซื้อหุ้นปันผลผันผวนสูง", "ปล่อยกู้นอกระบบ"], ans: 0 },
  { q: "ข้อใดคือกับดักการออมที่พบบ่อยในวัยเรียน?", options: ["แยกบัญชีเงินออม", "ออมได้ 500 แต่รูด/ยืมจ่ายก้อนใหญ่ทีหลังจนติดลบ", "จดบันทึกรายจ่ายทุกวัน", "เปรียบเทียบราคาก่อนซื้อ"], ans: 1 },
  { q: "ดอกเบี้ยทบต้นช่วยการออมอย่างไรเมื่อเวลาผ่านไป?", options: ["ลดเงินต้นลงเรื่อยๆ", "คิดดอกเบี้ยเฉพาะปีแรก", "ดอกเบี้ยที่เกิดใหม่ช่วยสร้างดอกเบี้ยเพิ่ม", "ยกเลิกค่าธรรมเนียมโอน"], ans: 2 },
  { q: "ถ้ามีหนี้ดอกเบี้ยสูง ควรจัดการควบคู่กับการออมอย่างไร?", options: ["กันสำรองเล็กน้อยไว้ก่อน แล้วลดหนี้ดอกเบี้ยสูงให้เร็ว", "หยุดจ่ายหนี้เพื่อนำเงินไปฝากออมทรัพย์", "กู้เพิ่มมาโปะยอดออม", "ไม่ต้องสนใจดอกเบี้ยหนี้"], ans: 0 },
  { q: "การทำบันทึกรับ-จ่ายช่วยเรื่องการออมตรงไหน?", options: ["ทำให้รายได้เพิ่มขึ้นอัตโนมัติ", "เห็นรูรั่วรายจ่ายย่อยซ้ำๆ", "ไม่ต้องวางแผนล่วงหน้า", "เปลี่ยนเงินบาทเป็นเงินตราต่างประเทศ"], ans: 1 },
  { q: "ข้อใดคือสัญญาณว่า 'ตั้งเป้าหมายการออมไม่สมจริง'?", options: ["ตั้งเป้าออม 10% ของรายได้", "แบ่งออมตามงบที่เหลือจริง", "ออม 90% ของรายได้จนต้องกู้ค่าเดินทาง", "ทบทวนเป้าหมายทุกไตรมาส"], ans: 2 },
  { q: "บัญชีแยกสำหรับ 'เงินออมเป้าหมาย' มีข้อดีอย่างไร?", options: ["ลดโอกาสเผลอใช้ปนกับค่ากินประจำวัน", "ได้ดอกเบี้ยสูงกว่าทุกสินทรัพย์ในตลาด", "ไม่ต้องเสียเวลาวางแผน", "ใช้ค้ำประกันเงินกู้ได้ไม่จำกัด"], ans: 0 },
  { q: "หากได้รับเงินพิเศษ 1,000 บาท แนวทางสมดุลคือข้อใด?", options: ["ใช้จ่ายทั้งหมดในวันเดียว", "แบ่งออมส่วนหนึ่ง ใช้จ่ายตามงบส่วนหนึ่ง", "นำไปซื้อของฟุ่มเฟือยเงินผ่อน", "เก็บไว้เฉยๆ โดยไม่ตั้งเป้า"], ans: 1 },
  { q: "การเปรียบเทียบอัตราดอกเบี้ยและเงื่อนไขก่อนฝากเงินสะท้อนสมรรถนะใด?", options: ["การกู้ยืมฉุกเฉิน", "การบริหารภาษี", "การเลือกผลิตภัณฑ์ทางการเงินอย่างรอบคอบ", "การเก็งกำไรระยะสั้น"], ans: 2 },
  { q: "ข้อใดไม่ควรใช้เงินสำรองฉุกเฉิน?", options: ["ซื้อเสื้อผ้าลดราคาตามกระแส", "ค่ารักษาพยาบาลกะทันหัน", "ซ่อมรถที่จำเป็นต่อการเดินทางไปทำงาน", "ค่าอาหารช่วงตกงาน"], ans: 0 },
  { q: "ถ้าออมเดือนละ 500 บาทเป็นเวลา 1 ปี (ไม่คิดดอกเบี้ย) จะมีเงินต้นเท่าไหร่?", options: ["5,000 บาท", "6,000 บาท", "6,500 บาท", "12,000 บาท"], ans: 1 },
  { q: "หัวใจของการออมที่ยั่งยืนที่สุดคือข้อใด?", options: ["รอโชคลาภหรือรางวัลใหญ่", "ออมเฉพาะช่วงที่มีอารมณ์", "ความสม่ำเสมอและความยืดหยุ่นตามรายได้จริง", "กดดันตัวเองจนใช้ชีวิตไม่ได้"], ans: 2 }
];

/** @param {string} raw */
export function normalizeNick(raw) {
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

/** @param {string} nickname */
function makeParticipantId(nickname) {
  const norm = normalizeNick(nickname);
  const bytes = new TextEncoder().encode(norm);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
  return `p_${hex || "anon"}`;
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `FIN-${code}`;
}

/** @param {string} raw */
function normalizeRoomCode(raw) {
  return raw.trim().toUpperCase();
}

const byId = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

const tabJoin = byId("tabJoin");
const tabHost = byId("tabHost");
const joinView = byId("joinView");
const hostView = byId("hostView");
const roomView = byId("roomView");

const joinForm = /** @type {HTMLFormElement} */ (byId("joinForm"));
const joinNick = /** @type {HTMLInputElement} */ (byId("joinNick"));
const joinRoomCode = /** @type {HTMLInputElement} */ (byId("joinRoomCode"));
const joinAlert = byId("joinAlert");

const createRoomBtn = /** @type {HTMLButtonElement} */ (byId("createRoomBtn"));
const hostRoomPanel = byId("hostRoomPanel");
const hostRoomCode = byId("hostRoomCode");
const hostStatusBadge = byId("hostStatusBadge");
const copyRoomBtn = /** @type {HTMLButtonElement} */ (byId("copyRoomBtn"));
const toggleLockBtn = /** @type {HTMLButtonElement} */ (byId("toggleLockBtn"));
const toggleLessonBtn = /** @type {HTMLButtonElement} */ (byId("toggleLessonBtn"));
const toggleQuizBtn = /** @type {HTMLButtonElement} */ (byId("toggleQuizBtn"));
const participantCount = byId("participantCount");
const participantList = byId("participantList");
const hostAlert = byId("hostAlert");

const activeRoomCode = byId("activeRoomCode");
const activeNickname = byId("activeNickname");
const leaveRoomBtn = byId("leaveRoomBtn");
const roomNotice = byId("roomNotice");
const lessonCard = byId("lessonCard");
const quizCard = byId("quizCard");
const quizForm = /** @type {HTMLFormElement} */ (byId("quizForm"));
const quizScoreBadge = byId("quizScoreBadge");
const quizResult = byId("quizResult");

const inappBanner = byId("inappBanner");
const copyLinkBtn = byId("copyLinkBtn");
const openChromeLink = /** @type {HTMLAnchorElement} */ (byId("openChromeLink"));

/** @type {{ roomId: string | null, data: any, unsubRoom: (() => void) | null, unsubParts: (() => void) | null }} */
let hostState = { roomId: null, data: null, unsubRoom: null, unsubParts: null };

/** @type {{ roomId: string | null, pid: string | null, nickname: string, unsubRoom: (() => void) | null, unsubMe: (() => void) | null }} */
let studentState = { roomId: null, pid: null, nickname: "", unsubRoom: null, unsubMe: null };

/** @param {HTMLElement} el @param {"red"|"amber"|"ok"} type @param {string} msg */
function showAlert(el, type, msg) {
  el.textContent = msg;
  el.className = `alert ${type}`;
}

/** @param {HTMLElement} el */
function hideAlert(el) {
  el.className = "alert hidden";
  el.textContent = "";
}

/** @param {"join"|"host"} mode */
function switchTab(mode) {
  const isHost = mode === "host";
  tabHost.classList.toggle("active", isHost);
  tabJoin.classList.toggle("active", !isHost);

  hostView.classList.toggle("hidden", !isHost);
  if (isHost) {
    joinView.classList.add("hidden");
    roomView.classList.add("hidden");
  } else if (studentState.roomId) {
    joinView.classList.add("hidden");
    roomView.classList.remove("hidden");
  } else {
    joinView.classList.remove("hidden");
    roomView.classList.add("hidden");
  }
}

tabJoin.addEventListener("click", () => switchTab("join"));
tabHost.addEventListener("click", () => switchTab("host"));

function setupInAppBanner() {
  const ua = navigator.userAgent || "";
  const isInApp = /Line|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
  if (!isInApp) return;

  inappBanner.classList.remove("hidden");
  const url = location.href;
  copyLinkBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      copyLinkBtn.textContent = "คัดลอกแล้ว";
    } catch {
      copyLinkBtn.textContent = "กดค้างเพื่อคัดลอก";
    }
  });

  if (/Android/i.test(ua)) {
    openChromeLink.href = `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;package=com.android.chrome;end`;
    openChromeLink.classList.remove("hidden");
  }
}

createRoomBtn.addEventListener("click", async () => {
  hideAlert(hostAlert);
  createRoomBtn.disabled = true;

  try {
    let code = "";
    for (let i = 0; i < 8; i++) {
      const candidate = generateRoomCode();
      const snap = await getDoc(roomRef(candidate));
      if (!snap.exists()) {
        code = candidate;
        break;
      }
    }
    if (!code) throw new Error("ไม่สามารถสุ่มรหัสห้องที่ไม่ซ้ำได้ กรุณาลองใหม่");

    await setDoc(roomRef(code), {
      code,
      status: "open",
      lessons: { saving: false },
      quizOpen: false,
      createdAt: serverTimestamp()
    });

    attachHostListeners(code);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    showAlert(hostAlert, "red", `สร้างห้องไม่สำเร็จ: ${msg}`);
  } finally {
    createRoomBtn.disabled = false;
  }
});

/** @param {string} roomId */
function attachHostListeners(roomId) {
  if (hostState.unsubRoom) hostState.unsubRoom();
  if (hostState.unsubParts) hostState.unsubParts();

  hostState.roomId = roomId;
  hostRoomPanel.classList.remove("hidden");

  hostState.unsubRoom = onSnapshot(roomRef(roomId), (snap) => {
    if (!snap.exists()) return;
    const d = snap.data();
    hostState.data = d;

    hostRoomCode.textContent = d.code;
    const isLocked = d.status === "locked";
    hostStatusBadge.textContent = isLocked ? "ล็อกอยู่" : "เปิดอยู่";
    hostStatusBadge.classList.toggle("locked", isLocked);
    toggleLockBtn.textContent = isLocked ? "ปลดล็อกห้อง (ให้เข้าได้)" : "ล็อกห้อง (ห้ามเข้า)";
    toggleLessonBtn.textContent = `บทเรียนการออม: ${d.lessons?.saving ? "เปิดอยู่" : "ปิดอยู่"}`;
    toggleQuizBtn.textContent = `แบบทดสอบ 20 ข้อ: ${d.quizOpen ? "เปิดอยู่" : "ปิดอยู่"}`;
  });

  hostState.unsubParts = onSnapshot(participantsCollection(roomId), (snap) => {
    /** @type {Array<{ id: string, nickname: string, score?: number | null }>} */
    const rows = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      rows.push({ id: docSnap.id, nickname: data.nickname, score: data.score });
    });

    participantCount.textContent = String(rows.length);
    participantList.innerHTML = "";

    rows.forEach((p) => {
      const li = document.createElement("li");
      li.className = "participant-item";

      const info = document.createElement("div");
      const scoreText = typeof p.score === "number" ? ` • คะแนน ${p.score}/20` : "";
      info.textContent = `${p.nickname}${scoreText}`;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "ลบ";
      delBtn.addEventListener("click", async () => {
        await deleteDoc(participantRef(roomId, p.id));
      });

      li.append(info, delBtn);
      participantList.appendChild(li);
    });
  });
}

copyRoomBtn.addEventListener("click", async () => {
  if (!hostState.roomId) return;
  try {
    await navigator.clipboard.writeText(hostState.roomId);
    copyRoomBtn.textContent = "คัดลอกแล้ว";
    setTimeout(() => (copyRoomBtn.textContent = "คัดลอก"), 1500);
  } catch {
    showAlert(hostAlert, "amber", "คัดลอกอัตโนมัติไม่ได้ กรุณาจดรหัสจากหน้าจอ");
  }
});

toggleLockBtn.addEventListener("click", async () => {
  if (!hostState.roomId || !hostState.data) return;
  const nextStatus = hostState.data.status === "locked" ? "open" : "locked";
  await updateDoc(roomRef(hostState.roomId), { status: nextStatus });
});

toggleLessonBtn.addEventListener("click", async () => {
  if (!hostState.roomId || !hostState.data) return;
  await updateDoc(roomRef(hostState.roomId), { "lessons.saving": !Boolean(hostState.data.lessons?.saving) });
});

toggleQuizBtn.addEventListener("click", async () => {
  if (!hostState.roomId || !hostState.data) return;
  await updateDoc(roomRef(hostState.roomId), { quizOpen: !Boolean(hostState.data.quizOpen) });
});

joinForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert(joinAlert);

  const nickname = joinNick.value.trim().replace(/\s+/g, " ");
  const roomCode = normalizeRoomCode(joinRoomCode.value);
  if (!nickname || !roomCode) return;

  const pid = makeParticipantId(nickname);

  try {
    const rSnap = await getDoc(roomRef(roomCode));
    if (!rSnap.exists()) {
      showAlert(joinAlert, "red", "ไม่พบห้อง");
      return;
    }

    const room = rSnap.data();
    if (room.status === "locked") {
      showAlert(joinAlert, "amber", "ห้องนี้ถูกล็อกอยู่ ไม่สามารถเข้าได้ในขณะนี้");
      return;
    }

    const pSnap = await getDoc(participantRef(roomCode, pid));
    if (pSnap.exists()) {
      showAlert(joinAlert, "amber", "ชื่อเล่นนี้ถูกใช้ในห้องนี้แล้ว กรุณาเปลี่ยนชื่อเล่น");
      return;
    }

    await setDoc(participantRef(roomCode, pid), {
      nickname,
      nicknameKey: normalizeNick(nickname),
      score: null,
      joinedAt: serverTimestamp()
    });

    enterStudentRoom(roomCode, pid, nickname);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    showAlert(joinAlert, "red", `เข้าห้องไม่สำเร็จ: ${msg}`);
  }
});

/** @param {string} roomId @param {string} pid @param {string} nickname */
function enterStudentRoom(roomId, pid, nickname) {
  if (studentState.unsubRoom) studentState.unsubRoom();
  if (studentState.unsubMe) studentState.unsubMe();

  studentState = { roomId, pid, nickname, unsubRoom: null, unsubMe: null };

  activeRoomCode.textContent = roomId;
  activeNickname.textContent = nickname;
  joinView.classList.add("hidden");
  hostView.classList.add("hidden");
  roomView.classList.remove("hidden");
  hideAlert(quizResult);
  quizScoreBadge.classList.add("hidden");

  renderQuizQuestions();

  studentState.unsubRoom = onSnapshot(roomRef(roomId), (snap) => {
    if (!snap.exists()) {
      leaveStudentRoom("ห้องนี้ถูกปิดหรือไม่พบห้องแล้ว", "red");
      return;
    }
    const room = snap.data();
    const lessonOn = Boolean(room.lessons?.saving);
    const quizOn = Boolean(room.quizOpen);

    lessonCard.classList.toggle("hidden", !lessonOn);
    quizCard.classList.toggle("hidden", !quizOn);

    if (!lessonOn && !quizOn) {
      showAlert(roomNotice, "amber", "รอผู้สร้างห้องเปิดบทเรียนการออมหรือแบบทดสอบ");
    } else {
      hideAlert(roomNotice);
    }
  });

  studentState.unsubMe = onSnapshot(participantRef(roomId, pid), (snap) => {
    if (!snap.exists()) {
      leaveStudentRoom("คุณถูกนำออกจากห้องโดยผู้สร้างห้อง", "amber");
    }
  });
}

/** @param {string} [noticeMsg] @param {"red"|"amber"|"ok"} [noticeType] */
async function leaveStudentRoom(noticeMsg = "", noticeType = "amber") {
  if (studentState.roomId && studentState.pid) {
    try {
      await deleteDoc(participantRef(studentState.roomId, studentState.pid));
    } catch {
      // เผื่อถูกผู้สร้างลบไปแล้ว
    }
  }
  if (studentState.unsubRoom) studentState.unsubRoom();
  if (studentState.unsubMe) studentState.unsubMe();
  studentState = { roomId: null, pid: null, nickname: "", unsubRoom: null, unsubMe: null };

  roomView.classList.add("hidden");
  joinView.classList.remove("hidden");
  if (noticeMsg) showAlert(joinAlert, noticeType, noticeMsg);
}

leaveRoomBtn.addEventListener("click", () => leaveStudentRoom());

function renderQuizQuestions() {
  quizForm.innerHTML = "";
  SAVING_QUIZ.forEach((item, idx) => {
    const card = document.createElement("div");
    card.className = "q-card";

    const title = document.createElement("p");
    title.className = "q-title";
    title.textContent = `${idx + 1}. ${item.q}`;

    const opts = document.createElement("div");
    opts.className = "q-options";

    item.options.forEach((optText, optIdx) => {
      const label = document.createElement("label");
      label.className = "q-opt";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `q_${idx}`;
      radio.value = String(optIdx);
      radio.required = true;

      const span = document.createElement("span");
      span.textContent = optText;

      label.append(radio, span);
      opts.appendChild(label);
    });

    card.append(title, opts);
    quizForm.appendChild(card);
  });
}

quizForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!studentState.roomId || !studentState.pid) return;

  /** @type {number[]} */
  const answers = [];
  let score = 0;

  SAVING_QUIZ.forEach((item, idx) => {
    const chosen = /** @type {HTMLInputElement | null} */ (quizForm.querySelector(`input[name="q_${idx}"]:checked`));
    const val = chosen ? Number(chosen.value) : -1;
    answers.push(val);
    if (val === item.ans) score += 1;
  });

  try {
    await setDoc(submissionRef(studentState.roomId, studentState.pid), {
      nickname: studentState.nickname,
      answers,
      score,
      total: SAVING_QUIZ.length,
      submittedAt: serverTimestamp()
    });

    await updateDoc(participantRef(studentState.roomId, studentState.pid), { score });

    quizScoreBadge.textContent = `คะแนน ${score}/${SAVING_QUIZ.length}`;
    quizScoreBadge.classList.remove("hidden");
    showAlert(quizResult, "ok", `ส่งแบบทดสอบเรียบร้อย ได้ ${score} / ${SAVING_QUIZ.length} คะแนน`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    showAlert(quizResult, "red", `ส่งแบบทดสอบไม่สำเร็จ: ${msg}`);
  }
});

setupInAppBanner();
