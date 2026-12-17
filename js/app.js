const state = { data: null, homeTimer: null, homeCleanup: null };

const STATUS = {
  beta: { label: "베타테스트", help: "이용자 의견을 수렴하고 검증하는 단계" },
  trial: { label: "시범운영", help: "학과의 제한적 이용 및 운영 검토 단계" },
  official: { label: "정식운영", help: "학과의 승인을 거쳐 운영하는 서비스" },
  pause: { label: "보완 중", help: "추가 개선 또는 운영 재검토 단계" },
  archive: { label: "아카이브", help: "운영은 종료했지만 개발 성과를 보존하는 서비스" }
};

const ARTIFACTS = [
  { key: "program", label: "프로그램" },
  { key: "presentation", label: "최종발표자료" },
  { key: "demo", label: "시연 영상" },
  { key: "userManual", label: "사용자 매뉴얼" },
  { key: "adminManual", label: "관리자 매뉴얼" },
  { key: "changelog", label: "개선이력" }
];

const PROPOSE_TYPES = [
  "학사 및 졸업 관련 불편사항",
  "교육과정 및 교과목 개선",
  "진로 및 취업지원",
  "학과생활 및 학생활동",
  "기존 행정서비스 개선",
  "새로운 행정서비스 개발 제안"
];

function domainOf(project) {
  return state.data.domains.find((d) => d.id === project.domain);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function statusMeta(project) {
  return STATUS[project.status] || STATUS.beta;
}

function statusBadge(project) {
  const meta = statusMeta(project);
  return `<span class="badge badge-${escapeHtml(project.status || "beta")}" title="${escapeHtml(meta.help)}">${escapeHtml(meta.label)}</span>`;
}

function projectLabel(project) {
  const aka = project.aka ? `<p class="aka">${escapeHtml(project.aka)}</p>` : "";
  return `
    <p class="num">${escapeHtml(project.id)}</p>
    <h3 class="brand">${escapeHtml(project.brand)}</h3>
    ${aka}
    <p class="function">${escapeHtml(project.function)}</p>
  `;
}

function serviceCard(project) {
  return `
    <article class="card">
      <a class="card-body" href="#/projects/${project.id}">
        ${projectLabel(project)}
      </a>
      <div class="card-meta">${statusBadge(project)}<span class="aka">업데이트 ${escapeHtml(project.updatedAt)}</span></div>
      <div class="card-actions">
        <a class="open-live" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">서비스 이용</a>
        <a href="#/projects/${project.id}">소개</a>
      </div>
    </article>
  `;
}

function setCurrentNav(route) {
  document.querySelectorAll(".nav a").forEach((link) => {
    const hash = link.getAttribute("href");
    const current =
      (route.name === "home" && hash === "#/") ||
      ((route.name === "services" || route.name === "project") && hash === "#/services") ||
      (route.name === "propose" && hash === "#/propose") ||
      (route.name === "archive" && hash === "#/archive") ||
      (route.name === "about" && hash === "#/about") ||
      (route.name === "plan" && hash === "#/plan");
    if (current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function parseRoute() {
  const raw = (location.hash || "#/").replace(/^#/, "");
  const parts = raw.split("/").filter(Boolean);
  if (parts[0] === "projects" && parts[1]) return { name: "project", id: parts[1] };
  if (parts[0] === "services") return { name: "services", domainId: parts[1] || null };
  if (parts[0] === "propose") return { name: "propose" };
  if (parts[0] === "archive") return { name: "archive" };
  if (parts[0] === "about") return { name: "about" };
  if (parts[0] === "plan" || parts[0] === "principles" || parts[0] === "next") return { name: "plan" };
  return { name: "home" };
}

function renderHome() {
  const { domains, projects } = state.data;
  const panels = domains.map((domain, index) => {
    const brands = projects
      .filter((project) => project.domain === domain.id)
      .map((project) => project.brand)
      .join(" · ");
    return `
      <a class="domain-panel" href="#/services/${escapeHtml(domain.id)}" style="--i:${index}">
        <strong>${escapeHtml(domain.name)}</strong>
        <span class="hint">${escapeHtml(domain.hint)}</span>
        <span class="domain-brands">${escapeHtml(brands)}</span>
      </a>
    `;
  }).join("");
  const chips = projects.map((project, index) => `
    <article class="launch-chip${index === 0 ? " is-live" : ""}">
      <span class="num">${escapeHtml(project.id)}</span>
      <div>
        <strong>${escapeHtml(project.brand)}</strong>
        <p>${escapeHtml(project.function)}</p>
      </div>
      <div class="chip-actions">
        <a class="open-live" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">바로 이용</a>
        <a href="#/projects/${project.id}">소개</a>
      </div>
    </article>
  `).join("");

  return `
    <section class="launch-hero">
      <div class="wrap launch-hero-inner">
        <h1>학생의 상상,<br>행정의 혁신.</h1>
        <p>8개 베타 서비스 · 바로 이용하거나 제안하세요</p>
        <div class="btn-row">
          <a class="solid" href="#/services">행정서비스</a>
          <a class="ghost" href="#/propose">혁신 제안</a>
        </div>
      </div>
    </section>
    <section class="wrap launch-body">
      <h2 class="section-title">어떤 도움이 필요하신가요?</h2>
      <div class="domain-panels">${panels}</div>
      <h2 class="section-title strip-title">8개 서비스</h2>
      <div class="service-strip" id="service-strip">${chips}</div>
    </section>
  `;
}

function renderAbout() {
  const { lab } = state.data;
  document.title = "소개 · PA Innovation Lab";
  return `
    <section class="page wrap prose">
      <p class="kicker">${escapeHtml(lab.org)}</p>
      <h1>${escapeHtml(lab.vision)}</h1>
      <p>학생이 만들고 함께 발전시키는 교육행정 서비스입니다. PA Innovation Lab은 8개 조 프로그램을 모아 두는 홈페이지가 아니라, 학생이 교육행정의 수요자·설계자·혁신 주체로 참여하는 학과 플랫폼입니다.</p>
      <p class="aka">${escapeHtml(lab.stage)} · ${escapeHtml(lab.cohort)}</p>
      <p>${escapeHtml(lab.archiveNote)}</p>
    </section>
    <section class="wrap identities">
      <article><strong>Student Service Hub</strong><p>학생에게 필요한 맞춤형 교육행정서비스</p></article>
      <article><strong>Living Policy Lab</strong><p>학과행정 문제를 발견하고 해결하는 정책실험실</p></article>
      <article><strong>Knowledge Archive</strong><p>프로젝트 성과를 축적하는 학과 지식자산</p></article>
    </section>
    <section class="page wrap" style="padding-top:8px;">
      <div class="btn-row">
        <a class="solid" href="#/services">행정서비스</a>
        <a class="ghost" href="#/plan">구축계획</a>
      </div>
    </section>
  `;
}

function renderServices(domainId) {
  const { domains, projects } = state.data;
  const selected = domainId ? domains.find((domain) => domain.id === domainId) : null;
  const shown = selected ? [selected] : domains;
  document.title = selected
    ? `${selected.name} · 행정서비스 · PA Innovation Lab`
    : "행정서비스 · PA Innovation Lab";
  const crumbs = selected
    ? `<p class="crumbs"><a href="#/services">전체 행정서비스</a> · ${escapeHtml(selected.name)}</p>`
    : "";
  const heading = selected ? selected.name : "학생중심 행정서비스";
  const lede = selected
    ? selected.summary
    : "8개 서비스는 각 조가 독립 배포한 웹앱으로 연결됩니다. 공통 로그인과 공통 데이터베이스는 이번 단계에 포함하지 않습니다.";
  const sections = shown.map((domain) => {
    const cards = projects.filter((p) => p.domain === domain.id).map(serviceCard).join("");
    const head = selected ? "" : `
        <div class="domain-head">
          <h2>${escapeHtml(domain.name)}</h2>
          <p>${escapeHtml(domain.summary)}</p>
        </div>`;
    return `
      <section class="domain" id="${escapeHtml(domain.id)}">
        ${head}
        <div class="grid">${cards}</div>
      </section>
    `;
  }).join("");
  return `
    <section class="page wrap">
      ${crumbs}
      <p class="kicker">Student services</p>
      <h1>${escapeHtml(heading)}</h1>
      <p class="lede">${escapeHtml(lede)}</p>
      ${sections}
    </section>
  `;
}

function artifactSlots(project) {
  return ARTIFACTS.map((item) => {
    if (item.key === "program") {
      return `<div class="slot"><strong>${item.label}</strong><span>${escapeHtml(project.brand)} · ${escapeHtml(project.function)}</span><span class="status live">LIVE</span></div>`;
    }
    if (item.key === "changelog") {
      return `<div class="slot"><strong>${item.label}</strong><span>archive/${escapeHtml(project.id)}-${escapeHtml(project.slug)}/changelog.md</span><span class="status ready">보관 중</span></div>`;
    }
    return `<div class="slot"><strong>${item.label}</strong><span>최종발표 이후 등록합니다. 관리자 매뉴얼·개인정보는 공개 자료와 분리합니다.</span><span class="status pending">등록 예정</span></div>`;
  }).join("");
}

function renderProject(id) {
  const project = state.data.projects.find((item) => item.id === id);
  if (!project) {
    return `<section class="page wrap"><p class="kicker">404</p><h1>서비스를 찾을 수 없습니다</h1><p><a href="#/services">행정서비스로</a></p></section>`;
  }
  const domain = domainOf(project);
  const meta = statusMeta(project);
  const github = project.githubUrl
    ? `<a class="ghost" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>`
    : `<span class="aka">GitHub 최종발표 후 등록</span>`;
  const features = (project.features || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const history = project.history.map((entry) => `
    <li><time>${escapeHtml(entry.date)}</time><strong>${escapeHtml(entry.title)}</strong><p>${escapeHtml(entry.note)}</p></li>
  `).join("");
  const aka = project.aka ? `<p class="aka">${escapeHtml(project.aka)}</p>` : "";
  document.title = `${project.brand} · ${project.function} · PA Innovation Lab`;

  return `
    <section class="page wrap">
      <p class="crumbs"><a href="#/services">행정서비스</a> · ${escapeHtml(domain.name)}</p>
      <p class="kicker">${escapeHtml(project.id)} · ${escapeHtml(domain.name)}</p>
      <div class="project-title">
        <h1 class="brand">${escapeHtml(project.brand)}</h1>
        ${aka}
        <p class="function" style="font-size:20px;margin-top:8px;">${escapeHtml(project.function)}</p>
        <div class="card-meta" style="margin-top:12px;">${statusBadge(project)}<span class="aka">${escapeHtml(meta.help)} · 최근 업데이트 ${escapeHtml(project.updatedAt)}</span></div>
      </div>
      <div class="btn-row">
        <a class="solid" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">서비스 이용</a>
        <a class="ghost" href="#/propose">서비스 개선의견</a>
        ${github}
      </div>
      <div class="prose">
        <h2>개발 배경 · 행정문제</h2>
        <p>${escapeHtml(project.problem)}</p>
        <h2>서비스와 이용 대상</h2>
        <p>${escapeHtml(project.solution)}</p>
        <p>이용 대상: ${escapeHtml(project.audience)}</p>
        <h2>주요 기능</h2>
        <ul>${features}</ul>
        <h2>베타테스트 평가 포인트</h2>
        <p>${escapeHtml(project.evalFocus)}</p>
        <h2>프로젝트 아카이브</h2>
        <p>2026학년도 제1기 성과입니다. 발표자료와 매뉴얼은 최종발표 이후 이 폴더에 넣습니다.</p>
      </div>
      <div class="slots">${artifactSlots(project)}</div>
      <div class="prose">
        <h2>개선이력</h2>
        <ul class="timeline">${history}</ul>
        <h2>후속 발전과제</h2>
        <p>베타테스트 의견을 모아 시범운영 후보를 고르고, 미구현 기능은 차기 피실무프로젝트에서 이어 갑니다.</p>
      </div>
    </section>
  `;
}

function renderArchive() {
  document.title = "프로젝트 아카이브 · PA Innovation Lab";
  const cards = state.data.projects.map((project) => `
    <article class="archive-row">
      <span class="num">${escapeHtml(project.id)}</span>
      <div>
        <strong>${escapeHtml(project.brand)}</strong>
        <p>${escapeHtml(project.function)}</p>
      </div>
      ${statusBadge(project)}
      <a href="#/projects/${project.id}">상세</a>
    </article>
  `).join("");
  return `
    <section class="page wrap">
      <p class="kicker">Knowledge archive</p>
      <h1>프로젝트 아카이브</h1>
      <p class="lede">피실무프로젝트 성과를 학과 지식자산으로 남깁니다. 연도·학기별로 쌓고, 관리자 매뉴얼과 개인정보는 공개 자료와 분리합니다.</p>
      <div class="year-block">
        <h2>2026학년도 · 제1기</h2>
        <p class="aka">학생중심 교육행정 혁신 프로젝트 · 8개 서비스</p>
        <div class="archive-list">${cards}</div>
      </div>
      <div class="year-block muted-block">
        <h2>2027학년도 · 제2기</h2>
        <p>기존 서비스 개선과 신규 프로젝트를 이곳에 추가합니다.</p>
      </div>
      <div class="year-block muted-block">
        <h2>2028학년도 · 제3기</h2>
        <p>신규 서비스 확대와 우수 서비스 운영 성과를 축적합니다.</p>
      </div>
    </section>
  `;
}

function savedProposals() {
  try {
    return JSON.parse(localStorage.getItem("pa-lab-proposals") || "[]");
  } catch {
    return [];
  }
}

function renderPropose() {
  document.title = "혁신 제안센터 · PA Innovation Lab";
  const options = PROPOSE_TYPES.map((type) => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join("");
  const list = savedProposals().map((item) => `
    <li><strong>${escapeHtml(item.type)}</strong> · ${escapeHtml(item.title)}<p>${escapeHtml(item.body)}</p><span class="aka">이 브라우저에만 저장됨 · ${escapeHtml(item.at)}</span></li>
  `).join("") || `<li class="aka">아직 이 브라우저에 저장된 시제품 제안이 없습니다.</li>`;

  return `
    <section class="page wrap">
      <p class="kicker">Student voice</p>
      <h1>혁신 제안센터</h1>
      <p class="lede">학과행정에서 겪은 불편을 제안하고, 검토·반영 여부를 확인하는 환류 창구입니다. 지금은 1단계 시제품이라 접수가 학과 시스템에 전달되지 않습니다.</p>
      <ol class="process">
        <li><strong>1. 제안 접수</strong><span>행정문제와 개선 아이디어</span></li>
        <li><strong>2. 학과 검토</strong><span>필요성·실현가능성</span></li>
        <li><strong>3. 처리방향</strong><span>즉시 개선 / 후속 검토 / 프로젝트 주제</span></li>
        <li><strong>4. 구현</strong><span>학과 개선 또는 피실무 연계</span></li>
        <li><strong>5. 결과 환류</strong><span>반영 여부·미반영 사유</span></li>
      </ol>
      <form id="propose-form" class="propose-form">
        <label>제안 유형
          <select name="type" required>${options}</select>
        </label>
        <label>제목
          <input name="title" required maxlength="80" placeholder="한 줄로 문제를 적어 주세요">
        </label>
        <label>내용
          <textarea name="body" required rows="5" placeholder="어떤 불편이 있는지, 어떻게 바꾸면 좋을지"></textarea>
        </label>
        <p class="note">시제품 저장은 이 브라우저의 로컬 저장소에만 남습니다. 학번·이름 등 개인정보는 적지 마세요. 학과 접수는 2단계에서 연동합니다.</p>
        <button class="solid" type="submit">제안 시제품 저장</button>
        <p id="propose-msg" class="aka" hidden></p>
      </form>
      <h2 class="section-title">이 브라우저에 남은 시제품 제안</h2>
      <ul class="timeline" id="propose-list">${list}</ul>
    </section>
  `;
}

function stopHomeSpotlight() {
  if (state.homeTimer) {
    clearInterval(state.homeTimer);
    state.homeTimer = null;
  }
  if (state.homeCleanup) {
    state.homeCleanup();
    state.homeCleanup = null;
  }
}

function bindHome() {
  stopHomeSpotlight();
  const strip = document.getElementById("service-strip");
  if (!strip) return;
  const chips = [...strip.querySelectorAll(".launch-chip")];
  if (!chips.length) return;
  chips.forEach((chip, index) => chip.classList.toggle("is-live", index === 0));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let index = 0;
  let paused = false;
  const tick = () => {
    if (paused) return;
    chips[index].classList.remove("is-live");
    index = (index + 1) % chips.length;
    chips[index].classList.add("is-live");
  };
  state.homeTimer = setInterval(tick, 3000);
  const pause = () => { paused = true; };
  const resume = () => { paused = false; };
  const onFocusOut = (event) => {
    if (!strip.contains(event.relatedTarget)) resume();
  };
  strip.addEventListener("mouseenter", pause);
  strip.addEventListener("mouseleave", resume);
  strip.addEventListener("focusin", pause);
  strip.addEventListener("focusout", onFocusOut);
  state.homeCleanup = () => {
    strip.removeEventListener("mouseenter", pause);
    strip.removeEventListener("mouseleave", resume);
    strip.removeEventListener("focusin", pause);
    strip.removeEventListener("focusout", onFocusOut);
  };
}

function bindPropose() {
  const form = document.getElementById("propose-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const next = savedProposals();
    next.unshift({
      type: String(data.get("type") || ""),
      title: String(data.get("title") || "").trim(),
      body: String(data.get("body") || "").trim(),
      at: new Date().toISOString().slice(0, 10)
    });
    localStorage.setItem("pa-lab-proposals", JSON.stringify(next.slice(0, 20)));
    const msg = document.getElementById("propose-msg");
    msg.hidden = false;
    msg.textContent = "이 브라우저에 저장했습니다. 학과 담당자에게는 아직 전달되지 않습니다.";
    form.reset();
    document.getElementById("propose-list").innerHTML = savedProposals().map((item) => `
      <li><strong>${escapeHtml(item.type)}</strong> · ${escapeHtml(item.title)}<p>${escapeHtml(item.body)}</p><span class="aka">이 브라우저에만 저장됨 · ${escapeHtml(item.at)}</span></li>
    `).join("");
  });
}

function renderPlan() {
  document.title = "구축계획 · PA Innovation Lab";
  return `
    <section class="page wrap prose">
      <p class="kicker">Build plan</p>
      <h1>학생이 발견하고, 학생이 설계하며,<br>학생과 함께 발전하는 교육행정</h1>
      <p>PA Innovation Lab은 8개 조 프로그램을 모아 두는 홈페이지가 아니라, 학생이 교육행정의 수요자·설계자·혁신 주체로 참여하는 학과 플랫폼입니다. 기존 학과 홈페이지를 대체하지 않고, 홈페이지가 담지 못하는 학생중심 행정서비스를 보완합니다.</p>
      <h2>기존 홈페이지와의 차이</h2>
      <p>학과 홈페이지는 소개와 공지, 정보 전달이 중심입니다. 이 플랫폼은 맞춤형 행정서비스, 양방향 환류, 지속적인 검증과 개선, 학생 수요와 데이터 기반 의사결정을 목표로 합니다.</p>
      <h2>단계별 구축</h2>
    </section>
    <section class="wrap stage-grid">
      <article class="stage current"><p class="num">1단계</p><h3>통합 포털</h3><p>8개 서비스 연결, 소개, 아카이브. 지금 보는 시제품입니다.</p></article>
      <article class="stage"><p class="num">2단계</p><h3>제안·운영관리</h3><p>겨울방학. 제안센터 연동, 평가, 관리자, 개선이력.</p></article>
      <article class="stage"><p class="num">3단계</p><h3>데이터 행정</h3><p>2027-1. 이용통계, 수요 분석, 시범운영 선정.</p></article>
      <article class="stage"><p class="num">4단계</p><h3>선별 통합</h3><p>2027 이후. 통합 로그인·공통 데이터·AI 지원은 여기서 검토합니다.</p></article>
    </section>
    <section class="page wrap prose" style="padding-top:24px;">
      <h2>1단계에서 하지 않는 일</h2>
      <p>통합 학생 로그인, 8개 서비스 DB 통합, 개인 맞춤 대시보드, 공식 학사시스템 연동, AI 종합상담은 유보합니다. 개인정보와 공식 학사정보를 다루는 기능은 검증과 학과 결정 뒤에 엽니다.</p>
      <h2>피실무프로젝트 선순환</h2>
      <p>학생 제안 → 문제 발견 → 차기 주제 선정 → 기존 서비스 개선 또는 신규 개발 → 정책평가 → 아카이브 축적 → 다시 제안으로 이어집니다.</p>
      <p class="note">관리자 화면에서 서비스를 등록·수정하는 기능은 2단계입니다. 지금은 <code>data/projects.json</code>과 조별 독립 배포 URL로 연결합니다.</p>
    </section>
  `;
}

function render() {
  const route = parseRoute();
  const app = document.getElementById("app");
  stopHomeSpotlight();
  setCurrentNav(route);
  const views = {
    home: renderHome,
    services: () => renderServices(route.domainId),
    project: () => renderProject(route.id),
    propose: renderPropose,
    archive: renderArchive,
    about: renderAbout,
    plan: renderPlan
  };
  if (route.name === "home") {
    document.title = "PA Innovation Lab · 학생중심 교육행정 혁신 플랫폼";
  }
  app.innerHTML = (views[route.name] || renderHome)();
  if (route.name === "home") bindHome();
  if (route.name === "propose") bindPropose();
  window.scrollTo(0, 0);
}

async function boot() {
  const app = document.getElementById("app");
  try {
    const response = await fetch("data/projects.json", { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    state.data = await response.json();
    render();
    window.addEventListener("hashchange", render);
  } catch (error) {
    app.innerHTML = `
      <section class="page wrap">
        <p class="kicker">Local preview</p>
        <h1>카탈로그를 읽지 못했습니다</h1>
        <p class="lede">로컬에서는 웹 서버로 열어 주세요.</p>
        <p><code>powershell -ExecutionPolicy Bypass -File .\\scripts\\serve.ps1</code></p>
      </section>
    `;
    console.error(error);
  }
}

boot();
