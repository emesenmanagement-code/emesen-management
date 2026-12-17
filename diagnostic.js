/* Emesen Project Health Diagnostic. Questions, scoring and report text are in the Component class below. */
(function () {
  var mount = document.getElementById('diag-app');
  if (!mount) return;
  var queued = false;
  function schedule() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; paint(); }); }
  class DCLogic {
    constructor() { this.props = {}; this.state = {}; }
    setState(u, cb) { var p = typeof u === 'function' ? u(this.state) : u; Object.assign(this.state, p); schedule(); if (cb) cb(); }
    forceUpdate() { schedule(); }
  }
class Component extends DCLogic {
  testimonials = [
    { quote: "Very insightful. One of my main takeaways was the need to be direct and specific: be hard on the issue, not the person. The use of practical examples made the session very practical.", name: "Taonga", role: "Financial Planning and Analysis Manager" },
    { quote: "Very informative session.", name: "Chilombo", role: "Lawyer" }
  ];
  state = {
    page: 'home',
    tIndex: 0,
    evIndex: 0,
    phase: 'intro',           // intro | sector | subsector | quiz | gate | report
    sector: null,             // 'business' | 'ngo'
    subsector: null,
    otherSubsector: '',
    qIndex: 0,
    answers: [null, null, null, null, null, null],
    name: '',
    email: '',
    emailErr: '',
  };

  questions = [
    { pillar: 'Purpose & Direction', bar: 'Purpose & Direction',
      variants: {
        business: {
          q: 'How clear and shared is the commercial purpose behind this project?',
          options: [
            { l: 'A', t: 'Clear to everyone, and still worth the investment', s: 3 },
            { l: 'B', t: 'Understood at leadership level, fuzzier further down', s: 2 },
            { l: 'C', t: "People involved couldn't consistently explain the business case", s: 1 },
          ] },
        ngo: {
          q: 'How clear and shared is the mission or beneficiary purpose behind this project?',
          options: [
            { l: 'A', t: 'Clear to everyone, and still feels true to the mission', s: 3 },
            { l: 'B', t: 'Understood by leadership, fuzzier among field staff', s: 2 },
            { l: 'C', t: "People involved couldn't consistently explain who it's for or why", s: 1 },
          ] },
      } },
    { pillar: 'Scope & Clarity', bar: 'Scope & Clarity',
      variants: {
        business: {
          q: "How clearly is your project's scope and definition of 'done' documented?",
          options: [
            { l: 'A', t: 'A single source of truth, signed off by stakeholders', s: 3 },
            { l: 'B', t: 'Mostly documented, with a few gray areas', s: 2 },
            { l: 'C', t: 'Informal, verbal, or still evolving', s: 1 },
          ] },
        ngo: {
          q: 'Do you have a simple written overview of the project (problem, goals, scope, risks and constraints) that your team and stakeholders actually use?',
          options: [
            { l: 'A', t: 'Yes, written down and shared with the team and stakeholders', s: 3 },
            { l: 'B', t: 'Some of it exists, but scattered across emails or heads', s: 2 },
            { l: 'C', t: "No, it's understood informally, if at all", s: 1 },
          ] },
      } },
    { pillar: 'Timeline & Execution', bar: 'Timeline & Execution',
      variants: {
        business: {
          q: 'How is your project tracking against its original timeline?',
          options: [
            { l: 'A', t: 'On schedule or ahead', s: 3 },
            { l: 'B', t: 'Slipping, but actively managed', s: 2 },
            { l: 'C', t: 'Consistently behind, with no reliable forecast', s: 1 },
          ] },
        ngo: {
          q: 'Do you have a visual timeline that breaks milestones into tasks your team and funders can follow?',
          options: [
            { l: 'A', t: 'Yes, and we track and update it regularly', s: 3 },
            { l: 'B', t: 'A rough one exists, but it drifts out of date', s: 2 },
            { l: 'C', t: 'No shared timeline, deadlines feel arbitrary', s: 1 },
          ] },
      } },
    { pillar: 'Resource & Budget', bar: 'Resource & Budget',
      variants: {
        business: {
          q: 'How confident are you in your current budget and resourcing?',
          options: [
            { l: 'A', t: 'Tracked, forecasted, and healthy', s: 3 },
            { l: 'B', t: 'Roughly on track, with occasional surprises', s: 2 },
            { l: 'C', t: 'Reactive, with frequent overruns', s: 1 },
          ] },
        ngo: {
          q: 'How confident are you in your current funding and resourcing, including donor timelines?',
          options: [
            { l: 'A', t: 'Funded, forecasted, and disbursements are on time', s: 3 },
            { l: 'B', t: 'Roughly on track, with occasional funding gaps or delays', s: 2 },
            { l: 'C', t: 'Reactive, with frequent shortfalls or late disbursements', s: 1 },
          ] },
      } },
    { pillar: 'Stakeholder Alignment', bar: 'Stakeholder Alignment',
      variants: {
        business: {
          q: 'How aligned are stakeholders, including leadership, clients, and delivery teams, on priorities and trade-offs?',
          options: [
            { l: 'A', t: 'Strong consensus, decisions are clear', s: 3 },
            { l: 'B', t: 'Generally aligned, but decisions are slow', s: 2 },
            { l: 'C', t: 'Competing agendas and frequent rework', s: 1 },
          ] },
        ngo: {
          q: 'How aligned are your stakeholders, including donors, board, partners, and beneficiaries, on priorities and trade-offs?',
          options: [
            { l: 'A', t: 'Strong consensus, donor and community priorities are aligned', s: 3 },
            { l: 'B', t: 'Generally aligned, but decisions are slow across partners', s: 2 },
            { l: 'C', t: 'Competing agendas between donors, board and community', s: 1 },
          ] },
      } },
    { pillar: 'Team & Collaboration', bar: 'Team & Collaboration',
      variants: {
        business: {
          q: 'How clearly do people know what they own, and how well does the team work together?',
          options: [
            { l: 'A', t: 'Roles are clear and the team collaborates well', s: 3 },
            { l: 'B', t: 'Mostly clear, with some overlap or friction', s: 2 },
            { l: 'C', t: 'Unclear ownership, decisions stall often', s: 1 },
          ] },
        ngo: {
          q: 'Across staff and partners, is it clear who is responsible, accountable, consulted and informed on each task?',
          options: [
            { l: 'A', t: "Yes, it's mapped out and holds up under turnover", s: 3 },
            { l: 'B', t: 'Mostly clear for staff, murkier for partners', s: 2 },
            { l: 'C', t: 'Unclear, duplicated effort or dropped tasks are common', s: 1 },
          ] },
      } },
    { pillar: 'Risk & Visibility', bar: 'Risk & Visibility',
      variants: {
        business: {
          q: 'How well do you anticipate and surface risks before they hit?',
          options: [
            { l: 'A', t: 'Proactively, we track risks and get early warning', s: 3 },
            { l: 'B', t: 'Reactively, but we usually contain them', s: 2 },
            { l: 'C', t: 'Surprises derail us on a regular basis', s: 1 },
          ] },
        ngo: {
          q: 'Do you keep a running record of risks, obstacles and key decisions, especially where vulnerable communities or partners are involved?',
          options: [
            { l: 'A', t: 'Yes, reviewed regularly with clear owners', s: 3 },
            { l: 'B', t: 'Informally tracked, not consistently reviewed', s: 2 },
            { l: 'C', t: 'No log, issues surface only once they hit', s: 1 },
          ] },
      } },
    { pillar: 'Process & Communication', bar: 'Process & Comms',
      variants: {
        business: {
          q: 'How reliable is your cadence of reporting and communication?',
          options: [
            { l: 'A', t: 'Consistent and trusted by the team', s: 3 },
            { l: 'B', t: "It exists, but it's inconsistent", s: 2 },
            { l: 'C', t: 'Ad hoc or largely absent', s: 1 },
          ] },
        ngo: {
          q: 'How reliable is your reporting cadence to funders, board and community, and does it hold up through staff turnover?',
          options: [
            { l: 'A', t: 'Consistent, documented, and survives handoffs', s: 3 },
            { l: 'B', t: "It happens, but relies on one or two people's memory", s: 2 },
            { l: 'C', t: 'Ad hoc, knowledge is lost when people leave', s: 1 },
          ] },
      } },
    { pillar: 'Adaptability & Change', bar: 'Adaptability & Change',
      variants: {
        business: {
          q: 'How well does the project respond when plans need to change?',
          options: [
            { l: 'A', t: 'We adapt smoothly without losing momentum', s: 3 },
            { l: 'B', t: 'We adapt, but it costs time and rework', s: 2 },
            { l: 'C', t: 'Change knocks us off course each time', s: 1 },
          ] },
        ngo: {
          q: 'When funding, staffing or community needs shift mid-project, how well does the team adapt?',
          options: [
            { l: 'A', t: 'We adjust smoothly and keep momentum', s: 3 },
            { l: 'B', t: 'We adapt, but it costs time and morale', s: 2 },
            { l: 'C', t: 'Shifts regularly derail the project', s: 1 },
          ] },
      } },
    { pillar: 'Results & Impact', bar: 'Results & Impact',
      variants: {
        business: {
          q: "How confident are you that this project's results will hold up and deliver lasting business value?",
          options: [
            { l: 'A', t: 'Visible progress, and value should stick', s: 3 },
            { l: 'B', t: 'Some progress, but durability is uncertain', s: 2 },
            { l: 'C', t: 'Little visible progress or lasting value yet', s: 1 },
          ] },
        ngo: {
          q: 'Can you clearly show, with evidence and not just a sense of it, the impact this project is having on the people it serves?',
          options: [
            { l: 'A', t: 'Yes, we track outcomes and can demonstrate impact', s: 3 },
            { l: 'B', t: 'We see progress, but measurement is informal or inconsistent', s: 2 },
            { l: 'C', t: "We can't clearly demonstrate impact yet", s: 1 },
          ] },
      } },
  ];

  teasers = {
    business: [
      'Get purpose and success criteria written down and repeated consistently, so the whole team is rowing the same direction.',
      'Lock a single source of truth and a signed definition of done, so the team stops building toward a moving target.',
      'Rebuild a forecast you can actually trust, with a way to surface slippage early instead of at the deadline.',
      'Move from reactive spend to a forecasted, defensible resourcing plan that holds up under scrutiny.',
      'Turn alignment into a repeatable process rather than a recurring meeting, so decisions stick.',
      'Clarify ownership and tighten the decision loop so work stops stalling on "who calls this."',
      'Stand up a lightweight risk register that gives you early warning instead of last-minute surprises.',
      'Establish a reporting rhythm people actually trust, so status is shared instead of chased.',
      'Build a change-handling routine so scope shifts get absorbed instead of derailing the plan.',
      'Put a simple sustainability check in place so results are built to last past project close.',
    ],
    ngo: [
      'Write down a simple one-page overview covering problem, goals, scope, risks and constraints, so staff, board and community share the same picture.',
      'Break the work into clear phases and tasks so nothing falls through the cracks between team members.',
      'Build a shared timeline that survives handoffs, visible to funders, board and the team, not just in one person\u2019s head.',
      'Clarify who owns each decision so donor and community priorities don\u2019t compete for the same call.',
      'Map out who does the work, who signs off, who\u2019s consulted, and who just needs updates, so ownership survives staff turnover.',
      'Stand up a simple running record of risks, actions, issues and decisions, reviewed on a regular cadence.',
      'Build a reporting rhythm that survives staff turnover, so funders and board get consistent updates without relying on memory.',
      'Create a lightweight change routine so funding or staffing shifts get absorbed without losing team morale.',
      'Run a short reflection session at each milestone to capture lessons before turnover erases them.',
      'Put a lightweight way to track and evidence outcomes in place, so impact is demonstrable to funders and lasts beyond the project.',
    ],
  };

  bands = {
    optimal: {
      label: 'Optimal · On Track',
      color: '#1f8a5b', bg: '#eef8f1', border: '#bfe3cf',
      summary: 'Your project shows strong fundamentals across the board. Scope is clear, delivery is tracking, and your team is moving in the same direction. The opportunity now is to protect that momentum and sharpen the few areas still maturing, before they turn into friction.',
      fixFirst: {
        business: "We'd help you systematize what's already working and close the last few gaps before they start to cost you.",
        ngo: "We'd help you document what's already working so it survives staff and funding transitions, and close the last few gaps before they start to cost you.",
      },
    },
    atrisk: {
      label: 'At Risk · Minor Friction',
      color: '#C2410C', bg: '#fbf1e7', border: '#f0d8bf',
      summary: "There's real momentum here, but a few pillars are quietly dragging. Nothing is critical yet, which is exactly why now is the moment to act. Small structural fixes today prevent the slow drift that derails delivery later.",
      fixFirst: {
        business: "We'd start with your weakest pillar and work outward, restoring delivery without disrupting what's already working.",
        ngo: "We'd start with your weakest pillar and work outward, restoring delivery without adding process your team doesn't have capacity for.",
      },
    },
    critical: {
      label: 'Critical · Intervention Needed',
      color: '#c0392b', bg: '#fdeeec', border: '#f0c5bf',
      summary: "Several core pillars are under strain, and your project is likely absorbing more friction than it should. This isn't about effort, it's structural. The encouraging part: focused intervention on the weakest pillars can restore delivery faster than another tool or process rollout.",
      fixFirst: {
        business: 'We\u2019d triage the weakest pillars first and stabilize delivery fast, then rebuild the structure underneath.',
        ngo: 'We\u2019d triage the weakest pillars first to protect community trust and funder confidence, then rebuild the structure underneath.',
      },
    },
  };

  getQ(i) {
    const q = this.questions[i];
    if (q.variants) return q.variants[this.state.sector || 'business'];
    return q;
  }

  // Add new events here. Upcoming events show first (soonest first); past events move to the back automatically.
  eventsData = [
    { date: '2026-11-25T17:30', time: '17:30–18:45', kind: 'Free masterclass · Online', title: 'Who Manages the Project Manager?', subtitle: 'Navigating Burnout, Pressure and Mental Wellness in Project Work', speaker: 'Dr Clinton Kadochi, MD', speakerUrl: 'https://www.linkedin.com/in/clinton-kadochi-m-d-850942116', role: 'mental health practitioner and psychotherapist.', photo: 'assets/speaker-kadochi.jpg', ctaText: 'Register for free', url: 'https://calendar.app.google/e3uVDex9GgMkkgTb7', recap: 'https://www.linkedin.com/company/emesen-management/' },
    { date: '2026-09-24T17:30', time: '17:30–18:30', kind: 'Free masterclass · Google Meet', title: 'Communication as a Leadership Tool', speaker: 'Kapalu Mutenda', speakerUrl: '', role: 'TEDx Lusaka MC and communication coach.', photo: 'assets/speaker-kapalu.png', url: 'https://calendar.app.google/xGs2avdxisytpCc87', recap: 'https://www.linkedin.com/company/emesen-management/' },
  ];
  getEvents() {
    const now = Date.now();
    const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const D = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const list = this.eventsData.map(e => ({ ...e, t: new Date(e.date).getTime() }));
    const up = list.filter(e => e.t >= now).sort((a, b) => a.t - b.t);
    const past = list.filter(e => e.t < now).sort((a, b) => b.t - a.t);
    return [...up, ...past].map(e => {
      const d = new Date(e.t), isPast = e.t < now;
      return { ...e, hasLink: !!e.speakerUrl, noLink: !e.speakerUrl, bg: e.photo ? "url('" + e.photo + "')" : 'none', day: String(d.getDate()).padStart(2, '0'), month: M[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(),
        status: isPast ? 'Past event' : 'Upcoming', badgeBg: isPast ? 'rgba(255,255,255,.92)' : '#EA580C', badgeInk: isPast ? '#4B5862' : '#fff',
        filter: isPast ? 'grayscale(.55)' : 'none', opacity: isPast ? .85 : 1,
        cta: isPast ? 'See highlights' : (e.ctaText || 'Reserve your seat'), url: isPast ? (e.recap || e.url) : e.url,
        ctaBg: isPast ? '#fff' : '#0F2A38', ctaInk: isPast ? '#0F2A38' : '#fff' };
    });
  }
  evPerView() { return typeof window !== 'undefined' && window.innerWidth < 860 ? 1 : 2; }
  _initCalendly() {
    const el = document.getElementById('cal-embed');
    if (window.Calendly && el && !el.dataset.cinit) {
      el.dataset.cinit = '1';
      window.Calendly.initInlineWidget({ url: 'https://calendly.com/emesenmanagement/30min', parentElement: el });
      return;
    }
    this._ctries = (this._ctries || 0) + 1;
    if (this._ctries < 40) setTimeout(() => this._initCalendly(), 150);
  }

  subsectors = {
    business: ['Hospitality', 'Construction', 'Retail & Trade', 'Technology', 'Manufacturing', 'Professional Services', 'Agriculture', 'Other'],
    ngo: ['Health', 'Youth Development', 'Economic Empowerment', 'Education', 'Environment & Climate', 'Humanitarian & Relief', 'Governance & Advocacy', 'Other'],
  };

  STORE_KEY = 'emesen_diag_progress_v1';

  PAGES = { top: 'home', intro: 'home', services: 'home', 'health-check': 'home', pathways: 'home', clients: 'home', meet: 'home', talk: 'home', about: 'approach', diagnostic: 'diagnostic', academy: 'events', events: 'events', testimonials: 'events', insights: 'insights', contact: 'contact' };
  PAGE_ORDER = [
    { key: 'home', href: '#top', title: 'Home' },
    { key: 'approach', href: '#about', title: 'Our approach' },
    { key: 'diagnostic', href: '#diagnostic', title: 'Take the project health diagnostic' },
    { key: 'events', href: '#academy', title: 'Emesen Academy' },
    { key: 'insights', href: '#insights', title: 'Insights & thought pieces' },
    { key: 'contact', href: '#contact', title: "Let's talk" },
  ];
  pageFromHash() { const id = (window.location.hash || '').slice(1); return { id, page: this.PAGES[id] || 'home' }; }
  _onHash = () => {
    const { id, page } = this.pageFromHash();
    const changed = page !== this.state.page;
    this.setState({ page }, () => requestAnimationFrame(() => {
      const el = id && id !== 'top' ? document.getElementById(id) : null;
      const first = this.PAGE_ORDER.find(p => p.key === page);
      const isFirst = !el || (first && first.href === '#' + id);
      window.scrollTo({ top: isFirst ? 0 : el.getBoundingClientRect().top + window.scrollY - 78, behavior: changed ? 'auto' : 'smooth' });
    }));
  };
  _scanReveal() {
    if (!this._io) return;
    document.querySelectorAll('[data-reveal]:not([data-obs])').forEach(el => { el.setAttribute('data-obs', ''); this._io.observe(el); });
  }
  componentDidUpdate(_, prev) {
    this._scanReveal();
    if (prev.page !== this.state.page && this.state.page === 'contact') { this._ctries = 0; this._initCalendly(); }
  }
  tGo(d) {
    const n = this.testimonials.length;
    this.setState({ tFade: true });
    clearTimeout(this._tFadeT);
    this._tFadeT = setTimeout(() => this.setState(s => ({ tIndex: (s.tIndex + d + n) % n, tFade: false })), 350);
    this._tLast = Date.now();
  }
  componentWillUnmount() { clearInterval(this._tAuto); clearTimeout(this._tFadeT); window.removeEventListener('resize', this._onResize); window.removeEventListener('hashchange', this._onHash); if (this._io) this._io.disconnect(); }
  componentDidMount() {
    this._onResize = () => this.forceUpdate();
    window.addEventListener('resize', this._onResize);
    window.addEventListener('hashchange', this._onHash);
    this._tLast = Date.now();
    this._tAuto = setInterval(() => { if (!this._tPaused && Date.now() - this._tLast > 6500 && this.testimonials.length > 1) this.tGo(1); }, 500);
    this.setState({ page: this.pageFromHash().page });
    if ('IntersectionObserver' in window) {
      this._io = new IntersectionObserver((entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-in', ''); this._io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      document.documentElement.setAttribute('data-rv', '');
      this._scanReveal();
    }
    this._initCalendly();
    try {
      const saved = JSON.parse(localStorage.getItem(this.STORE_KEY) || 'null');
      if (saved && saved.phase && saved.phase !== 'report') this.setState(saved);
    } catch (e) {}
  }

  persist(extra) {
    try {
      const s = { ...this.state, ...(extra || {}) };
      localStorage.setItem(this.STORE_KEY, JSON.stringify({ phase: s.phase, sector: s.sector, subsector: s.subsector, otherSubsector: s.otherSubsector, qIndex: s.qIndex, answers: s.answers, name: s.name, email: s.email }));
    } catch (e) {}
  }

  SHEET_URL = 'https://script.google.com/macros/s/AKfycbxGwfCv95V1HHPBiOpTqllHXCPnDRs2dcLLxb53-E0ACerrKHJ0K25BVb8wADo6HDuo/exec';

  ping(event) {
    fetch(this.SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ event, sector: this.state.sector || '', subsector: this.state.subsector || '', qIndex: this.state.qIndex }),
    }).catch(() => {});
  }

  onStart = () => { this.ping('start'); this.setState({ phase: 'sector' }, () => this.persist()); };
  onSector = (sector) => { this.setState({ phase: 'subsector', sector }, () => this.persist()); };
  onSubsector = (subsector) => {
    if (subsector === 'Other') { this.setState({ subsector }, () => this.persist()); return; }
    this.ping('sector_selected');
    this.setState({ phase: 'quiz', qIndex: 0, subsector }, () => this.persist());
  };
  onOtherSubsector = (e) => this.setState({ otherSubsector: e.target.value });
  onBack = () => {
    if (this.state.qIndex > 0) this.setState({ qIndex: this.state.qIndex - 1 }, () => this.persist());
    else this.setState({ phase: 'intro' }, () => this.persist());
  };
  select(i) {
    const answers = this.state.answers.slice();
    answers[this.state.qIndex] = i;
    this.setState({ answers }, () => this.persist());
  }
  onNext = () => {
    const { qIndex, answers } = this.state;
    if (answers[qIndex] == null) return;
    if (qIndex < this.questions.length - 1) {
      this.setState({ qIndex: qIndex + 1 }, () => this.persist());
    } else if (this.requireEmail()) {
      this.ping('quiz_complete');
      this.setState({ phase: 'gate' }, () => this.persist());
    } else {
      this.setState({ phase: 'report' }, () => { this.persist(); this.submitLead(); });
    }
  };
  onName = (e) => this.setState({ name: e.target.value });
  onEmail = (e) => this.setState({ email: e.target.value, emailErr: '' });
  onReveal = () => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.state.email.trim());
    if (!ok) { this.setState({ emailErr: 'Please enter a valid email address.' }); return; }
    this.setState({ phase: 'report' }, () => { this.persist(); this.submitLead(); });
  };

  submitLead() {
    if (this._leadSent) return;
    this._leadSent = true;
    const r = this.computeReport();
    const payload = {
      name: r.name || '(not provided)',
      email: r.email || '(not provided)',
      sector: r.sectorOnly,
      score: `${r.score} / ${r.maxScore}`,
      subsector: r.subsectorLabel || '(not provided)',
      status: r.band.label,
      weakest_pillar: r.isPerfect ? 'none — all pillars strong' : r.lowestName,
      pillar_breakdown: r.pillars.map(p => `${p.name}: ${p.score}/3`).join(' | '),
      date: r.date,
    };
    fetch(this.SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }
  onRetake = () => { this._leadSent = false; try { localStorage.removeItem(this.STORE_KEY); } catch (e) {} this.setState({ phase: 'intro', qIndex: 0, sector: null, subsector: null, otherSubsector: '', answers: [null, null, null, null, null, null], emailErr: '' }); };

  onSend = () => {
    const g = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    const n = g('contact-name'), e = g('contact-email'), m = g('contact-msg');
    const subject = encodeURIComponent('Project enquiry' + (n ? ' from ' + n : ''));
    const body = encodeURIComponent((m || '(no message)') + (e ? '\n\nReply to: ' + e : ''));
    window.location.href = `mailto:emesenmanagement@gmail.com?subject=${subject}&body=${body}`;
  };

  requireEmail() { return this.props.requireEmail ?? true; }

  // shared score/band/pillar computation used by both the on-screen report and the export actions
  computeReport() {
    const { answers, name, email, sector, subsector, otherSubsector } = this.state;
    const effSubsector = subsector === 'Other' && otherSubsector ? otherSubsector.trim() : subsector;
    const total = this.questions.length;
    const scores = this.questions.map((_, i) => {
      const a = answers[i];
      return a == null ? 0 : this.getQ(i).options[a].s;
    });
    const score = scores.reduce((a, b) => a + b, 0);
    const maxScore = total * 3;
    let bandKey = 'critical';
    if (score >= 25) bandKey = 'optimal';
    else if (score >= 17) bandKey = 'atrisk';
    const band = this.bands[bandKey];
    let lowIdx = 0;
    for (let i = 1; i < scores.length; i++) if (scores[i] < scores[lowIdx]) lowIdx = i;
    const isPerfect = scores.every(s => s === 3);
    const pillars = this.questions.map((qq, i) => ({ name: qq.pillar, score: scores[i] }));
    const teaserSet = this.teasers[sector || 'business'];
    return {
      name: (name || '').trim(), email: (email || '').trim(),
      sectorLabel: (sector === 'ngo' ? 'NGO / Social Impact' : 'Business / Commercial') + (effSubsector ? ' \u2014 ' + effSubsector : ''),
      sectorOnly: sector === 'ngo' ? 'NGO / Social Impact' : 'Business / Commercial',
      subsectorLabel: effSubsector || '',
      score, maxScore, band, pillars,
      isPerfect,
      lowestName: isPerfect ? null : this.questions[lowIdx].pillar,
      lowestTeaser: isPerfect ? null : teaserSet[lowIdx],
      fixFirstText: band.fixFirst[sector || 'business'],
      date: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
    };
  }

  onDownload = () => {
    const r = this.computeReport();
    const win = window.open('', '_blank');
    if (!win) return;
    const rows = r.pillars.map(p => `
      <tr>
        <td style="padding:6px 0;font-size:13px;color:#3c4654;width:170px">${p.name}</td>
        <td style="padding:6px 0"><div style="background:#f0ece4;border-radius:999px;height:9px;overflow:hidden"><div style="width:${(p.score/3)*100}%;height:100%;background:${p.name===r.lowestName?'#EA580C':'#0F2A38'};border-radius:999px"></div></div></td>
      </tr>`).join('');
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Project Health Status Report</title>
      <style>
        body{font-family:Arial,Helvetica,sans-serif;color:#0F2A38;max-width:640px;margin:40px auto;padding:0 20px}
        h1{font-size:22px;margin:0 0 4px}
        table{width:100%;border-collapse:collapse;margin-top:18px}
        @media print{a{display:none}}
      </style></head><body>
      <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#C2410C;font-weight:bold">Emesen Management &middot; Project Health Diagnostic</div>
      <h1>Project Health Status Report</h1>
      <div style="font-size:13px;color:#6b6358;margin-bottom:18px">${r.date} &middot; ${r.sectorLabel}${r.name ? ' &middot; Prepared for ' + r.name : ''}${r.email ? ' (' + r.email + ')' : ''}</div>
      <div style="background:${r.band.bg};border:1px solid ${r.band.border};border-radius:4px;padding:16px 18px;display:flex;align-items:center;gap:16px">
        <div style="font-size:28px;font-weight:bold;color:${r.band.color}">${r.score}<span style="font-size:14px;color:#9a9285">/${r.maxScore}</span></div>
        <div><div style="font-size:18px;font-weight:bold;color:${r.band.color}">${r.band.label}</div><div style="font-size:13px;color:#4B5862;margin-top:4px">${r.band.summary}</div></div>
      </div>
      ${r.isPerfect
        ? `<div style="border:1px solid #bfe3cf;background:#eef8f1;border-radius:4px;padding:14px 16px;margin-top:16px">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#1f8a5b;font-weight:bold">All pillars strong</div>
        <div style="font-size:13px;color:#4B5862;margin-top:6px">No friction points came up. That's a great sign, the focus now is protecting this consistency as the project scales.</div>
      </div>`
        : `<div style="border:1px solid #e9c39a;background:#fdf7f0;border-radius:4px;padding:14px 16px;margin-top:16px">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#C2410C;font-weight:bold">Biggest friction point</div>
        <div style="font-size:16px;font-weight:bold;margin:2px 0 6px">${r.lowestName}</div>
        <div style="font-size:13px;color:#4B5862">${r.lowestTeaser}</div>
      </div>`}
      <table>${rows}</table>
      <div style="margin-top:20px;font-size:13px;color:#4B5862">${r.band.fixFirst}</div>
      <div style="margin-top:28px;padding-top:16px;border-top:1px solid #e7e2d8;font-size:12px;color:#9a9285">Prepared by Emesen Management &middot; emesenmanagement@gmail.com<br>Book a Strategy &amp; Recommendations Review: https://calendly.com/emesenmanagement/30min</div>
      <a href="#" onclick="window.print();return false;" style="display:inline-block;margin-top:20px;background:#EA580C;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Print / Save as PDF</a>
      </body></html>`);
    win.document.close();
    setTimeout(() => { try { win.focus(); win.print(); } catch (e) {} }, 300);
  };

  onEmailReport = () => {
    const r = this.computeReport();
    const lines = r.pillars.map(p => `${p.name}: ${p.score}/3${!r.isPerfect && p.name === r.lowestName ? '  <-- weakest' : ''}`).join('\n');
    const frictionLine = r.isPerfect
      ? "All pillars strong: no friction points came up.\n"
      : `Biggest friction point: ${r.lowestName}\n${r.lowestTeaser}\n\n`;
    const subject = encodeURIComponent(`Project Health Diagnostic result${r.name ? ' — ' + r.name : ''}`);
    const body = encodeURIComponent(
      `Project Health Status Report\n${r.date}\n\n` +
      `Name: ${r.name || '(not provided)'}\nEmail: ${r.email || '(not provided)'}\n\n` +
      `Score: ${r.score} / ${r.maxScore}\nStatus: ${r.band.label}\n\n${r.band.summary}\n\n` +
      frictionLine +
      `Pillar breakdown:\n${lines}\n\n${r.band.fixFirst[this.state.sector || 'business']}`
    );
    window.location.href = `mailto:emesenmanagement@gmail.com?subject=${subject}&body=${body}`;
  };

  renderVals() {
    const { phase, qIndex, answers, name, email, emailErr } = this.state;
    const total = this.questions.length;
    const bookingUrl = this.props.bookingUrl ?? 'https://calendly.com/emesenmanagement/30min';

    const events = this.getEvents();
    const per = this.evPerView();
    const maxI = Math.max(0, events.length - per);
    const evI = Math.min(this.state.evIndex || 0, maxI);
    const pg = this.state.page || 'home';
    const pi = this.PAGE_ORDER.findIndex(p => p.key === pg);
    const nx = this.PAGE_ORDER[(pi + 1) % this.PAGE_ORDER.length];
    const out = {
      pgHome: pg === 'home', pgApproach: pg === 'approach', pgDiagnostic: pg === 'diagnostic', pgEvents: pg === 'events', pgInsights: pg === 'insights', pgContact: pg === 'contact',
      nextHref: nx.href, nextTitle: nx.key === 'home' ? 'Back to home' : nx.title, nextEyebrow: nx.key === 'home' ? 'Start again' : 'Next page',
      events,
      evOffset: 'calc(' + (-evI * (100 / per)) + '% - ' + (evI * 24 / per) + 'px)',
      evCounter: events.length > per ? (evI + 1) + ' / ' + (maxI + 1) : '',
      evPrevOpacity: evI === 0 ? .3 : 1, evNextOpacity: evI >= maxI ? .3 : 1,
      evPrev: () => this.setState({ evIndex: Math.max(0, evI - 1) }),
      evNext: () => this.setState({ evIndex: Math.min(maxI, evI + 1) }),
      tQuote: this.testimonials[this.state.tIndex].quote,
      tName: this.testimonials[this.state.tIndex].name,
      tRole: this.testimonials[this.state.tIndex].role,
      tCounter: (this.state.tIndex + 1) + ' / ' + this.testimonials.length,
      tPrevOpacity: 1, tNextOpacity: 1,
      tPrev: () => this.tGo(-1), tNext: () => this.tGo(1),
      tFade: this.state.tFade ? 0 : 1,
      tHoverOn: () => { this._tPaused = true; }, tHoverOff: () => { this._tPaused = false; },
      showIntro: phase === 'intro',
      showSector: phase === 'sector',
      showQuiz: phase === 'quiz',
      showGate: phase === 'gate',
      showReport: phase === 'report',
      name, email, emailErr,
      onStart: this.onStart, onBack: this.onBack, onNext: this.onNext,
      onSectorBusiness: () => this.onSector('business'),
      onSectorNgo: () => this.onSector('ngo'),
      showSubsector: phase === 'subsector',
      subsectorOptions: (this.subsectors[this.state.sector || 'business']).map((s) => ({
        label: s,
        selected: this.state.subsector === s,
        style: `cursor:pointer;border-radius:999px;padding:11px 20px;font-family:Inter;font-weight:500;font-size:14px;${this.state.subsector === s ? 'background:#fbf1e7;border:1.5px solid #EA580C;color:#C2410C' : 'background:#fff;border:1px solid #e0dacf;color:#0F2A38'}`,
        onSelect: () => this.onSubsector(s),
      })),
      showOtherSubsector: this.state.subsector === 'Other',
      otherSubsector: this.state.otherSubsector,
      onOtherSubsector: this.onOtherSubsector,
      onOtherContinue: () => { if ((this.state.otherSubsector || '').trim()) { this.ping('sector_selected'); this.setState({ phase: 'quiz', qIndex: 0 }, () => this.persist()); } },
      onName: this.onName, onEmail: this.onEmail, onReveal: this.onReveal, onRetake: this.onRetake, onSend: this.onSend,
      onDownload: this.onDownload, onEmailReport: this.onEmailReport,
      bookingUrl,
    };

    // ---- quiz view ----
    const cur = this.getQ(qIndex);
    out.qPillar = this.questions[qIndex].pillar;
    out.qText = cur.q;
    out.qNumber = qIndex + 1;
    out.qTotal = total;
    out.progressStyle = `width:${((qIndex + 1) / total) * 100}%;height:100%;background:#EA580C;border-radius:999px;transition:width .3s ease`;

    const sel = answers[qIndex];
    out.qOptions = cur.options.map((o, i) => {
      const selected = sel === i;
      return {
        letter: o.l,
        text: o.t,
        onSelect: () => this.select(i),
        style: `display:flex;gap:13px;align-items:center;width:100%;text-align:left;cursor:pointer;border-radius:4px;padding:15px 16px;transition:all .15s ease;background:${selected ? '#fbf1e7' : '#fff'};border:${selected ? '1.5px solid #EA580C' : '1px solid #e0dacf'};color:${selected ? '#0F2A38' : '#3c4654'}`,
        letterStyle: `font-family:Inter;font-weight:700;font-size:14px;width:16px;flex:none;color:${selected ? '#C2410C' : '#9a9285'}`,
      };
    });

    const canNext = sel != null;
    out.nextLabel = qIndex === total - 1 ? 'See my result →' : 'Next →';
    out.nextStyle = `font-family:Inter;font-weight:600;font-size:15px;border:none;border-radius:4px;padding:11px 24px;transition:all .15s ease;${canNext ? 'background:#0F2A38;color:#fff;cursor:pointer;opacity:1' : 'background:#e7e2d8;color:#b5ada0;cursor:not-allowed;opacity:1'}`;

    // ---- report view ----
    const scores = this.questions.map((_, i) => {
      const a = answers[i];
      return a == null ? 0 : this.getQ(i).options[a].s;
    });
    const score = scores.reduce((a, b) => a + b, 0);
    const maxScore = total * 3;
    out.score = score;
    out.maxScore = maxScore;

    let bandKey = 'critical';
    if (score >= 25) bandKey = 'optimal';
    else if (score >= 17) bandKey = 'atrisk';
    const band = this.bands[bandKey];

    out.statusLabel = band.label;
    out.summary = band.summary;
    out.fixFirst = band.fixFirst[this.state.sector || 'business'];
    out.sectorSubLabel = (this.state.sector === 'ngo' ? 'NGO / Social Impact' : 'Business / Commercial') + ((this.state.subsector === 'Other' && this.state.otherSubsector) ? ' \u2014 ' + this.state.otherSubsector.trim() : (this.state.subsector ? ' \u2014 ' + this.state.subsector : ''));
    out.statusLabelStyle = `font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:23px;letter-spacing:-.01em;color:${band.color}`;
    out.bannerStyle = `background:${band.bg};border-bottom:1px solid ${band.border};padding:26px 44px;display:flex;align-items:center;gap:20px`;
    out.gaugeStyle = `width:84px;height:84px;flex:none;border-radius:50%;background:#fff;border:4px solid ${band.color};display:flex;flex-direction:column;align-items:center;justify-content:center`;

    // lowest pillar (first lowest in question order)
    let lowIdx = 0;
    for (let i = 1; i < scores.length; i++) {
      if (scores[i] < scores[lowIdx]) lowIdx = i;
    }
    const isPerfect = scores.every(s => s === 3);
    out.isPerfect = isPerfect;
    out.showFriction = !isPerfect;
    out.lowestName = isPerfect ? '' : this.questions[lowIdx].pillar;
    out.lowestTeaser = isPerfect ? '' : this.teasers[this.state.sector || 'business'][lowIdx];

    const firstName = (name || '').trim().split(/\s+/)[0];
    out.greeting = firstName ? `Here's where things stand, ${firstName}` : "Here's where things stand";

    out.pillars = this.questions.map((qq, i) => {
      const s = scores[i];
      const isLow = !isPerfect && i === lowIdx;
      const barColor = isLow ? '#EA580C' : '#0F2A38';
      return {
        name: qq.bar,
        labelStyle: `width:148px;flex:none;font-size:12.5px;color:${isLow ? '#C2410C' : '#3c4654'};font-weight:${isLow ? '600' : '400'}`,
        barStyle: `width:${(s / 3) * 100}%;height:100%;background:${barColor};border-radius:999px`,
      };
    });

    return out;
  }
}

  var C = new Component();
  C.testimonials = [C.testimonials[0]];
  var TPL = document.createElement('template');
  TPL.innerHTML = "\n\n      <!-- ===== INTRO ===== -->\n      <sc-if value=\"{{ showIntro }}\" hint-placeholder-val=\"{{ true }}\">\n        <div data-card=\"1\" style=\"padding:48px 44px;text-align:center\">\n          <div style=\"display:flex;justify-content:center;gap:16px;margin:0 0 28px;font-weight:500;font-size:14px;color:#6b6358\">\n            <span>3 minutes</span><span style=\"color:#cfc8bc\">\u00b7</span><span>10 questions</span><span style=\"color:#cfc8bc\">\u00b7</span><span>instant result</span>\n          </div>\n          <button type=\"button\" onClick=\"{{ onStart }}\" style=\"font-family:Inter;font-weight:600;font-size:16px;color:#fff;background:#EA580C;border:none;padding:15px 30px;border-radius:4px;cursor:pointer\" style-hover=\"background:#C2410C\">Start the diagnostic \u2192</button>\n        </div>\n      </sc-if>\n\n      <!-- ===== SECTOR SELECT ===== -->\n      <sc-if value=\"{{ showSector }}\" hint-placeholder-val=\"{{ false }}\">\n        <div data-card=\"1\" style=\"padding:48px 44px;text-align:center\">\n          <h2 data-reveal=\"1\" style=\"font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:26px;line-height:1.15;letter-spacing:-.01em;color:#0F2A38;margin:0 auto;max-width:460px\">What kind of project is this?</h2>\n\n          <div style=\"display:flex;gap:16px;justify-content:center;flex-wrap:wrap\">\n            <button type=\"button\" onClick=\"{{ onSectorBusiness }}\" style=\"width:220px;text-align:left;cursor:pointer;background:#fff;border:1px solid #e0dacf;border-radius:6px;padding:20px\" style-hover=\"border-color:#EA580C\">\n              <div style=\"font-family:Inter;font-weight:600;font-size:17px;color:#0F2A38\">Growing business</div>\n              <div style=\"font-size:13px;line-height:1.5;color:#6b6358;margin-top:6px\">Commercial project: clients, revenue, delivery teams.</div>\n            </button>\n            <button type=\"button\" onClick=\"{{ onSectorNgo }}\" style=\"width:220px;text-align:left;cursor:pointer;background:#fff;border:1px solid #e0dacf;border-radius:6px;padding:20px\" style-hover=\"border-color:#EA580C\">\n              <div style=\"font-family:Inter;font-weight:600;font-size:17px;color:#0F2A38\">NGO / Social Impact</div>\n              <div style=\"font-size:13px;line-height:1.5;color:#6b6358;margin-top:6px\">Development project: donors, board, beneficiaries.</div>\n            </button>\n          </div>\n        </div>\n      </sc-if>\n\n      <!-- ===== SUBSECTOR SELECT ===== -->\n      <sc-if value=\"{{ showSubsector }}\" hint-placeholder-val=\"{{ false }}\">\n        <div data-card=\"1\" style=\"padding:48px 44px;text-align:center\">\n          <h2 data-reveal=\"1\" style=\"font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:26px;line-height:1.15;letter-spacing:-.01em;color:#0F2A38;margin:0 auto;max-width:460px\">Which best describes it?</h2>\n          <div style=\"display:flex;gap:10px;justify-content:center;flex-wrap:wrap;max-width:500px;margin:28px auto 0\">\n            <sc-for list=\"{{ subsectorOptions }}\" as=\"opt\" hint-placeholder-count=\"8\">\n              <button type=\"button\" onClick=\"{{ opt.onSelect }}\" style=\"{{ opt.style }}\" style-hover=\"border-color:#EA580C;background:#fbf1e7\">{{ opt.label }}</button>\n            </sc-for>\n          </div>\n          <sc-if value=\"{{ showOtherSubsector }}\" hint-placeholder-val=\"{{ false }}\">\n            <div style=\"max-width:340px;margin:20px auto 0;text-align:left\">\n              <input type=\"text\" value=\"{{ otherSubsector }}\" onChange=\"{{ onOtherSubsector }}\" placeholder=\"Tell us your sector\" style=\"width:100%;border:1px solid #e0dacf;border-radius:4px;height:44px;padding:0 14px;font-size:14px;color:#0F2A38;background:#fff\">\n              <button type=\"button\" onClick=\"{{ onOtherContinue }}\" style=\"width:100%;margin-top:12px;font-family:Inter;font-weight:600;font-size:14px;color:#fff;background:#0F2A38;border:none;padding:12px;border-radius:4px;cursor:pointer\">Continue \u2192</button>\n            </div>\n          </sc-if>\n        </div>\n      </sc-if>\n\n      <!-- ===== QUESTION ===== -->\n      <sc-if value=\"{{ showQuiz }}\" hint-placeholder-val=\"{{ false }}\">\n        <div data-card=\"1\" style=\"padding:40px 44px\">\n          <div style=\"display:flex;justify-content:space-between;align-items:center;font-family:Inter;font-weight:500;font-size:13px;color:#9a9285;margin-bottom:10px\">\n            <span style=\"color:#C2410C;font-weight:600\">{{ qPillar }}</span>\n            <span>{{ qNumber }} / {{ qTotal }}</span>\n          </div>\n          <div style=\"height:7px;background:#f0ece4;border-radius:999px;overflow:hidden;margin-bottom:26px\"><div style=\"{{ progressStyle }}\"></div></div>\n          <h2 data-reveal=\"1\" style=\"font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:24px;line-height:1.22;letter-spacing:-.01em;color:#0F2A38;margin:0 0 22px\">{{ qText }}</h2>\n          <div style=\"display:flex;flex-direction:column;gap:12px\">\n            <sc-for list=\"{{ qOptions }}\" as=\"opt\" hint-placeholder-count=\"3\">\n              <button type=\"button\" onClick=\"{{ opt.onSelect }}\" style=\"{{ opt.style }}\" style-hover=\"border-color:#d8b58e\">\n                <span style=\"{{ opt.letterStyle }}\">{{ opt.letter }}</span>\n                <span style=\"font-size:15px;line-height:1.4;text-align:left\">{{ opt.text }}</span>\n              </button>\n            </sc-for>\n          </div>\n          <div style=\"display:flex;justify-content:space-between;align-items:center;margin-top:28px\">\n            <button type=\"button\" onClick=\"{{ onBack }}\" style=\"font-family:Inter;font-weight:500;font-size:15px;color:#9a9285;background:none;border:none;cursor:pointer;padding:8px 0\">\u2190 Back</button>\n            <button type=\"button\" onClick=\"{{ onNext }}\" style=\"{{ nextStyle }}\">{{ nextLabel }}</button>\n          </div>\n        </div>\n      </sc-if>\n\n      <!-- ===== EMAIL GATE ===== -->\n      <sc-if value=\"{{ showGate }}\" hint-placeholder-val=\"{{ false }}\">\n        <div data-card=\"1\" style=\"padding:46px 44px;text-align:center\">\n          <div style=\"display:flex;justify-content:center;gap:6px;margin-bottom:22px\">\n            <div style=\"width:34px;height:5px;border-radius:999px;background:#EA580C\"></div>\n            <div style=\"width:34px;height:5px;border-radius:999px;background:#EA580C\"></div>\n            <div style=\"width:34px;height:5px;border-radius:999px;background:#EA580C\"></div>\n            <div style=\"width:34px;height:5px;border-radius:999px;background:#EA580C\"></div>\n            <div style=\"width:34px;height:5px;border-radius:999px;background:#EA580C\"></div>\n            <div style=\"width:34px;height:5px;border-radius:999px;background:#EA580C\"></div>\n          </div>\n          <h2 data-reveal=\"1\" style=\"font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:28px;letter-spacing:-.01em;color:#0F2A38;margin:0\">Your report is ready.</h2>\n          <p style=\"font-size:15px;line-height:1.6;color:#4B5862;max-width:430px;margin:14px auto 26px\">Tell us where to send a copy and we'll reveal your Project Health Status right away.</p>\n          <div style=\"max-width:400px;margin:0 auto;text-align:left\">\n            <label style=\"display:block;font-family:Inter;font-weight:500;font-size:13px;color:#6b6358;margin-bottom:6px\">Your name <span style=\"color:#b5ada0;font-weight:400\">(optional)</span></label>\n            <input type=\"text\" value=\"{{ name }}\" onChange=\"{{ onName }}\" placeholder=\"Jane Doe\" style=\"width:100%;border:1px solid #e0dacf;border-radius:4px;height:46px;padding:0 15px;font-size:15px;color:#0F2A38;margin-bottom:16px;background:#fff\">\n            <label style=\"display:block;font-family:Inter;font-weight:500;font-size:13px;color:#6b6358;margin-bottom:6px\">Work email</label>\n            <input type=\"email\" value=\"{{ email }}\" onChange=\"{{ onEmail }}\" placeholder=\"jane@organisation.org\" style=\"width:100%;border:1px solid #e0dacf;border-radius:4px;height:46px;padding:0 15px;font-size:15px;color:#0F2A38;background:#fff\">\n            <sc-if value=\"{{ emailErr }}\" hint-placeholder-val=\"{{ false }}\">\n              <div style=\"color:#c0392b;font-size:13px;margin-top:8px\">{{ emailErr }}</div>\n            </sc-if>\n            <button type=\"button\" onClick=\"{{ onReveal }}\" style=\"width:100%;font-family:Inter;font-weight:600;font-size:16px;color:#fff;background:#EA580C;border:none;padding:15px;border-radius:4px;cursor:pointer;margin-top:20px\" style-hover=\"background:#C2410C\">Reveal my Health Status \u2192</button>\n            <p style=\"font-size:12px;color:#b5ada0;text-align:center;margin:12px 0 0\">No spam, just your report and one short follow-up.</p>\n          </div>\n        </div>\n      </sc-if>\n\n      <!-- ===== REPORT (Variant A) ===== -->\n      <sc-if value=\"{{ showReport }}\" hint-placeholder-val=\"{{ false }}\">\n        <div>\n          <div data-banner=\"1\" style=\"{{ bannerStyle }}\">\n            <div style=\"{{ gaugeStyle }}\">\n              <div style=\"font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:30px;color:#0F2A38;line-height:1\">{{ score }}</div>\n              <div style=\"font-size:11px;color:#9a9285;margin-top:1px\">of {{ maxScore }}</div>\n            </div>\n            <div style=\"flex:1\">\n              <div style=\"font-family:Inter;font-weight:500;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#9a9285;margin-bottom:4px\">{{ greeting }} \u00b7 {{ sectorSubLabel }}</div>\n              <div style=\"{{ statusLabelStyle }}\">{{ statusLabel }}</div>\n              <p style=\"font-size:14px;line-height:1.55;color:#4B5862;margin:8px 0 0\">{{ summary }}</p>\n            </div>\n          </div>\n          <div data-card=\"report\" style=\"padding:30px 44px 40px\">\n            <sc-if value=\"{{ showFriction }}\" hint-placeholder-val=\"{{ true }}\">\n              <div style=\"border:1px solid #e9c39a;background:#fdf7f0;border-radius:6px;padding:18px 20px;margin-bottom:26px\">\n                <div style=\"font-family:Inter;font-weight:600;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#C2410C\">Your biggest friction point</div>\n                <div style=\"font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:20px;color:#0F2A38;margin:3px 0 7px\">{{ lowestName }}</div>\n                <p style=\"font-size:14px;line-height:1.55;color:#4B5862;margin:0\">{{ lowestTeaser }}</p>\n              </div>\n            </sc-if>\n            <sc-if value=\"{{ isPerfect }}\" hint-placeholder-val=\"{{ false }}\">\n              <div style=\"border:1px solid #bfe3cf;background:#eef8f1;border-radius:6px;padding:18px 20px;margin-bottom:26px\">\n                <div style=\"font-family:Inter;font-weight:600;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#1f8a5b\">All pillars strong</div>\n                <p style=\"font-size:14px;line-height:1.55;color:#4B5862;margin:6px 0 0\">No friction points came up. That's a great sign, the focus now is protecting this consistency as the project scales.</p>\n              </div>\n            </sc-if>\n            <div style=\"font-family:Inter;font-weight:500;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#9a9285;margin-bottom:14px\">Pillar breakdown</div>\n            <div style=\"display:flex;flex-direction:column;gap:13px\">\n              <sc-for list=\"{{ pillars }}\" as=\"p\" hint-placeholder-count=\"6\">\n                <div style=\"display:flex;align-items:center;gap:14px\">\n                  <div data-plabel=\"1\" style=\"{{ p.labelStyle }}\">{{ p.name }}</div>\n                  <div style=\"flex:1;height:9px;background:#f0ece4;border-radius:999px;overflow:hidden\"><div style=\"{{ p.barStyle }}\"></div></div>\n                </div>\n              </sc-for>\n            </div>\n            <div style=\"border-top:1px solid #f0ece4;margin-top:28px;padding-top:26px\">\n              <h3 style=\"font-family:Inter;font-weight:600;font-size:19px;color:#0F2A38;margin:0 0 8px\">What we'd fix first</h3>\n              <p style=\"font-size:15px;line-height:1.6;color:#4B5862;margin:0\">{{ fixFirst }}</p>\n              <a href=\"{{ bookingUrl }}\" target=\"_blank\" rel=\"noopener\" style=\"display:block;text-align:center;font-family:Inter;font-weight:600;font-size:16px;color:#fff;background:#EA580C;padding:16px;border-radius:4px;text-decoration:none;margin-top:22px\">Complete Diagnostic &amp; Book Your Review \u2192</a>\n              <p style=\"text-align:center;font-size:12px;color:#9a9285;margin:12px 0 0\">A focused 45-minute session to walk through the full roadmap for your friction points.</p>\n              <div style=\"display:flex;gap:10px;margin-top:20px\">\n                <button type=\"button\" onClick=\"{{ onDownload }}\" style=\"flex:1;font-family:Inter;font-weight:600;font-size:14px;color:#0F2A38;background:#fff;border:1px solid #e0dacf;padding:12px;border-radius:4px;cursor:pointer\">Download PDF</button>\n                <button type=\"button\" onClick=\"{{ onEmailReport }}\" style=\"flex:1;font-family:Inter;font-weight:600;font-size:14px;color:#0F2A38;background:#fff;border:1px solid #e0dacf;padding:12px;border-radius:4px;cursor:pointer\">Email a copy to Emesen</button>\n              </div>\n              <div style=\"text-align:center;margin-top:18px\">\n                <button type=\"button\" onClick=\"{{ onRetake }}\" style=\"font-family:Inter;font-weight:500;font-size:14px;color:#9a9285;background:none;border:none;cursor:pointer;text-decoration:underline\">Retake the diagnostic</button>\n              </div>\n            </div>\n          </div>\n        </div>\n      </sc-if>\n";
  var H = /^\{\{\s*([^}]+?)\s*\}\}$/;
  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, scope);
  }
  function interp(s, scope) { return s.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (m, p) { var v = get(scope, p); return v == null ? '' : v; }); }
  var hoverSheet = document.createElement('style'); document.head.appendChild(hoverSheet);
  var hoverMap = {}, hoverN = 0;
  function hoverClass(css) {
    if (!hoverMap[css]) {
      var c = 'dgh' + (hoverN++); hoverMap[css] = c;
      hoverSheet.textContent += '.' + c + ':hover{' + css.split(';').filter(Boolean).map(function (d) { return d + ' !important'; }).join(';') + '}';
    }
    return hoverMap[css];
  }
  function render(node, scope, out) {
    node.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(interp(n.nodeValue, scope))); return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName.toLowerCase();
      if (tag === 'sc-if') { if (get(scope, n.getAttribute('value').match(H)[1])) render(n, scope, out); return; }
      if (tag === 'sc-for') {
        var list = get(scope, n.getAttribute('list').match(H)[1]) || [], as = n.getAttribute('as');
        list.forEach(function (it, i) { var s = Object.create(scope); s[as] = it; s.$index = i; render(n, s, out); });
        return;
      }
      var el = document.createElement(tag);
      Array.prototype.forEach.call(n.attributes, function (a) {
        var m = a.value.match(H), name = a.name;
        if (name.indexOf('hint-') === 0) return;
        if (name.indexOf('on') === 0 && m) {
          var fn = get(scope, m[1]), ev = name.slice(2);
          if (typeof fn === 'function') el.addEventListener(ev === 'change' ? 'input' : ev, fn);
          return;
        }
        if (name === 'style-hover') { el.classList.add(hoverClass(a.value)); return; }
        if (name === 'value' && m) { var v = get(scope, m[1]); el.value = v == null ? '' : v; el.setAttribute('value', el.value); return; }
        el.setAttribute(name, m ? String(get(scope, m[1]) == null ? '' : get(scope, m[1])) : interp(a.value, scope));
      });
      if (tag === 'template') return;
      render(n, scope, el); out.appendChild(el);
    });
  }
  var firstPaint = true;
  function paint() {
    var act = document.activeElement, fi = -1, sel = null;
    if (act && mount.contains(act) && act.tagName === 'INPUT') { fi = Array.prototype.indexOf.call(mount.querySelectorAll('input'), act); sel = [act.selectionStart, act.selectionEnd]; }
    var frag = document.createDocumentFragment();
    render(TPL.content, C.renderVals(), frag);
    mount.replaceChildren(frag);
    if (fi >= 0) { var inp = mount.querySelectorAll('input')[fi]; if (inp) { inp.focus(); try { inp.setSelectionRange(sel[0], sel[1]); } catch (e) {} } }
    mount.querySelectorAll('[data-reveal]').forEach(function (e) { e.setAttribute('data-in', ''); });
    if (firstPaint) { firstPaint = false; }
  }
  paint();
  try {
    var saved = JSON.parse(localStorage.getItem(C.STORE_KEY) || 'null');
    if (saved && saved.phase && saved.phase !== 'report') C.setState(saved);
  } catch (e) {}
})();
