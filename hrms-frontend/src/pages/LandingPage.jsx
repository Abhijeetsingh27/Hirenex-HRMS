import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FeatureMark } from '../components/icons/AppIcon';
import ThemeToggle from '../components/ThemeToggle';

export default function LandingPage() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], animId;

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * W; this.y = Math.random() * H;
        this.vx = (Math.random() - .5) * .3; this.vy = (Math.random() - .5) * .3;
        this.r = Math.random() * 1.5 + .3;
        this.life = Math.random(); this.decay = Math.random() * .003 + .001;
        this.hue = Math.random() > .6 ? 215 : 210;
      }
      update() {
        this.x += this.vx; this.y += this.vy; this.life -= this.decay;
        if (this.life <= 0 || this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
      draw() {
        ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue},80%,70%,${this.life * .5})`; ctx.fill();
      }
    }

    for (let i = 0; i < 120; i++) particles.push(new Particle());

    const animate = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(119,141,169,${(1 - dist / 100) * .08})`;
            ctx.lineWidth = .5; ctx.stroke();
          }
        }
      }
      particles.forEach(p => { p.update(); p.draw(); });
      animId = requestAnimationFrame(animate);
    };
    animate();

    // Mouse parallax on floating cards
    const onMove = e => {
      const mx = (e.clientX / window.innerWidth - .5) * 20;
      const my = (e.clientY / window.innerHeight - .5) * 10;
      document.querySelectorAll('.hn-float-card').forEach((card, i) => {
        const d = .3 + i * .2;
        card.style.transform = `translateY(${-10 + my * d}px) translateX(${mx * d}px)`;
      });
    };
    document.addEventListener('mousemove', onMove);

    // Intersection observer scroll fade-in
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
          obs.unobserve(e.target);
        }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.hn-anim').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(28px)';
      el.style.transition = 'opacity .65s cubic-bezier(.22,1,.36,1), transform .65s cubic-bezier(.22,1,.36,1)';
      obs.observe(el);
    });

    // Animated counters
    setTimeout(() => {
      document.querySelectorAll('[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          el.textContent = Math.floor(current) + suffix;
        }, 16);
      });
    }, 800);

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(animId);
      obs.disconnect();
    };
  }, []);

  const goLogin = () => navigate('/login');
  const goCareers = () => navigate('/careers');
  const goTrack = () => navigate('/application-status');

  // ─── DATA ────────────────────────────────────────────────────────────────

  const features = [
    { bg: 'rgba(65,90,119,.35)', title: 'AI Recruitment Engine', desc: 'Parse resumes, rank candidates, generate interview questions, and get hiring recommendations — all in seconds.', tag: 'Core AI', tagBg: 'rgba(119,141,169,.15)', tagC: '#778DA9' },
    { bg: 'rgba(27,38,59,.5)', title: 'AI Interview Sessions', desc: 'Conduct structured technical interviews with Gemini-generated questions, automated scoring, and pipeline updates.', tag: 'Interview', tagBg: 'rgba(65,90,119,.3)', tagC: '#E0E1DD' },
    { bg: 'rgba(65,90,119,.25)', title: 'Real-Time Analytics', desc: 'Live workforce dashboards, attrition prediction, engagement scores, and department-level performance insights.', tag: 'Intelligence', tagBg: 'rgba(119,141,169,.12)', tagC: '#778DA9' },
    { bg: 'rgba(45,106,79,.2)', title: 'Skill Gap Analysis', desc: 'Map employee competencies against role requirements. Auto-assign L&D programs to close critical skill gaps.', tag: 'Learning', tagBg: 'rgba(45,106,79,.15)', tagC: '#2D6A4F' },
    { bg: 'rgba(188,108,37,.15)', title: 'Automated Workflows', desc: 'Smart onboarding flows, approval chains, payroll triggers, and compliance checks — zero manual intervention.', tag: 'Automation', tagBg: 'rgba(188,108,37,.12)', tagC: '#BC6C25' },
    { bg: 'rgba(155,34,38,.12)', title: 'Global Compliance', desc: 'Stay compliant across 80+ countries. AI monitors regulatory changes and auto-updates policies in real time.', tag: 'Compliance', tagBg: 'rgba(155,34,38,.1)', tagC: '#9B2226' },
  ];

  const pipelineSteps = [
    { n: '01', title: 'Resume Parsing',          desc: 'Extract skills, experience, education with NLP',     score: '✓ Done',     sc: '#10b981' },
    { n: '02', title: 'ATS Compatibility Score', desc: 'Keyword density & format analysis',                  score: '94%',        sc: '#10b981' },
    { n: '03', title: 'Job Matching Score',      desc: 'Role-specific semantic similarity',                  score: '91%',        sc: '#10b981' },
    { n: '04', title: 'Skill Gap Analysis',      desc: 'Required vs present competencies',                   score: '2 gaps',     sc: '#f59e0b' },
    { n: '05', title: 'Candidate Ranking',       desc: 'Multi-dimensional weighted ranking',                 score: '#1 of 847',  sc: '#10b981' },
    { n: '06', title: 'AI Interview Questions',  desc: 'Generated based on candidate profile',               score: '12 Qs',      sc: '#10b981' },
    { n: '07', title: 'AI Shortlisting',         desc: 'Auto-shortlist top 5% candidates',                  score: 'Shortlisted', sc: '#10b981' },
    { n: '08', title: 'Hiring Recommendation',   desc: 'Final AI-generated offer recommendation',            score: 'Hire',       sc: '#778DA9' },
  ];

  const kpis = [
    { label: 'Total Employees', value: '2,847', color: '#f0f0ff',  trend: '▲ 12% this month',  tc: '#10b981' },
    { label: 'Open Positions',  value: '143',   color: '#00d4ff',  trend: '▼ 8 closed today',  tc: '#f43f5e' },
    { label: 'Avg. AI Score',   value: '94.2',  color: '#a78bfa',  trend: '▲ Top quartile',    tc: '#10b981' },
    { label: 'Retention Rate',  value: '96.8%', color: '#10b981',  trend: '▲ Industry best',   tc: '#10b981' },
  ];

  const activityFeed = [
    { initials: 'RS', grad: '#00d4ff,#0099cc',    text: <><strong>Rahul Sharma</strong> shortlisted for Senior Dev — AI Score: 96.2</>,   time: '2 min ago'  },
    { initials: 'PK', grad: '#7c3aed,#f43f5e',    text: <><strong>Priya Kapoor</strong> onboarding triggered — Marketing Manager</>,       time: '14 min ago' },
    { initials: 'AM', grad: '#10b981,#00d4ff',    text: <>Skill gap: <strong>Ankit Mehta</strong> missing Python certification</>,         time: '1h ago'     },
    { initials: 'SJ', grad: '#f59e0b,#f43f5e',    text: <>Attrition risk: <strong>Shreya Jain</strong> — Engagement score: 42</>,          time: '3h ago'     },
  ];

  const testimonials = [
    { q: 'Hirenex reduced our time-to-hire from 47 days to just 4. The AI shortlisting alone saved our team over 200 hours per quarter. Genuinely transformative.', name: 'Vikram Rao',    role: 'CHRO, TechCorp India',   grad: '#00d4ff,#0099cc'    },
    { q: 'The real-time analytics dashboard is unlike anything we have used before. We can now predict attrition 3 months in advance and intervene proactively.',    name: 'Sunita Arora',  role: 'VP People, Fintech Labs', grad: '#f43f5e,#7c3aed'    },
    { q: 'Rolling out to 4,000 employees globally was seamless. Compliance automation saved us from three potential regulatory issues in our first month.',          name: 'Manish Kumar',  role: 'Head of HR, Global Ops',  grad: '#10b981,#00d4ff'    },
  ];

  const pricingPlans = [
    {
      plan: 'Starter', amount: '₹4,999', per: '/mo · Up to 100 employees', featured: false,
      features: [
        [true,  'Core HRMS modules'],
        [true,  'AI Resume Parsing'],
        [true,  'Basic Analytics'],
        [true,  'Payroll Integration'],
        [false, 'Advanced AI Engine'],
        [false, 'Global Compliance'],
        [false, 'Voice Intelligence'],
      ],
    },
    {
      plan: 'Professional', amount: '₹14,999', per: '/mo · Up to 1,000 employees', featured: true,
      features: [
        [true,  'Everything in Starter'],
        [true,  'Full AI Recruitment Engine'],
        [true,  'Attrition Prediction'],
        [true,  'Skill Gap Analysis'],
        [true,  'Advanced Analytics'],
        [true,  '40+ Integrations'],
        [false, 'Custom AI Models'],
      ],
    },
    {
      plan: 'Enterprise', amount: 'Custom', per: 'Unlimited employees', featured: false,
      features: [
        [true, 'Everything in Pro'],
        [true, 'Custom AI Models'],
        [true, 'Global Compliance (80+ countries)'],
        [true, 'Voice Intelligence'],
        [true, 'Dedicated Success Manager'],
        [true, 'SLA 99.99% Uptime'],
        [true, 'On-premise deployment'],
      ],
    },
  ];

  const footerCols = [
    { title: 'Product',   links: ['Features','AI Engine','Integrations','Security','Changelog'] },
    { title: 'Solutions', links: ['Recruitment','Onboarding','Payroll','Compliance','Analytics'] },
    { title: 'Company',   links: ['About','Blog','Careers','Press','Contact'] },
  ];

  const deptBars = [
    { label: 'Eng',   w: '72%', val: 840, grad: '#7c3aed,#00d4ff'   },
    { label: 'Sales', w: '55%', val: 621, grad: '#00d4ff,#10b981'   },
    { label: 'Ops',   w: '40%', val: 390, grad: '#f43f5e,#f59e0b'   },
    { label: 'HR',    w: '18%', val: 184, grad: '#f59e0b,#f43f5e'   },
  ];

  // ─── STYLES ──────────────────────────────────────────────────────────────

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@300;400;500;600;700&display=swap');

    :root {
      --ink:#1B263B; --surface:#415A77; --light:#E0E1DD; --accent:#778DA9;
      --glass:rgba(65,90,119,.25); --gb:rgba(119,141,169,.25);
      --cyan:#778DA9; --violet:#415A77; --vl:#778DA9;
      --rose:#9B2226; --amber:#BC6C25; --emerald:#2D6A4F;
      --tp:#E0E1DD; --ts:rgba(224,225,221,.65); --tm:rgba(224,225,221,.45);
      --font-d:'Playfair Display',serif; --font-b:'Inter',sans-serif;
    }

    /* ── Reset / Base ── */
    .hn *, .hn *::before, .hn *::after { box-sizing:border-box; margin:0; padding:0; }
    .hn {
      background:var(--ink); color:var(--tp);
      font-family:var(--font-b); line-height:1.6; overflow-x:hidden;
      scroll-behavior:smooth;
    }
    .hn a { text-decoration:none; }
    .hn strong { color:var(--tp); font-weight:600; }

    /* ── NAV ── */
    .hn-nav {
      position:fixed; top:0; left:0; right:0; z-index:200;
      height:72px; padding:0 clamp(1.5rem,4vw,4rem);
      display:flex; align-items:center; justify-content:space-between;
      background:rgba(10,10,20,.7); backdrop-filter:blur(24px) saturate(180%);
      border-bottom:1px solid var(--gb);
    }
    .hn-logo {
      font-family:var(--font-d); font-size:1.5rem; font-weight:800;
      background:linear-gradient(135deg,var(--cyan),var(--vl));
      -webkit-background-clip:text; -webkit-text-fill-color:transparent;
      cursor:pointer; letter-spacing:-.02em;
    }
    .hn-logo span { -webkit-text-fill-color:var(--cyan); }
    .hn-nav-links { display:flex; gap:2rem; list-style:none; }
    .hn-nav-links a { color:var(--ts); font-size:.875rem; font-weight:500; transition:color .2s; }
    .hn-nav-links a:hover { color:var(--tp); }
    .hn-nav-cta { display:flex; gap:.75rem; align-items:center; }

    /* ── BUTTONS ── */
    .hn-btn-ghost {
      background:transparent; border:1px solid var(--gb); color:var(--ts);
      padding:.5rem 1.25rem; border-radius:8px; font-family:var(--font-b);
      font-size:.875rem; font-weight:500; cursor:pointer; transition:all .2s;
    }
    .hn-btn-ghost:hover { border-color:var(--cyan); color:var(--cyan); }
    .hn-btn-primary {
      background:linear-gradient(135deg,var(--surface),var(--ink)); border:none;
      color:#fff; padding:.6rem 1.5rem; border-radius:8px; font-family:var(--font-b);
      font-size:.875rem; font-weight:600; cursor:pointer;
      box-shadow:0 4px 20px rgba(27,38,59,.4); transition:all .25s;
    }
    .hn-btn-primary:hover { box-shadow:0 6px 28px rgba(27,38,59,.55); transform:translateY(-1px); }
    .hn-btn-hero {
      background:linear-gradient(135deg,var(--accent),var(--surface)); border:none;
      color:#fff; padding:.85rem 2rem; border-radius:10px; font-family:var(--font-d);
      font-size:1rem; font-weight:700; cursor:pointer;
      box-shadow:0 4px 24px rgba(65,90,119,.45); transition:all .25s;
      display:inline-flex; align-items:center; gap:.5rem;
    }
    .hn-btn-hero:hover { box-shadow:0 6px 32px rgba(65,90,119,.6); transform:translateY(-2px); }
    .hn-btn-outline {
      background:var(--glass); border:1px solid var(--gb); color:var(--tp);
      padding:.85rem 2rem; border-radius:10px; font-family:var(--font-b);
      font-size:1rem; font-weight:500; cursor:pointer;
      backdrop-filter:blur(8px); transition:all .25s;
      display:inline-flex; align-items:center; gap:.5rem;
    }
    .hn-btn-outline:hover { border-color:var(--vl); color:var(--vl); }

    /* ── HERO ── */
    .hn-hero {
      position:relative; min-height:100vh; display:grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items:center; gap: clamp(2rem, 4vw, 5rem);
      padding:72px clamp(1.5rem,6vw,7rem) 4rem; overflow:hidden; z-index:1;
    }
    .hn-hero-bg {
      position:absolute; inset:0; pointer-events:none;
      background:
        radial-gradient(ellipse 80% 60% at 60% 40%,rgba(65,90,119,.2) 0%,transparent 60%),
        radial-gradient(ellipse 60% 50% at 20% 80%,rgba(119,141,169,.12) 0%,transparent 55%),
        radial-gradient(ellipse 40% 40% at 80% 10%,rgba(27,38,59,.15) 0%,transparent 50%);
    }
    .hn-orb {
      position:absolute; border-radius:50%;
      filter:blur(80px); pointer-events:none; z-index:0;
    }
    .hn-hero-content {
      position:relative; z-index:2; max-width:620px; min-width:0;
      animation:hnFadeUp .9s cubic-bezier(.22,1,.36,1) both;
    }
    .hn-badge {
      display:inline-flex; align-items:center; gap:.5rem;
      background:rgba(119,141,169,.12); border:1px solid rgba(119,141,169,.3);
      border-radius:999px; padding:.35rem 1rem;
      font-size:.75rem; font-weight:600; letter-spacing:.08em;
      text-transform:uppercase; color:var(--cyan); margin-bottom:1.75rem;
    }
    .hn-badge-dot {
      width:6px; height:6px; background:var(--cyan); border-radius:50%;
      animation:hnPulse 2s infinite;
    }
    .hn-h1 {
      font-family:var(--font-d); font-size:clamp(2.8rem,5.5vw,5rem);
      font-weight:800; line-height:1.05; letter-spacing:-.03em; margin-bottom:1.5rem;
      color:var(--tp);
    }
    .hn-h1-grad {
      background:linear-gradient(135deg,#ffffff 0%,var(--light) 45%,var(--accent) 100%);
      -webkit-background-clip:text; background-clip:text;
      -webkit-text-fill-color:transparent;
      color:var(--light);
    }
    .hn-hero-desc {
      font-size:1.1rem; color:var(--ts); max-width:500px;
      margin-bottom:2.5rem; line-height:1.75;
    }
    .hn-hero-actions { display:flex; gap:1rem; flex-wrap:wrap; align-items:center; }
    .hn-hero-stats { display:flex; gap:2rem; margin-top:3.5rem; flex-wrap:wrap; max-width:520px; }
    .hn-stat-val {
      font-family:var(--font-d); font-size:2rem; font-weight:800;
      background:linear-gradient(135deg,#fff,var(--cyan));
      -webkit-background-clip:text; -webkit-text-fill-color:transparent;
    }
    .hn-stat-label { font-size:.8rem; color:var(--tm); text-transform:uppercase; letter-spacing:.06em; margin-top:.15rem; }

    /* ── FLOATING CARDS ── */
    .hn-hero-cards {
      position:relative; z-index:3; flex-shrink:0;
      display:flex; flex-direction:column; gap:1.25rem;
      animation:hnFadeLeft 1s .3s cubic-bezier(.22,1,.36,1) both;
    }
    .hn-float-card {
      background:rgba(15,15,30,.8); border:1px solid var(--gb);
      backdrop-filter:blur(20px); border-radius:16px;
      padding:1.25rem 1.5rem; width:260px;
      box-shadow:0 20px 60px rgba(0,0,0,.5);
      position:relative; overflow:hidden;
      transition:box-shadow .3s ease;
    }
    .hn-float-card::before {
      content:''; position:absolute; inset:0;
      background:linear-gradient(135deg,rgba(255,255,255,.04),transparent);
      pointer-events:none;
    }
    .hn-float-card:hover { box-shadow:0 30px 80px rgba(0,0,0,.65); }
    .hn-fc-icon {
      width:36px; height:36px; border-radius:10px;
      display:flex; align-items:center; justify-content:center;
      margin-bottom:.85rem; font-size:1.1rem;
    }
    .hn-fc-title { font-size:.7rem; font-weight:600; text-transform:uppercase; letter-spacing:.07em; color:var(--tm); margin-bottom:.3rem; }
    .hn-fc-val { font-family:var(--font-d); font-size:1.6rem; font-weight:700; }
    .hn-fc-sub { font-size:.78rem; color:var(--ts); margin-top:.25rem; }
    .hn-mini-bar { height:4px; border-radius:99px; background:rgba(255,255,255,.08); margin-top:.85rem; overflow:hidden; }
    .hn-mini-bar-fill { height:100%; border-radius:99px; }

    /* float animations */
    .hn-fl1 { animation:hnFloat 4s ease-in-out infinite; }
    .hn-fl2 { animation:hnFloat 5.5s ease-in-out infinite .8s; }
    .hn-fl3 { animation:hnFloat 3.8s ease-in-out infinite 1.5s; }

    /* ── LOGOS ── */
    .hn-logos {
      position:relative; z-index:1;
      padding:2.5rem clamp(1.5rem,6vw,7rem);
      border-top:1px solid var(--gb); border-bottom:1px solid var(--gb);
      display:flex; align-items:center; gap:2rem;
      background:rgba(255,255,255,.015); overflow:hidden;
    }
    .hn-logos-label { font-size:.72rem; letter-spacing:.08em; text-transform:uppercase; color:var(--tm); white-space:nowrap; min-width:140px; }
    .hn-logos-scroll {
      display:flex; gap:3rem; align-items:center; overflow:hidden;
      mask-image:linear-gradient(to right,transparent,black 10%,black 90%,transparent);
    }
    .hn-logo-item { font-family:var(--font-d); font-size:.9rem; font-weight:700; letter-spacing:.04em; color:rgba(255,255,255,.25); white-space:nowrap; transition:color .2s; }
    .hn-logo-item:hover { color:rgba(255,255,255,.6); }

    /* ── SECTIONS ── */
    .hn-section { position:relative; z-index:1; padding:clamp(4rem,8vw,9rem) clamp(1.5rem,6vw,7rem); }
    .hn-eyebrow { display:inline-flex; align-items:center; gap:.5rem; font-size:.7rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--cyan); margin-bottom:1.25rem; }
    .hn-eyebrow-bar { width:24px; height:2px; background:linear-gradient(to right,var(--cyan),var(--vl)); border-radius:1px; }
    .hn-h2 { font-family:var(--font-d); font-size:clamp(2rem,3.5vw,3.25rem); font-weight:800; letter-spacing:-.03em; line-height:1.1; margin-bottom:1.25rem; }
    .hn-sub { font-size:1.05rem; color:var(--ts); max-width:560px; line-height:1.7; }

    /* ── FEATURES GRID ── */
    .hn-feat-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:1.5rem; margin-top:3.5rem; }
    .hn-feat-card {
      background:var(--glass); border:1px solid var(--gb); border-radius:20px;
      padding:2rem; transition:all .35s; position:relative; overflow:hidden; cursor:default;
    }
    .hn-feat-card:hover { transform:translateY(-5px); border-color:rgba(167,139,250,.3); }
    .hn-feat-card::after {
      content:''; position:absolute; inset:-1px; border-radius:20px;
      background:linear-gradient(135deg,var(--cyan),var(--vl));
      opacity:0; transition:opacity .35s; z-index:-1;
    }
    .hn-feat-card:hover::after { opacity:.1; }
    .hn-feat-icon { width:52px; height:52px; border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:1.4rem; margin-bottom:1.25rem; }
    .hn-feat-card h3 { font-family:var(--font-d); font-size:1.15rem; font-weight:700; letter-spacing:-.01em; margin-bottom:.65rem; }
    .hn-feat-card p { font-size:.875rem; color:var(--ts); line-height:1.65; }
    .hn-tag { display:inline-block; margin-top:1rem; padding:.28rem .8rem; border-radius:999px; font-size:.7rem; font-weight:600; letter-spacing:.05em; text-transform:uppercase; }

    /* ── IMAGE SHOWCASE ── */
    .hn-showcase-grid { display:grid; grid-template-columns:1fr 1fr 1fr; grid-template-rows:260px 200px; gap:1.25rem; margin-top:3rem; }
    .hn-si { border-radius:16px; overflow:hidden; position:relative; cursor:pointer; }
    .hn-si:first-child { grid-column:span 2; grid-row:span 2; }
    .hn-si img { width:100%; height:100%; object-fit:cover; transition:transform .6s cubic-bezier(.22,1,.36,1),filter .4s; filter:saturate(.7) brightness(.75); display:block; }
    .hn-si:hover img { transform:scale(1.06); filter:saturate(1.1) brightness(.9); }
    .hn-si-overlay { position:absolute; inset:0; background:linear-gradient(to top,rgba(10,10,20,.85) 0%,transparent 55%); display:flex; align-items:flex-end; padding:1.5rem; opacity:0; transition:opacity .3s; }
    .hn-si:hover .hn-si-overlay { opacity:1; }
    .hn-si-text { font-size:.85rem; font-weight:500; color:#fff; }

    /* ── AI ENGINE ── */
    .hn-aie-wrap { background:linear-gradient(135deg,rgba(124,58,237,.06) 0%,rgba(0,212,255,.04) 100%); border-top:1px solid var(--gb); border-bottom:1px solid var(--gb); }
    .hn-aie-inner { display:grid; grid-template-columns:1fr 1fr; gap:5rem; align-items:center; }
    .hn-pipeline { display:flex; flex-direction:column; gap:.85rem; }
    .hn-ps {
      display:flex; align-items:center; gap:1.25rem;
      background:var(--glass); border:1px solid var(--gb);
      border-radius:14px; padding:1rem 1.4rem; transition:all .3s; cursor:default;
    }
    .hn-ps:hover { border-color:rgba(0,212,255,.3); background:rgba(0,212,255,.04); transform:translateX(6px); }
    .hn-ps-num {
      width:32px; height:32px; border-radius:8px; flex-shrink:0;
      background:linear-gradient(135deg,var(--violet),#4f46e5);
      display:flex; align-items:center; justify-content:center;
      font-size:.72rem; font-weight:700;
    }
    .hn-ps h4 { font-family:var(--font-d); font-size:.93rem; font-weight:700; }
    .hn-ps p { font-size:.78rem; color:var(--ts); margin-top:.12rem; }
    .hn-ps-score { margin-left:auto; font-family:var(--font-d); font-size:.95rem; font-weight:700; white-space:nowrap; }

    /* ── DASHBOARD ── */
    .hn-db-wrap {
      margin-top:3rem; background:rgba(15,15,30,.9);
      border:1px solid var(--gb); border-radius:24px; overflow:hidden;
      box-shadow:0 40px 120px rgba(0,0,0,.6),0 0 40px rgba(124,58,237,.2);
    }
    .hn-db-top { background:rgba(10,10,20,.95); border-bottom:1px solid var(--gb); padding:1rem 1.5rem; display:flex; align-items:center; gap:1.5rem; }
    .hn-db-dots { display:flex; gap:.4rem; }
    .hn-db-dot { width:10px; height:10px; border-radius:50%; }
    .hn-db-nav { display:flex; gap:1rem; margin-left:.5rem; }
    .hn-db-nav-item { font-size:.72rem; font-weight:500; color:var(--tm); padding:.25rem .65rem; border-radius:6px; }
    .hn-db-nav-item.active { background:rgba(124,58,237,.2); color:var(--vl); }
    .hn-db-body { display:grid; grid-template-columns:200px 1fr; min-height:480px; }
    .hn-db-sb { background:rgba(8,8,16,.8); border-right:1px solid var(--gb); padding:1.5rem 1rem; display:flex; flex-direction:column; gap:.5rem; }
    .hn-db-si { display:flex; align-items:center; gap:.75rem; padding:.6rem .75rem; border-radius:8px; font-size:.78rem; font-weight:500; color:var(--tm); transition:all .2s; cursor:default; }
    .hn-db-si:hover { color:var(--tp); background:var(--glass); }
    .hn-db-si.active { background:rgba(119,141,169,.15); color:var(--light); }
    .hn-db-dot-sm { width:6px; height:6px; border-radius:50%; background:var(--accent); flex-shrink:0; }
    .hn-db-main { padding:1.5rem; display:grid; grid-template-columns:repeat(4,1fr); grid-template-rows:auto auto 1fr; gap:1rem; }
    .hn-kpi { background:var(--glass); border:1px solid var(--gb); border-radius:12px; padding:1.1rem; }
    .hn-kpi-label { font-size:.68rem; text-transform:uppercase; letter-spacing:.06em; color:var(--tm); margin-bottom:.35rem; }
    .hn-kpi-val { font-family:var(--font-d); font-size:1.6rem; font-weight:800; letter-spacing:-.03em; }
    .hn-kpi-trend { font-size:.72rem; margin-top:.3rem; }
    .hn-cw { grid-column:span 2; background:var(--glass); border:1px solid var(--gb); border-radius:12px; padding:1.1rem; }
    .hn-cw h4 { font-size:.78rem; font-weight:600; color:var(--ts); margin-bottom:1rem; }
    .hn-chart-bars { height:80px; display:flex; align-items:flex-end; gap:4px; }
    .hn-bar { flex:1; border-radius:4px 4px 0 0; background:linear-gradient(to top,var(--violet),var(--cyan)); opacity:.7; transition:opacity .2s; cursor:default; }
    .hn-bar:hover { opacity:1; }
    .hn-af { grid-column:span 2; grid-row:span 2; background:var(--glass); border:1px solid var(--gb); border-radius:12px; padding:1.1rem; overflow:hidden; }
    .hn-af h4 { font-size:.78rem; font-weight:600; color:var(--ts); margin-bottom:1rem; }
    .hn-ai-item { display:flex; align-items:flex-start; gap:.75rem; padding:.65rem 0; border-bottom:1px solid rgba(255,255,255,.05); }
    .hn-ai-item:last-child { border-bottom:none; }
    .hn-av { width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.65rem; font-weight:700; flex-shrink:0; }
    .hn-at { font-size:.75rem; color:var(--ts); line-height:1.5; }
    .hn-atime { font-size:.67rem; color:var(--tm); margin-top:.2rem; }

    /* ── TESTIMONIALS ── */
    .hn-test-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(320px,1fr)); gap:1.5rem; margin-top:3.5rem; }
    .hn-tc { background:var(--glass); border:1px solid var(--gb); border-radius:20px; padding:2rem; position:relative; transition:all .3s; }
    .hn-tc:hover { transform:translateY(-5px); box-shadow:0 24px 60px rgba(0,0,0,.3); }
    .hn-tq { font-size:2.5rem; background:linear-gradient(135deg,var(--cyan),var(--vl)); -webkit-background-clip:text; -webkit-text-fill-color:transparent; line-height:1; margin-bottom:1rem; }
    .hn-tt { font-size:.9rem; color:var(--ts); line-height:1.7; margin-bottom:1.5rem; }
    .hn-tauthor { display:flex; align-items:center; gap:.85rem; }
    .hn-tav { width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.8rem; font-weight:700; }
    .hn-tn { font-size:.875rem; font-weight:600; }
    .hn-tr { font-size:.75rem; color:var(--tm); }
    .hn-tstars { position:absolute; top:1.5rem; right:1.5rem; color:#f59e0b; font-size:.75rem; letter-spacing:.15em; }

    /* ── PRICING ── */
    .hn-pricing-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1.5rem; margin-top:3.5rem; max-width:1000px; }
    .hn-pc { background:var(--glass); border:1px solid var(--gb); border-radius:24px; padding:2.25rem 2rem; position:relative; transition:all .3s; }
    .hn-pc.featured { background:linear-gradient(135deg,rgba(124,58,237,.12),rgba(0,212,255,.06)); border-color:rgba(124,58,237,.4); box-shadow:0 0 40px rgba(124,58,237,.25); }
    .hn-pbadge { position:absolute; top:-12px; left:50%; transform:translateX(-50%); background:linear-gradient(135deg,var(--violet),var(--cyan)); color:#fff; padding:.3rem 1rem; border-radius:999px; font-size:.7rem; font-weight:700; letter-spacing:.05em; text-transform:uppercase; white-space:nowrap; }
    .hn-pplan { font-size:.72rem; font-weight:700; text-transform:uppercase; letter-spacing:.1em; color:var(--tm); margin-bottom:1rem; }
    .hn-pamt { font-family:var(--font-d); font-size:2.75rem; font-weight:800; letter-spacing:-.04em; margin-bottom:.25rem; }
    .hn-pper { font-size:.8rem; color:var(--tm); margin-bottom:1.5rem; }
    .hn-pfeatures { list-style:none; margin-bottom:2rem; display:flex; flex-direction:column; gap:.65rem; }
    .hn-pfeatures li { font-size:.85rem; color:var(--ts); display:flex; align-items:center; gap:.65rem; }
    .hn-pcheck { color:#10b981; font-size:.8rem; }
    .hn-px { color:var(--tm); font-size:.8rem; }
    .hn-pc-btn { width:100%; padding:.75rem; font-size:.9rem; border-radius:10px; }

    /* ── CTA ── */
    .hn-cta { text-align:center; background:linear-gradient(135deg,rgba(124,58,237,.08),rgba(0,212,255,.05)); border-top:1px solid var(--gb); padding:clamp(4rem,8vw,9rem) clamp(1.5rem,6vw,7rem); }
    .hn-cta-actions { display:flex; gap:1rem; justify-content:center; flex-wrap:wrap; }

    /* ── FOOTER ── */
    .hn-footer { background:rgba(5,5,12,.95); border-top:1px solid var(--gb); padding:3.5rem clamp(1.5rem,6vw,7rem) 2rem; position:relative; z-index:1; }
    .hn-footer-top { display:grid; grid-template-columns:1.5fr repeat(3,1fr); gap:3rem; margin-bottom:3rem; }
    .hn-footer-brand p { font-size:.85rem; color:var(--tm); max-width:260px; line-height:1.6; margin-top:.85rem; }
    .hn-footer-col h5 { font-family:var(--font-d); font-size:.8rem; font-weight:700; text-transform:uppercase; letter-spacing:.08em; color:var(--ts); margin-bottom:1.15rem; }
    .hn-footer-col ul { list-style:none; display:flex; flex-direction:column; gap:.65rem; }
    .hn-footer-col a { color:var(--tm); font-size:.85rem; transition:color .2s; }
    .hn-footer-col a:hover { color:var(--tp); }
    .hn-footer-bottom { border-top:1px solid var(--gb); padding-top:1.5rem; display:flex; justify-content:space-between; align-items:center; font-size:.78rem; color:var(--tm); flex-wrap:wrap; gap:1rem; }

    /* ── DEMO ACCOUNTS ── */
    .hn-demo { border-top:1px solid var(--gb); background:rgba(8,12,24,.6); }
    .hn-demo-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:1rem; margin-top:2rem; }
    .hn-demo-card {
      background:var(--glass); border:1px solid var(--gb); border-radius:14px;
      padding:1.1rem 1.25rem; transition:border-color .2s, transform .2s;
    }
    .hn-demo-card:hover { border-color:rgba(224,225,221,.35); transform:translateY(-2px); }
    .hn-demo-role { font-size:.68rem; font-weight:700; text-transform:uppercase; letter-spacing:.08em; color:var(--accent); margin-bottom:.35rem; }
    .hn-demo-email { font-family:monospace; font-size:.82rem; color:var(--tp); font-weight:600; word-break:break-all; }
    .hn-demo-tab { font-size:.72rem; color:var(--tm); margin-top:.5rem; }
    .hn-demo-note {
      margin-top:1.5rem; padding:1rem 1.25rem; border-radius:12px;
      background:rgba(119,141,169,.12); border:1px solid var(--gb);
      font-size:.85rem; color:var(--ts); line-height:1.65;
    }

    /* ── KEYFRAMES ── */
    @keyframes hnFadeUp   { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
    @keyframes hnFadeLeft { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
    @keyframes hnFloat    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
    @keyframes hnPulse    { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.7)} }

    /* ── RESPONSIVE ── */
    @media (max-width:1100px) {
      .hn-hero { grid-template-columns:1fr; }
      .hn-hero-cards { display:none !important; }
    }
    @media (max-width:900px) {
      .hn-aie-inner  { grid-template-columns:1fr; gap:3rem; }
      .hn-db-body    { grid-template-columns:1fr; }
      .hn-db-sb      { display:none !important; }
      .hn-db-main    { grid-template-columns:repeat(2,1fr); }
      .hn-pricing-grid { grid-template-columns:1fr; max-width:420px; }
      .hn-showcase-grid { grid-template-columns:1fr 1fr; grid-template-rows:auto; }
      .hn-si:first-child { grid-column:span 2; grid-row:span 1; }
      .hn-footer-top { grid-template-columns:1fr 1fr; }
    }
    @media (max-width:600px) {
      .hn-nav-links  { display:none !important; }
      .hn-db-main    { grid-template-columns:1fr; }
      .hn-footer-top { grid-template-columns:1fr; }
    }
  `;

  // ─── RENDER ──────────────────────────────────────────────────────────────

  return (
    <>
      <style>{css}</style>
      <canvas
        ref={canvasRef}
        style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
      />

      <div className="hn">

        {/* ── NAV ───────────────────────────────────────────────── */}
        <nav className="hn-nav">
          <div className="hn-logo" onClick={goLogin}>
            Hire<span>nex</span>
          </div>
          <ul className="hn-nav-links">
            {[
              ['Features', '#hn-features'],
              ['Careers Site', '/careers'],
              ['AI Screening', '#hn-ai'],
              ['AI Interview', '#hn-ai-interview'],
              ['For Applicants', '#hn-applicants'],
              ['Live Demo', '#hn-demo'],
              ['Pricing', '#hn-pricing'],
            ].map(([item, href]) => (
              <li key={item}>
                {href.startsWith('/') ? (
                  <a href={href} onClick={e => { e.preventDefault(); navigate(href); }}>{item}</a>
                ) : (
                  <a href={href}>{item}</a>
                )}
              </li>
            ))}
          </ul>
          <div className="hn-nav-cta">
            <ThemeToggle variant="public" />
            <button className="hn-btn-ghost" onClick={goCareers}>Careers</button>
            <button className="hn-btn-ghost" onClick={goLogin}>Staff Sign In</button>
            <button className="hn-btn-primary" onClick={goTrack}>Track Application</button>
          </div>
        </nav>

        {/* ── HERO ──────────────────────────────────────────────── */}
        <section className="hn-hero">
          <div className="hn-hero-bg" />
          <div className="hn-orb" style={{ width:500, height:500, background:'radial-gradient(circle,rgba(65,90,119,.2),transparent 70%)', top:-100, right:-100 }} />
          <div className="hn-orb" style={{ width:400, height:400, background:'radial-gradient(circle,rgba(119,141,169,.12),transparent 70%)', bottom:100, left:-150 }} />

          <div className="hn-hero-content">
            <div className="hn-badge">
              <span className="hn-badge-dot" />
              AI-Powered HRMS Platform
            </div>
            <h1 className="hn-h1">
              The Future of<br />
              <span className="hn-h1-grad">Intelligent HR</span><br />
              Management
            </h1>
            <p className="hn-hero-desc">
              Hirenex fuses cutting-edge AI with enterprise-grade HR workflows —
              automating recruitment, predicting attrition, and delivering
              real-time workforce intelligence at scale.
            </p>
            <div className="hn-hero-actions">
              <button className="hn-btn-hero" onClick={goCareers}>Browse Open Jobs</button>
              <button className="hn-btn-outline" onClick={goTrack}>Track Application</button>
              <button className="hn-btn-outline" onClick={goLogin}>Staff Sign In</button>
            </div>
            <div className="hn-hero-stats">
              {[
                { v: 98,  s: '%', l: 'AI Match Accuracy' },
                { v: 12,  s: '×', l: 'Faster Hiring'     },
                { v: 40,  s: '%', l: 'Cost Reduction'     },
              ].map(stat => (
                <div key={stat.l}>
                  <div className="hn-stat-val" data-count={stat.v} data-suffix={stat.s}>
                    {stat.v}{stat.s}
                  </div>
                  <div className="hn-stat-label">{stat.l}</div>
                </div>
              ))}
              <div>
                <div className="hn-stat-val">500+</div>
                <div className="hn-stat-label">Enterprise Clients</div>
              </div>
            </div>
          </div>

          {/* Floating cards */}
          <div className="hn-hero-cards">
            {[
              { cls:'hn-fl1', iconBg:'rgba(119,141,169,.2)', iconC:'#778DA9', title:'AI Score',        val:'94.7', valC:'#E0E1DD', sub:'Top candidate match',    bar:true,  barW:'94%' },
              { cls:'hn-fl2', iconBg:'rgba(65,90,119,.35)',  iconC:'#778DA9', title:'Hired This Month', val:'142',  valC:'#E0E1DD', sub:'Up 38% vs last month',   bar:false             },
              { cls:'hn-fl3', iconBg:'rgba(45,106,79,.2)',   iconC:'#2D6A4F', title:'ATS Score',        val:'A+',   valC:'#E0E1DD', sub:'Resume parsed in 0.3s', bar:false             },
            ].map((c, i) => (
              <div key={i} className={`hn-float-card ${c.cls}`}>
                <div className="hn-fc-icon" style={{ background: c.iconBg }}><FeatureMark color={c.iconC} size={18} /></div>
                <div className="hn-fc-title">{c.title}</div>
                <div className="hn-fc-val" style={{ color: c.valC }}>{c.val}</div>
                <div className="hn-fc-sub">{c.sub}</div>
                {c.bar && (
                  <div className="hn-mini-bar">
                    <div className="hn-mini-bar-fill" style={{ width: c.barW, background: 'linear-gradient(to right,#778DA9,#415A77)' }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── LOGOS ─────────────────────────────────────────────── */}
        <div className="hn-logos">
          <span className="hn-logos-label">Trusted by 500+ enterprises</span>
          <div className="hn-logos-scroll">
            {['INFOSYS','WIPRO','TATA STEEL','RELIANCE','HCL TECH','MAHINDRA','HDFC BANK','ZOMATO','FLIPKART','BYJU\'S'].map(l => (
              <span key={l} className="hn-logo-item">{l}</span>
            ))}
          </div>
        </div>

        {/* ── FEATURES ──────────────────────────────────────────── */}
        <section id="hn-features" className="hn-section">
          <div className="hn-orb" style={{ width:350, height:350, top:'50%', right:-100, background:'radial-gradient(circle,rgba(0,212,255,.07),transparent 70%)' }} />
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> Platform Capabilities</div>
          <h2 className="hn-h2">Everything HR needs,<br />powered by AI</h2>
          <p className="hn-sub">From talent acquisition to workforce optimization — Hirenex handles the full employee lifecycle with intelligent automation.</p>
          <div className="hn-feat-grid">
            {features.map(f => (
              <div key={f.title} className="hn-feat-card hn-anim">
                <div className="hn-feat-icon" style={{ background: f.bg }}><FeatureMark color={f.tagC} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <span className="hn-tag" style={{ background: f.tagBg, color: f.tagC }}>{f.tag}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── IMAGE SHOWCASE ────────────────────────────────────── */}
        <section className="hn-section" style={{ borderTop: '1px solid var(--gb)', paddingTop: 'clamp(3rem,6vw,7rem)' }}>
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> Platform Experience</div>
          <h2 className="hn-h2">Designed for the<br />modern enterprise</h2>
          <div className="hn-showcase-grid">
            <div className="hn-si">
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1200&q=80"
                alt="Unified workforce command center"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&q=80'; }}
              />
              <div className="hn-si-overlay"><span className="hn-si-text">Unified workforce command center</span></div>
            </div>
            <div className="hn-si">
              <img
                src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=700&q=80"
                alt="AI analytics in real-time"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=700&q=80'; }}
              />
              <div className="hn-si-overlay"><span className="hn-si-text">AI analytics in real-time</span></div>
            </div>
            <div className="hn-si">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=700&q=80"
                alt="AI-powered recruitment"
                onError={e => { e.target.src = 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=700&q=80'; }}
              />
              <div className="hn-si-overlay"><span className="hn-si-text">AI-powered recruitment flow</span></div>
            </div>
          </div>
        </section>

        {/* ── AI ENGINE ─────────────────────────────────────────── */}
        <section id="hn-ai" className="hn-section hn-aie-wrap">
          <div className="hn-aie-inner">
            <div>
              <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> AI Recruitment Engine</div>
              <h2 className="hn-h2">From resume to<br />hire in minutes</h2>
              <p className="hn-sub" style={{ marginBottom: '2rem' }}>
                Hirenex's 8-stage AI pipeline processes thousands of applications
                simultaneously, surfacing the best talent with objective, bias-free scoring.
              </p>
              <div style={{ display:'flex', gap:'2rem', flexWrap:'wrap' }}>
                {[
                  { v:'8.2s',  l:'Avg. resume parse time',  c:'#00d4ff' },
                  { v:'97.3%', l:'ATS compatibility rate',   c:'#a78bfa' },
                ].map(s => (
                  <div key={s.l}>
                    <div style={{ fontFamily:"'Syne',sans-serif", fontSize:'2.2rem', fontWeight:800, color:s.c }}>{s.v}</div>
                    <div style={{ fontSize:'.78rem', color:'var(--tm)', textTransform:'uppercase', letterSpacing:'.06em' }}>{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hn-pipeline">
              {pipelineSteps.map(s => (
                <div key={s.n} className="hn-ps hn-anim">
                  <div className="hn-ps-num">{s.n}</div>
                  <div><h4>{s.title}</h4><p>{s.desc}</p></div>
                  <span className="hn-ps-score" style={{ color: s.sc }}>{s.score}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── AI INTERVIEW ──────────────────────────────────────── */}
        <section id="hn-ai-interview" className="hn-section" style={{ borderTop: '1px solid var(--gb)' }}>
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> AI Interview</div>
          <h2 className="hn-h2">Structured interviews.<br />Automated evaluation.</h2>
          <p className="hn-sub" style={{ marginBottom: '2.5rem' }}>
            HR teams run Gemini-powered technical interviews inside Hirenex — questions are generated from each candidate profile,
            responses are scored automatically, and recommendations update the hiring pipeline.
          </p>
          <div className="hn-feat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {[
              { title: 'Dynamic Questions', desc: 'Role-specific questions generated from resume and job description.', tagC: '#778DA9' },
              { title: 'Automated Scoring', desc: 'AI evaluates technical depth, communication, and role fit on a 0–100 scale.', tagC: '#2D6A4F' },
              { title: 'Pipeline Sync', desc: 'Interview results move candidates to Interviewed or Shortlisted automatically.', tagC: '#E0E1DD' },
            ].map(f => (
              <div key={f.title} className="hn-feat-card hn-anim">
                <div className="hn-feat-icon" style={{ background: 'rgba(65,90,119,.3)' }}><FeatureMark color={f.tagC} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
            <button className="hn-btn-hero" onClick={goLogin}>Staff Sign In to Run Interviews</button>
            <button className="hn-btn-outline" onClick={goCareers}>Apply as Candidate</button>
          </div>
        </section>

        {/* ── PUBLIC APPLICANT PORTAL ───────────────────────────── */}
        <section id="hn-applicants" className="hn-section" style={{ borderTop: '1px solid var(--gb)' }}>
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> Public Careers Portal</div>
          <h2 className="hn-h2">Apply online.<br />Track every step.</h2>
          <p className="hn-sub" style={{ marginBottom: '2.5rem' }}>
            Hirenex includes a public careers website with AI resume screening, instant application IDs,
            email updates on stage changes, and a self-service applicant portal.
          </p>
          <div className="hn-feat-grid">
            {[
              { bg: 'rgba(65,90,119,.3)', title: 'Public Careers Site', desc: 'Browse open roles at /careers and apply with a PDF resume — no HR login needed.', tag: 'Public', tagBg: 'rgba(119,141,169,.15)', tagC: '#778DA9' },
              { bg: 'rgba(27,38,59,.45)', title: 'Instant AI Screening', desc: 'Every application is parsed and scored against the job description automatically on submit.', tag: 'AI', tagBg: 'rgba(65,90,119,.25)', tagC: '#E0E1DD' },
              { bg: 'rgba(45,106,79,.15)', title: 'Email on Stage Change', desc: 'Candidates receive email when shortlisted, rejected, or moved to interview — powered by SMTP.', tag: 'Notify', tagBg: 'rgba(45,106,79,.12)', tagC: '#2D6A4F' },
              { bg: 'rgba(188,108,37,.12)', title: 'Application Tracking', desc: 'Use your Application ID + email at /application-status. HR can release AI screening results when ready.', tag: 'Portal', tagBg: 'rgba(188,108,37,.1)', tagC: '#BC6C25' },
            ].map(f => (
              <div key={f.title} className="hn-feat-card hn-anim">
                <div className="hn-feat-icon" style={{ background: f.bg }}><FeatureMark color={f.tagC} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <span className="hn-tag" style={{ background: f.tagBg, color: f.tagC }}>{f.tag}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
            <button className="hn-btn-hero" onClick={goCareers}>View Open Jobs</button>
            <button className="hn-btn-outline" onClick={goTrack}>Track Application</button>
          </div>
        </section>

        {/* ── DASHBOARD PREVIEW ─────────────────────────────────── */}
        <section id="hn-dashboard" className="hn-section">
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> Live Dashboard</div>
          <h2 className="hn-h2">Your entire workforce<br />at a glance</h2>
          <div className="hn-db-wrap">
            {/* Topbar */}
            <div className="hn-db-top">
              <div className="hn-db-dots">
                {['#ff5f57','#febc2e','#28c840'].map(c => <div key={c} className="hn-db-dot" style={{ background:c }} />)}
              </div>
              <div className="hn-db-nav">
                {['Overview','Recruitment','Analytics','Payroll','Reports'].map((n, i) => (
                  <span key={n} className={`hn-db-nav-item${i === 0 ? ' active' : ''}`}>{n}</span>
                ))}
              </div>
            </div>
            <div className="hn-db-body">
              {/* Sidebar */}
              <div className="hn-db-sb">
                {['Dashboard','Employees','Recruitment','AI Interview','Attendance','Payroll','Performance','Reports'].map((label, i) => (
                  <div key={label} className={`hn-db-si${i === 0 ? ' active' : ''}`}>
                    <span className="hn-db-dot-sm" />{label}
                  </div>
                ))}
              </div>
              {/* Main grid */}
              <div className="hn-db-main">
                {/* KPIs */}
                {kpis.map(k => (
                  <div key={k.label} className="hn-kpi">
                    <div className="hn-kpi-label">{k.label}</div>
                    <div className="hn-kpi-val" style={{ color: k.color }}>{k.value}</div>
                    <div className="hn-kpi-trend" style={{ color: k.tc }}>{k.trend}</div>
                  </div>
                ))}
                {/* Bar chart */}
                <div className="hn-cw">
                  <h4>Hiring Pipeline — Last 8 Months</h4>
                  <div className="hn-chart-bars">
                    {[55,70,45,80,60,95,75,88].map((h, i) => (
                      <div key={i} className="hn-bar" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                {/* Department bars */}
                <div className="hn-cw">
                  <h4>Department Headcount</h4>
                  <div style={{ display:'flex', flexDirection:'column', gap:6, marginTop:8 }}>
                    {deptBars.map(d => (
                      <div key={d.label} style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontSize:'.67rem', color:'var(--tm)', width:48, textAlign:'right' }}>{d.label}</span>
                        <div style={{ flex:1, height:8, borderRadius:4, background:'rgba(255,255,255,.08)' }}>
                          <div style={{ width:d.w, height:'100%', borderRadius:4, background:`linear-gradient(to right,${d.grad})` }} />
                        </div>
                        <span style={{ fontSize:'.67rem', color:'var(--tm)' }}>{d.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Activity feed */}
                <div className="hn-af">
                  <h4>Recent AI Activity</h4>
                  {activityFeed.map((a, i) => (
                    <div key={i} className="hn-ai-item">
                      <div className="hn-av" style={{ background: `linear-gradient(135deg,${a.grad})` }}>{a.initials}</div>
                      <div>
                        <div className="hn-at">{a.text}</div>
                        <div className="hn-atime">{a.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Score ring */}
                <div className="hn-kpi" style={{ textAlign:'center' }}>
                  <div className="hn-kpi-label" style={{ marginBottom:8 }}>AI Health Score</div>
                  <div style={{ position:'relative', width:70, height:70, margin:'0 auto' }}>
                    <svg viewBox="0 0 70 70" fill="none" style={{ width:70, height:70, transform:'rotate(-90deg)' }}>
                      <circle cx="35" cy="35" r="30" stroke="rgba(255,255,255,.08)" strokeWidth="5"/>
                      <circle cx="35" cy="35" r="30" stroke="url(#hnScoreG)" strokeWidth="5"
                        strokeDasharray="188.5" strokeDashoffset="28" strokeLinecap="round"/>
                      <defs>
                        <linearGradient id="hnScoreG" x1="0" y1="0" x2="70" y2="70" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#00d4ff"/>
                          <stop offset="100%" stopColor="#7c3aed"/>
                        </linearGradient>
                      </defs>
                    </svg>
                    <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Syne',sans-serif", fontSize:'1rem', fontWeight:800, color:'#00d4ff' }}>
                      85
                    </div>
                  </div>
                  <div style={{ fontSize:'.72rem', color:'var(--ts)', marginTop:8 }}>Excellent</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── TESTIMONIALS ──────────────────────────────────────── */}
        <section id="hn-testimonials" className="hn-section" style={{ borderTop:'1px solid var(--gb)' }}>
          <div className="hn-orb" style={{ width:400, height:400, top:0, left:-100, background:'radial-gradient(circle,rgba(124,58,237,.08),transparent 70%)' }} />
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> Customer Stories</div>
          <h2 className="hn-h2">Loved by HR leaders<br />worldwide</h2>
          <div className="hn-test-grid">
            {testimonials.map((t, i) => (
              <div key={i} className="hn-tc hn-anim">
                <div className="hn-tstars">★★★★★</div>
                <div className="hn-tq">"</div>
                <p className="hn-tt">{t.q}</p>
                <div className="hn-tauthor">
                  <div className="hn-tav" style={{ background:`linear-gradient(135deg,${t.grad})` }}>
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="hn-tn">{t.name}</div>
                    <div className="hn-tr">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── PRICING ───────────────────────────────────────────── */}
        <section id="hn-pricing" className="hn-section" style={{ borderTop:'1px solid var(--gb)' }}>
          <div className="hn-eyebrow"><span className="hn-eyebrow-bar" /> Pricing</div>
          <h2 className="hn-h2">Scale with your<br />ambitions</h2>
          <p className="hn-sub">Start free, scale globally. No hidden fees. No long-term contracts required.</p>
          <div className="hn-pricing-grid">
            {pricingPlans.map(p => (
              <div key={p.plan} className={`hn-pc hn-anim${p.featured ? ' featured' : ''}`}>
                {p.featured && <div className="hn-pbadge">Most Popular</div>}
                <div className="hn-pplan">{p.plan}</div>
                <div
                  className="hn-pamt"
                  style={p.featured ? { background:'linear-gradient(135deg,#00d4ff,#a78bfa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' } : {}}
                >
                  {p.amount}
                </div>
                <div className="hn-pper">{p.per}</div>
                <ul className="hn-pfeatures">
                  {p.features.map(([ok, text]) => (
                    <li key={text}>
                      <span className={ok ? 'hn-pcheck' : 'hn-px'}>{ok ? '✓' : '✗'}</span>
                      {text}
                    </li>
                  ))}
                </ul>
                <button
                  className={`hn-pc-btn ${p.featured ? 'hn-btn-primary' : 'hn-btn-ghost'}`}
                  onClick={goLogin}
                >
                  {p.featured ? 'Start Free Trial' : p.plan === 'Enterprise' ? 'Contact Sales' : 'Get Started'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────── */}
        <section className="hn-cta">
          <div className="hn-orb" style={{ width:500, height:500, top:-200, left:'50%', transform:'translateX(-50%)', background:'radial-gradient(circle,rgba(124,58,237,.12),transparent 70%)' }} />
          <div className="hn-eyebrow" style={{ justifyContent:'center' }}><span className="hn-eyebrow-bar" /> Get Started Today</div>
          <h2 className="hn-h2">Ready to transform<br />your workforce?</h2>
          <p style={{ fontSize:'1.05rem', color:'var(--ts)', maxWidth:520, margin:'0 auto 2.5rem', lineHeight:1.7 }}>
            Join 500+ enterprise teams already using Hirenex to hire smarter, retain better, and grow faster.
          </p>
          <div className="hn-cta-actions">
            <button className="hn-btn-hero" onClick={goCareers}>Apply for Jobs</button>
            <button className="hn-btn-outline" onClick={goTrack}>Track Application</button>
            <button className="hn-btn-outline" onClick={goLogin}>Staff Sign In</button>
          </div>
          <p style={{ marginTop:'1.25rem', fontSize:'.78rem', color:'var(--tm)' }}>
            No credit card required · Setup in under 5 minutes · Cancel anytime
          </p>
        </section>

        {/* ── DEMO ACCOUNTS (5-tab walkthrough) ─────────────────── */}
        <section id="hn-demo" className="hn-section hn-demo">
          <div className="hn-section-label">Live Demo</div>
          <h2 className="hn-section-title">Open 5 tabs — one per role</h2>
          <p className="hn-section-desc">
            Password for every account below: <strong style={{ color:'var(--tp)' }}>Hirenex@2024</strong>.
            Run <code style={{ color:'var(--light)' }}>npm run seed:demo</code> in hrms-backend if accounts are missing.
          </p>
          <div className="hn-demo-grid">
            {[
              { tab: 'Tab 1', role: 'Management Admin', email: 'mgmt@hirenex.com', url: '/login', note: 'Users, Roles, Sessions, Reports' },
              { tab: 'Tab 2', role: 'Senior Manager', email: 'manager@hirenex.com', url: '/login', note: 'Team approvals (leave step 1)' },
              { tab: 'Tab 3', role: 'HR Recruiter', email: 'hr@hirenex.com', url: '/login', note: 'Recruitment, AI screen, HR leave' },
              { tab: 'Tab 4', role: 'Employee', email: 'employee@hirenex.com', url: '/login', note: 'Apply leave, view payslips' },
              { tab: 'Tab 5', role: 'Applicant', email: 'applicant@hirenex.com', url: '/careers/login', note: 'Careers portal & applications' },
            ].map(d => (
              <div key={d.email} className="hn-demo-card">
                <div className="hn-demo-role">{d.tab} · {d.role}</div>
                <div className="hn-demo-email">{d.email}</div>
                <div className="hn-demo-tab">{d.note}</div>
                <button
                  type="button"
                  className="hn-btn-ghost"
                  style={{ marginTop:'.75rem', width:'100%', fontSize:'.78rem' }}
                  onClick={() => navigate(d.url)}
                >
                  Open {d.role} login →
                </button>
              </div>
            ))}
          </div>
          <div className="hn-demo-note">
            <strong style={{ color:'var(--tp)' }}>Bonus:</strong> <code>admin@hirenex.com</code> has all 4 staff roles on one login (full-app QA only — not a fifth role).
            Demo flow: Employee applies leave → Manager approves → HR finalizes · Applicant applies on Careers → HR screens in Recruitment → Track on Application Status.
          </div>
        </section>

        {/* ── FOOTER ────────────────────────────────────────────── */}
        <footer className="hn-footer">
          <div className="hn-footer-top">
            <div className="hn-footer-brand">
              <div className="hn-logo">Hire<span>nex</span></div>
              <p>The next-generation AI-powered HRMS platform for modern enterprises. Built for scale, designed for humans.</p>
            </div>
            {footerCols.map(col => (
              <div key={col.title} className="hn-footer-col">
                <h5>{col.title}</h5>
                <ul>
                  {col.links.map(link => <li key={link}><a href="#">{link}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="hn-footer-bottom">
            <span>© 2025 Hirenex Technologies Pvt. Ltd. All rights reserved.</span>
            <div style={{ display:'flex', gap:'2rem' }}>
              {['Privacy Policy','Terms of Service','Cookie Policy'].map(l => (
                <a key={l} href="#" style={{ color:'var(--tm)' }}>{l}</a>
              ))}
            </div>
          </div>
        </footer>

      </div>
    </>
  );
}