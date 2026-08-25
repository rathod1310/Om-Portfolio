/**
 * OM RATHOD — DEVELOPER PORTFOLIO JAVASCRIPT ENGINE
 * Master Script: Custom Cursor, 3D Tilts, Interactive Terminal,
 * Scroll Dynamics, Sound Synthesizer, Modal Engine & Project Filtering
 */

(function () {
  "use strict";

  // ==========================================================================
  // 1. STATE & ENVIRONMENT CONFIGURATION
  // ==========================================================================
  const state = {
    soundEnabled: false,
    currentTheme: localStorage.getItem("om_portfolio_theme") || "indigo",
    terminalHistory: [],
    historyIndex: -1,
    isMatrixActive: false,
    audioCtx: null
  };

  // Reduce motion preference check
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Project Details Database for Quick View Modal
  const projectDatabase = {
    tallyerpnext: {
      category: "Python • Django • ERPNext (Active Project)",
      title: "Tally to ERPNext Automated Data Sync Engine",
      img: "Assets/img/tally_erpnext_sync.jpg",
      overview: "Currently in active development: An enterprise-grade bidirectional synchronization middleware engineered with Python and Django to seamlessly bridge Tally ERP with ERPNext. It automates financial ledger exchange, sales and purchase voucher replication, master data mapping, inventory balance synchronization, and tax ledger reconciliation with real-time audit logging.",
      features: [
        "Automated bidirectional sync for Ledgers, Masters, Invoices, and Payment Vouchers between Tally & ERPNext.",
        "High-performance XML request generation and parsing engine interfacing with Tally's HTTP/ODBC server.",
        "Frappe / ERPNext REST API integration with token-based authentication and batch data insertion.",
        "Django admin dashboard for live sync monitoring, manual trigger overrides, failed queue retries, and audit logs.",
        "Automated reconciliation mechanism ensuring zero data discrepancy in accounting balances and tax computations."
      ],
      techStack: ["Python 3", "Django", "ERPNext REST API", "Frappe Framework", "XML / TDL", "MySQL", "Requests", "Background Workers"],
      repo: "https://github.com/rathod1310"
    },
    restaurant: {
      category: "Python • Django Full-Stack",
      title: "Dynamic Restaurant & Banquet Booking Platform",
      img: "Assets/img/restaurant_project.jpg",
      overview: "An end-to-end full-stack web application designed for hospitality businesses to showcase culinary offerings, manage online table reservations, handle banquet inquiries, and maintain digital menus through a customized Django administration interface.",
      features: [
        "Interactive digital menu with category filtering (Appetizers, Main Course, Desserts, Beverages).",
        "Automated booking engine for dining table reservations and large-scale banquet inquiries.",
        "Secure customer inquiry dispatch and notifications via SMTP email backend.",
        "Role-based administrative dashboard for menu item updates, order logs, and booking approvals.",
        "Fully responsive and mobile-optimized user interface with CSS grid and modern styling."
      ],
      techStack: ["Python 3", "Django MVT", "SQLite3 / MySQL", "HTML5", "CSS3", "JavaScript", "Bootstrap 5"],
      repo: "https://github.com/rathod1310"
    },
    library: {
      category: "Frappe Framework • ERPNext Enterprise",
      title: "Enterprise Library & Asset Management ERP System",
      img: "Assets/img/library.webp",
      overview: "A specialized ERP solution engineered on top of the Frappe Framework and ERPNext platform to automate the entire book asset lifecycle, member subscriptions, multi-day loan tracking, and real-time fine calculation.",
      features: [
        "Custom DocTypes for Book Titles, Physical Copies, Member Profiles, and Loan Transactions.",
        "Automated overdue fine computation with server-side Python hooks and scheduled cron triggers.",
        "Comprehensive role-based permission system distinguishing Librarians, Auditors, and Patrons.",
        "Dynamic MariaDB SQL queries for real-time inventory ledger and loan frequency reports.",
        "Automated email notifications for upcoming return deadlines and member renewal alerts."
      ],
      techStack: ["Frappe Framework", "ERPNext", "Python", "MariaDB", "Jinja2", "Linux / Ubuntu", "REST API"],
      repo: "https://github.com/rathod1310"
    },
    jobportal: {
      category: "Python • Django Web Architecture",
      title: "Full-Stack Career & Job Recruitment Portal",
      img: "Assets/img/job_portal.png",
      overview: "A comprehensive recruitment platform connecting hiring managers and job candidates. Features dual-portal authentication, resume upload pipelines, location/category job filters, and live application lifecycle management.",
      features: [
        "Dual-role authentication & access control (Job Seeker vs Employer / Recruiter).",
        "Job posting, candidate application tracking pipeline, and status update workflows.",
        "Multi-parameter search engine with filtering by skill tag, experience level, and city location.",
        "Resume and portfolio document upload handling with secure storage verification.",
        "Database normalization in MySQL with foreign key relationships for fast search lookups."
      ],
      techStack: ["Python 3", "Django", "MySQL", "HTML5", "CSS3", "JavaScript", "FontAwesome"],
      repo: "https://github.com/rathod1310"
    }
  };

  // ==========================================================================
  // 2. AUDIO SYNTHESIZER (Web Audio API — No External Files Needed)
  // ==========================================================================
  function initAudioContext() {
    if (!state.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        state.audioCtx = new AudioContextClass();
      }
    }
    if (state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }
  }

  function playTone(freq, type, duration, gainVal) {
    if (!state.soundEnabled) return;
    try {
      initAudioContext();
      if (!state.audioCtx) return;

      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();

      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);

      gain.gain.setValueAtTime(gainVal || 0.05, state.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, state.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(state.audioCtx.destination);

      osc.start();
      osc.stop(state.audioCtx.currentTime + duration);
    } catch (e) {
      // Ignore audio policy restrictions
    }
  }

  const sfx = {
    hover: () => playTone(320, "sine", 0.05, 0.02),
    click: () => playTone(640, "triangle", 0.08, 0.04),
    termKey: () => playTone(500 + Math.random() * 200, "square", 0.03, 0.015),
    success: () => {
      playTone(520, "sine", 0.1, 0.04);
      setTimeout(() => playTone(780, "sine", 0.15, 0.04), 80);
    },
    toggle: () => playTone(440, "sine", 0.1, 0.03)
  };

  // ==========================================================================
  // 3. FLUID CUSTOM MAGNETIC CURSOR
  // ==========================================================================
  function initCustomCursor() {
    const cursorDot = document.getElementById("cursorDot");
    const cursorRing = document.getElementById("cursorRing");
    const cursorText = document.getElementById("cursorText");

    if (!cursorDot || !cursorRing) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
    }, { passive: true });

    function renderCursor() {
      // Smooth interpolation for the ring
      const ease = 0.16;
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;

      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;

      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    // Contextual Hover Interactions
    const interactiveElements = document.querySelectorAll(
      "a, button, input, textarea, [data-cursor], .tilt-card, .skill-card, .metric-card, .term-pill"
    );

    interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const text = el.getAttribute("data-cursor") || "";
        document.body.classList.add("cursor-active");
        if (cursorText) {
          cursorText.textContent = text;
        }
        sfx.hover();
      });

      el.addEventListener("mouseleave", () => {
        document.body.classList.remove("cursor-active");
        if (cursorText) {
          cursorText.textContent = "";
        }
      });

      el.addEventListener("mousedown", () => {
        cursorRing.style.transform = "translate(-50%, -50%) scale(0.85)";
        sfx.click();
      });

      el.addEventListener("mouseup", () => {
        cursorRing.style.transform = "translate(-50%, -50%) scale(1)";
      });
    });
  }

  // ==========================================================================
  // 4. MAGNETIC BUTTONS & UI ELEMENTS
  // ==========================================================================
  function initMagneticElements() {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const magnetics = document.querySelectorAll(".magnetic");

    magnetics.forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const distanceX = e.clientX - centerX;
        const distanceY = e.clientY - centerY;

        const pull = 0.28;
        el.style.transform = `translate(${distanceX * pull}px, ${distanceY * pull}px)`;
      });

      el.addEventListener("mouseleave", () => {
        el.style.transform = "translate(0px, 0px)";
        el.style.transition = "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)";
        setTimeout(() => {
          el.style.transition = "";
        }, 400);
      });
    });
  }

  // ==========================================================================
  // 5. 3D CARD TILT WITH DYNAMIC MOUSE SPOTLIGHT
  // ==========================================================================
  function init3DTiltCards() {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const tiltCards = document.querySelectorAll(".tilt-card");

    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Set CSS variables for radial spotlight gradient
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -7;
        const rotateY = ((x - centerX) / centerX) * 7;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
        card.style.transition = "transform 0.5s ease";
        setTimeout(() => {
          card.style.transition = "";
        }, 500);
      });
    });
  }

  // ==========================================================================
  // 6. AMBIENT CONSTELLATION CANVAS ANIMATION
  // ==========================================================================
  function initAmbientCanvas() {
    const canvas = document.getElementById("ambientCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, { passive: true });

    const particleCount = Math.min(Math.floor((width * height) / 22000), 55);
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    let mouseX = -1000;
    let mouseY = -1000;
    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

    function animate() {
      ctx.clearRect(0, 0, width, height);

      // Draw and connect particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(129, 140, 248, ${p.alpha})`;
        ctx.fill();

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${0.15 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }

        // Connect to mouse pointer
        const mdx = p.x - mouseX;
        const mdy = p.y - mouseY;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 160) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouseX, mouseY);
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 * (1 - mDist / 160)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  // ==========================================================================
  // 7. SCROLL DYNAMICS: NAVBAR, PROGRESS, REVEALS, ACTIVE PILL
  // ==========================================================================
  function initScrollDynamics() {
    const navbar = document.getElementById("navbar");
    const progressBar = document.getElementById("scrollProgressBar");
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    const navPill = document.getElementById("navPill");
    const navItems = document.querySelectorAll(".nav-menu .nav-item");
    const sections = document.querySelectorAll("main section[id]");

    function onScroll() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

      // Update progress bar
      if (progressBar) {
        progressBar.style.width = `${progress}%`;
      }

      // Navbar style change
      if (navbar) {
        navbar.classList.toggle("scrolled", scrollY > 40);
      }

      // Scroll to top button visibility
      if (scrollTopBtn) {
        scrollTopBtn.classList.toggle("visible", scrollY > 500);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        sfx.click();
      });
    }

    // Nav Active Pill Indicator Position Updater
    function updateNavPill(activeLink) {
      if (!navPill || !activeLink) return;
      const linkRect = activeLink.getBoundingClientRect();
      const navRect = activeLink.parentElement.getBoundingClientRect();

      const left = linkRect.left - navRect.left;
      const width = linkRect.width;

      navPill.style.left = `${left}px`;
      navPill.style.width = `${width}px`;
    }

    // Scroll Observer for Active Navigation
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navItems.forEach((link) => {
              const isMatch = link.getAttribute("data-nav") === id;
              link.classList.toggle("active", isMatch);
              if (isMatch) {
                updateNavPill(link);
              }
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));

    window.addEventListener("resize", () => {
      const activeLink = document.querySelector(".nav-menu .nav-item.active");
      if (activeLink) updateNavPill(activeLink);
    });

    // Scroll Reveal Staggered Observer
    const revealElements = document.querySelectorAll(".scroll-reveal");
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -60px 0px", threshold: 0.1 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // ==========================================================================
  // 8. METRICS NUMBER COUNTERS
  // ==========================================================================
  function initCounters() {
    const counterElements = document.querySelectorAll(".counter");

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.getAttribute("data-target"), 10) || 0;
            const duration = 1400;
            const startTime = performance.now();

            function updateCounter(currentTime) {
              const elapsed = currentTime - startTime;
              const progress = Math.min(elapsed / duration, 1);
              // Ease out quart
              const easeProgress = 1 - Math.pow(1 - progress, 4);
              const currentVal = Math.floor(easeProgress * target);

              el.textContent = currentVal;

              if (progress < 1) {
                requestAnimationFrame(updateCounter);
              } else {
                el.textContent = target;
              }
            }

            requestAnimationFrame(updateCounter);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    counterElements.forEach((el) => counterObserver.observe(el));
  }

  // ==========================================================================
  // 9. DYNAMIC HEADLINE ROTATOR
  // ==========================================================================
  function initHeadlineRotator() {
    const el = document.getElementById("typeRotator");
    if (!el) return;

    const phrases = [
      "Backend Systems",
      "Frappe ERP Solutions",
      "Scalable REST APIs",
      "Clean Architectures"
    ];

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;
    let speed = 100;

    function typeLoop() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        el.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        speed = 45;
      } else {
        el.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        speed = 85;
      }

      if (!isDeleting && charIndex === currentPhrase.length) {
        isDeleting = true;
        speed = 2200; // Pause at end of word
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        speed = 400; // Pause before typing next
      }

      setTimeout(typeLoop, speed);
    }

    setTimeout(typeLoop, 2000);
  }

  // ==========================================================================
  // 10. ABOUT SECTION TABS
  // ==========================================================================
  function initAboutTabs() {
    const tabBtns = document.querySelectorAll(".about-tab-btn");
    const tabPanels = document.querySelectorAll(".about-tab-panel");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetTab = btn.getAttribute("data-about-tab");

        tabBtns.forEach((b) => b.classList.remove("active"));
        tabPanels.forEach((p) => p.classList.remove("active"));

        btn.classList.add("active");
        const panel = document.getElementById(`tab-${targetTab}`);
        if (panel) {
          panel.classList.add("active");
        }
        sfx.click();
      });
    });
  }

  // ==========================================================================
  // 11. SKILLS FILTER MATRIX
  // ==========================================================================
  function initSkillsFilter() {
    const filterBtns = document.querySelectorAll(".skills-filter-nav .filter-btn");
    const skillCards = document.querySelectorAll(".skills-grid .skill-card");

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");

        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        skillCards.forEach((card) => {
          const categories = card.getAttribute("data-category") || "";
          if (filter === "all" || categories.includes(filter)) {
            card.classList.remove("hidden");
          } else {
            card.classList.add("hidden");
          }
        });
        sfx.click();
      });
    });
  }

  // ==========================================================================
  // 12. JOURNEY GIT BRANCH SWITCHER
  // ==========================================================================
  function initJourneyBranchSwitcher() {
    const branchBtns = document.querySelectorAll(".branch-pill-btn");
    const branchExperience = document.getElementById("branch-experience");
    const branchEducation = document.getElementById("branch-education");

    branchBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const branch = btn.getAttribute("data-branch");

        branchBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        if (branch === "experience") {
          branchExperience.hidden = false;
          branchEducation.hidden = true;
        } else {
          branchExperience.hidden = true;
          branchEducation.hidden = false;
        }
        sfx.click();
      });
    });
  }

  // ==========================================================================
  // 13. PROJECTS FILTER & QUICK VIEW MODAL
  // ==========================================================================
  function initProjects() {
    // Project Category Filter
    const pFilterBtns = document.querySelectorAll(".project-filter-nav .p-filter-btn");
    const pCards = document.querySelectorAll(".projects-grid .project-card");

    pFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-p-filter");

        pFilterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        pCards.forEach((card) => {
          const categories = card.getAttribute("data-p-cat") || "";
          if (filter === "all" || categories.includes(filter)) {
            card.classList.remove("hidden");
          } else {
            card.classList.add("hidden");
          }
        });
        sfx.click();
      });
    });

    // Quick View Modal
    const modal = document.getElementById("projectModal");
    const closeBtn = document.getElementById("modalCloseBtn");
    const modalCategory = document.getElementById("modalCategory");
    const modalTitle = document.getElementById("modalTitle");
    const modalImg = document.getElementById("modalImg");
    const modalOverview = document.getElementById("modalOverview");
    const modalFeatures = document.getElementById("modalFeatures");
    const modalTechStack = document.getElementById("modalTechStack");
    const modalRepoBtn = document.getElementById("modalRepoBtn");

    function openModal(projectId) {
      const data = projectDatabase[projectId];
      if (!data || !modal) return;

      modalCategory.textContent = data.category;
      modalTitle.textContent = data.title;
      modalImg.src = data.img;
      modalImg.alt = data.title;
      modalOverview.textContent = data.overview;

      modalFeatures.innerHTML = data.features
        .map((f) => `<li><i class="fas fa-check-circle"></i><span>${f}</span></li>`)
        .join("");

      modalTechStack.innerHTML = data.techStack
        .map((t) => `<span>${t}</span>`)
        .join("");

      modalRepoBtn.href = data.repo;

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      sfx.click();
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      sfx.click();
    }

    document.querySelectorAll(".quick-view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const projectId = btn.getAttribute("data-project");
        openModal(projectId);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("open")) {
        closeModal();
      }
    });
  }

  // ==========================================================================
  // 14. INTERACTIVE DEVELOPER TERMINAL CLI
  // ==========================================================================
  function initDeveloperTerminal() {
    const termBody = document.getElementById("terminalBody");
    const termInput = document.getElementById("terminalInput");
    const termSubmitBtn = document.getElementById("termSubmitBtn");
    const clearBtn = document.getElementById("clearTermBtn");
    const quickCmdPills = document.querySelectorAll(".terminal-quick-cmds .term-pill");

    if (!termBody || !termInput) return;

    function appendOutput(content, type = "") {
      const line = document.createElement("div");
      line.className = `terminal-line ${type}`;
      line.innerHTML = content;
      termBody.appendChild(line);
      termBody.scrollTop = termBody.scrollHeight;
    }

    function handleCommand(cmdRaw) {
      const cmd = cmdRaw.trim().toLowerCase();
      if (!cmd) return;

      // Add to history
      state.terminalHistory.push(cmdRaw);
      state.historyIndex = state.terminalHistory.length;

      // Print prompt line
      appendOutput(
        `<span class="user-green">om@developer</span>:<span class="path-blue">~</span>$ <span class="text-white">${escapeHtml(cmdRaw)}</span>`
      );

      sfx.termKey();

      // Command dispatch
      switch (cmd) {
        case "help":
          appendOutput(`
<span class="term-out-info">Available Commands:</span>
  <span class="term-hl">bio</span>         - Print summary developer profile
  <span class="term-hl">skills</span>      - List core languages, frameworks & databases
  <span class="term-hl">projects</span>    - List shipped backend & ERP systems
  <span class="term-hl">experience</span>  - View professional work history
  <span class="term-hl">education</span>   - View academic qualifications
  <span class="term-hl">contact</span>     - View direct email, phone and location
  <span class="term-hl">hire</span>        - Direct channels to hire Om Rathod
  <span class="term-hl">resume</span>      - Download PDF resume directly
  <span class="term-hl">matrix</span>      - Trigger digital Matrix rain stream
  <span class="term-hl">clear</span>       - Clear the terminal console
          `, "term-out-accent");
          break;

        case "bio":
        case "whoami":
          appendOutput(`
<span class="term-out-info">Developer Profile:</span>
  Name:        Om Rathod
  Role:        Python & Django Backend Developer | Frappe ERPNext Specialist
  Location:    Ahmedabad, Gujarat, India
  Education:   MCA (Master of Computer Applications) • BCA (Completed)
  Experience:  0.6+ Years (Pseudocode Infotech & Pseudocode Technolab)
  Focus:       Scalable REST APIs, Database Optimization, ERP Customizations, Data Sync Middleware
          `);
          break;

        case "skills":
        case "tech":
        case "stack":
          appendOutput(`
<span class="term-out-info">Technical Arsenal:</span>
  • Languages:      Python 3, JavaScript (Basics), SQL, HTML5, CSS3, Bash
  • Frameworks:     Django, Django REST Framework (DRF), Frappe Framework
  • ERP Platform:   ERPNext (Buying, Selling, Stock, Manufacturing, Custom DocTypes, Tally Sync)
  • Databases:      MySQL, MariaDB, SQLite3
  • Tools & OS:     Linux / Ubuntu, Git, GitHub, Postman, Jinja2, XML
          `);
          break;

        case "projects":
        case "work":
          appendOutput(`
<span class="term-out-info">Shipped & Active Projects:</span>
  1. <span class="term-hl">Tally to ERPNext Data Sync Engine</span> (Python, Django, ERPNext API, XML) <span class="text-amber">[Active Development]</span>
     - Automated financial ledger sync, voucher replication, live reconciliation.
  2. <span class="term-hl">Restaurant & Banquet Booking Portal</span> (Python, Django, SQLite, Bootstrap)
     - Dynamic menu management, table reservations, banquet inquiry pipeline.
  3. <span class="term-hl">Library Management System</span> (Frappe Framework, ERPNext, Python, MariaDB)
     - Book asset lifecycle, membership subscriptions, overdue fine computation.
  4. <span class="term-hl">Career & Job Recruitment Portal</span> (Django, Python, MySQL)
     - Dual-role jobseeker/employer auth, application pipeline, skill filtering.
          `);
          break;

        case "experience":
        case "jobs":
          appendOutput(`
<span class="term-out-info">Work Experience:</span>
  • <span class="term-hl">Pseudocode Infotech</span> (Apr 2023 – May 2024)
    Role: Python & ERPNext Developer
    - Custom DocTypes, server-side hooks, MariaDB queries, ERP workflow optimization.
  • <span class="term-hl">Pseudocode Technolab</span> (Oct 2023 – Apr 2024)
    Role: Python Developer Intern (6 Months)
    - Full-stack web modules, Django APIs, database normalization, auth systems.
          `);
          break;

        case "education":
        case "degree":
          appendOutput(`
<span class="term-out-info">Academic Qualifications:</span>
  • MCA - Master of Computer Applications (Completed, BAOU)
  • BCA - Bachelor of Computer Applications (Graduated, President Institute)
  • HSC - Higher Secondary Certificate (Completed, Mangaldeep Vidhyalay)
          `);
          break;

        case "contact":
          appendOutput(`
<span class="term-out-info">Contact Channels:</span>
  • Email:    <a href="mailto:rathodom1310@gmail.com" class="link-hover term-hl">rathodom1310@gmail.com</a>
  • Phone:    <a href="tel:+917600980312" class="link-hover term-hl">+91 76009 80312</a>
  • Location: Ahmedabad, Gujarat, India
  • LinkedIn: <a href="https://www.linkedin.com/in/rathod-om-230a28355/" target="_blank" class="link-hover">linkedin.com/in/rathod-om-230a28355/</a>
  • GitHub:   <a href="https://github.com/rathod1310" target="_blank" class="link-hover">github.com/rathod1310</a>
          `);
          break;

        case "hire":
          appendOutput(`
<span class="term-out-success">Ready for Hire!</span>
I am actively seeking Python Developer, Django Backend Engineer, and ERPNext Specialist roles.
Reach out at: <span class="term-hl">rathodom1310@gmail.com</span> or call <span class="term-hl">+91 76009 80312</span>
          `);
          sfx.success();
          break;

        case "resume":
        case "cv":
          appendOutput(`<span class="term-out-success">Initiating resume download...</span>`);
          const dlLink = document.createElement("a");
          dlLink.href = "Assets/Om_Rathod_Python_Developer.pdf";
          dlLink.download = "Om_Rathod_Python_Developer.pdf";
          dlLink.click();
          sfx.success();
          break;

        case "matrix":
          startMatrixRain();
          break;

        case "clear":
        case "cls":
          termBody.innerHTML = "";
          break;

        case "sudo":
        case "sudo su":
          appendOutput(`<span class="term-out-error">Access Denied: You are already in userland with full developer permissions.</span>`);
          break;

        case "date":
          appendOutput(new Date().toString(), "term-out-info");
          break;

        default:
          if (cmd.startsWith("cat ")) {
            const filename = cmd.replace("cat ", "").trim();
            if (filename === "bio.py" || filename === "om_developer.py") {
              appendOutput(`
<span class="text-white">class PythonDeveloper:
    def __init__(self):
        self.name = "Om Rathod"
        self.specialties = ["Django", "Frappe ERPNext", "MySQL"]
        self.status = "Open for opportunities"</span>
              `);
            } else if (filename === "requirements.txt") {
              appendOutput(`python>=3.10<br>django>=4.2<br>frappe>=14.0<br>mysqlclient>=2.1.0`);
            } else {
              appendOutput(`<span class="term-out-error">cat: ${escapeHtml(filename)}: No such file or directory</span>`);
            }
          } else if (cmd.startsWith("echo ")) {
            appendOutput(escapeHtml(cmdRaw.substring(5)));
          } else {
            appendOutput(
              `<span class="term-out-error">command not found: '${escapeHtml(cmd)}'. Type <span class="term-hl">help</span> for a list of valid commands.</span>`
            );
          }
          break;
      }
    }

    function startMatrixRain() {
      appendOutput(`<span class="term-out-success">&gt;&gt;&gt; INITIATING DIGITAL MATRIX STREAM...</span>`);
      let count = 0;
      const matrixInterval = setInterval(() => {
        let stream = "";
        const chars = "01010101010101OMRATHODPYTHONDJANGOERPNEXT010101";
        for (let i = 0; i < 40; i++) {
          stream += chars.charAt(Math.floor(Math.random() * chars.length)) + " ";
        }
        appendOutput(`<span style="color: #00ff66; opacity: ${0.5 + Math.random() * 0.5};">${stream}</span>`);
        count++;
        if (count > 10) {
          clearInterval(matrixInterval);
          appendOutput(`<span class="term-out-info">&gt;&gt;&gt; MATRIX STREAM COMPLETE.</span>`);
        }
      }, 100);
    }

    function escapeHtml(str) {
      const div = document.createElement("div");
      div.textContent = str;
      return div.innerHTML;
    }

    termInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = termInput.value;
        termInput.value = "";
        handleCommand(val);
      } else if (e.key === "ArrowUp") {
        if (state.historyIndex > 0) {
          state.historyIndex--;
          termInput.value = state.terminalHistory[state.historyIndex] || "";
        }
      } else if (e.key === "ArrowDown") {
        if (state.historyIndex < state.terminalHistory.length - 1) {
          state.historyIndex++;
          termInput.value = state.terminalHistory[state.historyIndex] || "";
        } else {
          state.historyIndex = state.terminalHistory.length;
          termInput.value = "";
        }
      }
    });

    if (termSubmitBtn) {
      termSubmitBtn.addEventListener("click", () => {
        const val = termInput.value;
        termInput.value = "";
        handleCommand(val);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        termBody.innerHTML = "";
        sfx.click();
      });
    }

    quickCmdPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const cmd = pill.getAttribute("data-run");
        if (cmd) {
          termInput.value = cmd;
          handleCommand(cmd);
          termInput.value = "";
        }
      });
    });
  }

  // ==========================================================================
  // 15. CONTACT FORM & ONE-CLICK CLIPBOARD COPY
  // ==========================================================================
  function initContactAndCopy() {
    const toastContainer = document.getElementById("toastContainer");

    function showToast(message, icon = "fa-check-circle") {
      if (!toastContainer) return;

      const toast = document.createElement("div");
      toast.className = "toast";
      toast.innerHTML = `<i class="fas ${icon} text-emerald"></i> <span>${message}</span>`;

      toastContainer.appendChild(toast);
      sfx.success();

      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 3000);
    }

    // Quick Copy Triggers
    document.querySelectorAll(".copy-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const textToCopy = btn.getAttribute("data-copy");
        if (!textToCopy) return;

        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`Copied "${textToCopy}" to clipboard!`, "fa-clipboard-check");
        }).catch(() => {
          showToast("Unable to copy to clipboard", "fa-triangle-exclamation");
        });
      });
    });

    // Contact Form Handling
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const subject = document.getElementById("contactSubject").value.trim() || "Project Inquiry for Om Rathod";
        const message = document.getElementById("contactMessage").value.trim();

        if (!name || !email || !message) {
          showToast("Please fill in all required fields.", "fa-circle-exclamation");
          return;
        }

        const mailtoUrl = `mailto:rathodom1310@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
        )}`;

        showToast("Opening email client...", "fa-paper-plane");
        window.location.href = mailtoUrl;
      });
    }
  }

  // ==========================================================================
  // 16. THEME SWITCHER & SOUND FX CONTROLLER
  // ==========================================================================
  function initControls() {
    // Theme Switcher
    const themeToggle = document.getElementById("themeToggle");
    const themeDropdown = document.getElementById("themeDropdown");
    const themeOpts = document.querySelectorAll(".theme-opt");

    function applyTheme(themeName) {
      document.body.setAttribute("data-theme", themeName);
      state.currentTheme = themeName;
      localStorage.setItem("om_portfolio_theme", themeName);
    }

    applyTheme(state.currentTheme);

    if (themeToggle && themeDropdown) {
      themeToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        themeDropdown.classList.toggle("open");
        sfx.click();
      });

      document.addEventListener("click", () => {
        themeDropdown.classList.remove("open");
      });
    }

    themeOpts.forEach((opt) => {
      opt.addEventListener("click", () => {
        const theme = opt.getAttribute("data-set-theme");
        if (theme) {
          applyTheme(theme);
          if (themeDropdown) themeDropdown.classList.remove("open");
          sfx.click();
        }
      });
    });

    // Sound FX Toggle
    const soundToggle = document.getElementById("soundToggle");
    const soundIcon = document.getElementById("soundIcon");

    if (soundToggle && soundIcon) {
      soundToggle.addEventListener("click", () => {
        state.soundEnabled = !state.soundEnabled;
        if (state.soundEnabled) {
          initAudioContext();
          soundIcon.className = "fas fa-volume-high text-emerald";
          soundToggle.setAttribute("title", "Sound FX Enabled");
          sfx.toggle();
        } else {
          soundIcon.className = "fas fa-volume-xmark";
          soundToggle.setAttribute("title", "Sound FX Muted");
        }
      });
    }

    // Mobile Hamburger & Drawer
    const hamburger = document.getElementById("navHamburger");
    const drawer = document.getElementById("mobileDrawer");
    const drawerLinks = document.querySelectorAll(".drawer-link");

    if (hamburger && drawer) {
      hamburger.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");
        hamburger.classList.toggle("open", isOpen);
        hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
        sfx.click();
      });

      drawerLinks.forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("open");
          hamburger.classList.remove("open");
          hamburger.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  // ==========================================================================
  // 17. GSAP CINEMATIC PAGE LOADER
  // ==========================================================================
  function initPageLoader() {
    const loader = document.getElementById('pageLoader');
    const loaderLogoText = document.getElementById('loaderLogoText');
    const loaderMorphText = document.getElementById('loaderMorphText');
    const loaderTagline = document.getElementById('loaderTagline');
    const loaderProgress = document.getElementById('loaderProgressBar');
    const loaderProgressWrap = loaderProgress ? loaderProgress.parentElement : null;
    const loaderPaneTop = document.getElementById('loaderPaneTop');
    const loaderPaneBottom = document.getElementById('loaderPaneBottom');

    if (!loader || typeof gsap === 'undefined') {
      // Fallback: no GSAP, just show content immediately
      document.body.classList.add('loaded');
      if (loader) loader.style.display = 'none';
      initAllFeatures();
      return;
    }

    // Morph sequences for text
    const morphSteps = ['Om', 'Om.', 'Om.R', 'Om.Ra', 'Om.Rat', 'Om.Rath', 'Om.Ratho', 'Om.Rathod'];
    let morphIndex = 0;

    // Animate logo text in
    const tl = gsap.timeline({
      onComplete: () => {
        // Start pane split reveal
        runPaneSplit();
      }
    });

    // Progress bar fills up
    tl.to(loaderProgress, {
      width: '100%',
      duration: 2.2,
      ease: 'power2.inOut'
    }, 0);

    // Show progress bar
    tl.to(loaderProgressWrap, {
      opacity: 1,
      duration: 0.4,
      ease: 'power2.out'
    }, 0);

    // Show logo text
    tl.to(loaderLogoText, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out'
    }, 0.1);

    // Show tagline
    tl.to(loaderTagline, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      ease: 'power2.out'
    }, 0.4);

    // Text morphing animation
    let morphTimer = null;
    function runMorph() {
      if (morphIndex < morphSteps.length) {
        if (loaderMorphText) {
          loaderMorphText.textContent = morphSteps[morphIndex];
        }
        morphIndex++;
        morphTimer = setTimeout(runMorph, 200);
      }
    }
    setTimeout(runMorph, 300);

    function runPaneSplit() {
      clearTimeout(morphTimer);

      gsap.timeline({
        onComplete: () => {
          // Hide loader completely
          gsap.set(loader, { display: 'none' });
          loader.classList.add('loader-done');
          document.body.classList.add('loaded');

          // Now init all other features & hero entry
          initAllFeatures();
          initHeroEntry();
          initGSAPScrollAnimations();
        }
      })
      // Fade out center content
      .to([loaderLogoText, loaderTagline, loaderProgressWrap], {
        opacity: 0,
        y: -20,
        duration: 0.4,
        stagger: 0.05,
        ease: 'power2.in'
      })
      // Split panes apart
      .to(loaderPaneTop, {
        y: '-101%',
        duration: 0.95,
        ease: 'power4.inOut'
      }, '-=0.1')
      .to(loaderPaneBottom, {
        y: '101%',
        duration: 0.95,
        ease: 'power4.inOut'
      }, '<');
    }
  }

  // ==========================================================================
  // 18. HERO ENTRY ANIMATION (after loader)
  // ==========================================================================
  function initHeroEntry() {
    if (typeof gsap === 'undefined') return;

    const heroContent = document.querySelector('.hero-content');
    const heroVisual = document.querySelector('.hero-visual-col');
    const socialSidebar = document.querySelector('.social-sidebar');
    const emailSidebar = document.querySelector('.email-sidebar');
    const scrollCue = document.querySelector('.scroll-cue');

    const tl = gsap.timeline();

    // Hero name big reveal
    const heroTitle = document.querySelector('.hero-name-reveal');
    if (heroTitle) {
      tl.fromTo(heroTitle,
        { opacity: 0, y: 60, clipPath: 'inset(100% 0% 0% 0%)' },
        { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.out' },
        0
      );
    }

    // Hero content children stagger
    if (heroContent) {
      const heroChildren = heroContent.querySelectorAll('.hero-intro, .hero-subtitle, .hero-description, .hero-actions, .hero-stack-bar');
      tl.fromTo(heroChildren,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' },
        0.3
      );
      gsap.set(heroContent, { opacity: 1 });
    }

    // Hero visual card
    if (heroVisual) {
      tl.fromTo(heroVisual,
        { opacity: 0, y: 50, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out' },
        0.5
      );
      gsap.set(heroVisual, { opacity: 1 });
    }

    // Sidebars
    if (socialSidebar) {
      tl.fromTo(socialSidebar,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' },
        0.8
      );
    }
    if (emailSidebar) {
      tl.fromTo(emailSidebar,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' },
        0.8
      );
    }
    if (scrollCue) {
      tl.fromTo(scrollCue,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
        1.0
      );
    }

    // Hero parallax on scroll
    initHeroParallax();
  }

  function initHeroParallax() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const heroContent = document.querySelector('.hero-content');
    const heroVisual = document.querySelector('.hero-visual-col');

    if (heroContent) {
      gsap.to(heroContent, {
        y: -60,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.2
        }
      });
    }

    if (heroVisual) {
      gsap.to(heroVisual, {
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5
        }
      });
    }
  }

  // ==========================================================================
  // 19. SPLIT TEXT ENGINE — Word-by-word reveal
  // ==========================================================================
  function splitTextIntoWords(el) {
    if (!el || el.dataset.splitDone) return;
    el.dataset.splitDone = '1';

    // We need to handle child elements (like gradient-text spans)
    // Strategy: split at the top level, preserving inline HTML
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      textNodes.push(node);
    }

    textNodes.forEach((textNode) => {
      const words = textNode.textContent.split(/(\s+)/);
      const fragment = document.createDocumentFragment();
      words.forEach((word) => {
        if (/^\s+$/.test(word)) {
          // space-only — just add a space
          fragment.appendChild(document.createTextNode('\u00A0'));
        } else if (word.length > 0) {
          const wrap = document.createElement('span');
          wrap.className = 'word-wrap';
          const inner = document.createElement('span');
          inner.className = 'word-inner';
          inner.textContent = word;
          wrap.appendChild(inner);
          fragment.appendChild(wrap);
        }
      });
      textNode.parentNode.replaceChild(fragment, textNode);
    });
  }

  // ==========================================================================
  // 20. GSAP SCROLL ANIMATIONS — Main engine
  // ==========================================================================
  function initGSAPScrollAnimations() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      // Fallback: just reveal everything
      document.querySelectorAll('.scroll-reveal, .gsap-fade-up, .timeline-node, .metric-card, .project-card, .about-visual-wrapper, .about-content, .contact-info-col, .contact-form-col, .skills-filter-nav, .project-filter-nav, .terminal-shell, .branch-switch-wrapper, .github-cta-banner, .infinite-skills-stream').forEach(el => {
        el.classList.add('revealed');
      });
      document.querySelectorAll('.meter-fill').forEach(el => el.classList.add('animate'));
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ease = 'power3.out';

    // ── Section Title Split-text Reveals ──────────────────────────────────
    document.querySelectorAll('[data-split-title]').forEach((title) => {
      splitTextIntoWords(title);
      const wordInners = title.querySelectorAll('.word-inner');
      if (wordInners.length === 0) return;

      gsap.fromTo(wordInners,
        { y: '110%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.85,
          stagger: 0.07,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: title,
            start: 'top 85%',
            once: true
          }
        }
      );
    });

    // ── Section Dividers — draw in from left ──────────────────────────────
    document.querySelectorAll('.section-divider-line').forEach((divider) => {
      const thickBar = divider.querySelector('.divider-thick-bar');

      // First animate the thin line across
      gsap.fromTo(divider, { '--w': '0%' }, {
        scrollTrigger: {
          trigger: divider,
          start: 'top 90%',
          once: true
        },
        duration: 0,
        onStart() {
          gsap.to(divider, {
            '--divider-w': '100%', duration: 0.8, ease: 'power3.inOut',
            onStart() {
              // Draw thin bg line via pseudo element via a custom approach
              gsap.fromTo(divider, {}, {
                duration: 0 // pseudo-element can't be directly animated
              });
            }
          });
        }
      });

      if (thickBar) {
        gsap.fromTo(thickBar,
          { width: 0 },
          {
            width: '80px',
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: divider,
              start: 'top 90%',
              once: true
            }
          }
        );
      }
    });

    // ── Section Kickers & Subtitles ───────────────────────────────────────
    document.querySelectorAll('.section-header').forEach((header) => {
      const kicker = header.querySelector('.section-kicker');
      const subtitle = header.querySelector('.section-subtitle');

      if (kicker) {
        gsap.fromTo(kicker,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: ease,
            scrollTrigger: {
              trigger: kicker,
              start: 'top 90%',
              once: true
            }
          }
        );
      }

      if (subtitle) {
        gsap.fromTo(subtitle,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            delay: 0.2,
            ease: ease,
            scrollTrigger: {
              trigger: subtitle,
              start: 'top 90%',
              once: true
            }
          }
        );
      }
    });

    // ── Generic Scroll Reveal (cards, etc.) ───────────────────────────────
    document.querySelectorAll('.scroll-reveal').forEach((el) => {
      const delay = parseFloat(getComputedStyle(el).getPropertyValue('--delay')) || 0;
      gsap.fromTo(el,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          delay,
          ease: ease,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    // ── Metric Cards ─────────────────────────────────────────────────────
    const metricCards = document.querySelectorAll('.metric-card');
    if (metricCards.length) {
      gsap.fromTo(metricCards,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: ease,
          scrollTrigger: {
            trigger: metricCards[0].closest('section') || metricCards[0],
            start: 'top 85%',
            once: true
          }
        }
      );
    }

    // ── About Section ─────────────────────────────────────────────────────
    const aboutVisual = document.querySelector('.about-visual-wrapper');
    const aboutContent = document.querySelector('.about-content');
    if (aboutVisual) {
      gsap.fromTo(aboutVisual,
        { x: -50, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 0.9, ease: ease,
          scrollTrigger: { trigger: aboutVisual, start: 'top 85%', once: true }
        }
      );
    }
    if (aboutContent) {
      gsap.fromTo(aboutContent,
        { x: 50, opacity: 0 },
        {
          x: 0, opacity: 1, duration: 0.9, delay: 0.15, ease: ease,
          scrollTrigger: { trigger: aboutContent, start: 'top 85%', once: true }
        }
      );
    }

    // ── Skills Filter Nav ────────────────────────────────────────────────
    const skillsFilterNav = document.querySelector('.skills-filter-nav');
    if (skillsFilterNav) {
      gsap.fromTo(skillsFilterNav,
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.6, ease: ease,
          scrollTrigger: { trigger: skillsFilterNav, start: 'top 88%', once: true }
        }
      );
    }

    // ── Skill Cards with stagger ─────────────────────────────────────────
    const skillCards = document.querySelectorAll('.skill-card');
    if (skillCards.length) {
      gsap.fromTo(skillCards,
        { y: 50, opacity: 0, scale: 0.95 },
        {
          y: 0, opacity: 1, scale: 1,
          duration: 0.7,
          stagger: 0.07,
          ease: ease,
          scrollTrigger: {
            trigger: '#skillsGrid',
            start: 'top 85%',
            once: true
          }
        }
      );
    }

    // ── Skill Meters animate on scroll ───────────────────────────────────
    document.querySelectorAll('.meter-fill').forEach((meter) => {
      const percent = meter.style.getPropertyValue('--percent') || '0%';
      gsap.fromTo(meter,
        { width: '0%' },
        {
          width: percent,
          duration: 1.3,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: meter,
            start: 'top 90%',
            once: true
          }
        }
      );
    });

    // ── Timeline Nodes ────────────────────────────────────────────────────
    document.querySelectorAll('.timeline-node').forEach((node, i) => {
      gsap.fromTo(node,
        { x: -40, opacity: 0 },
        {
          x: 0, opacity: 1,
          duration: 0.75,
          delay: i * 0.1,
          ease: ease,
          scrollTrigger: {
            trigger: node,
            start: 'top 87%',
            once: true
          }
        }
      );
    });

    // ── Branch Switcher ───────────────────────────────────────────────────
    const branchSwitch = document.querySelector('.branch-switch-wrapper');
    if (branchSwitch) {
      gsap.fromTo(branchSwitch,
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.6, ease: ease,
          scrollTrigger: { trigger: branchSwitch, start: 'top 88%', once: true }
        }
      );
    }

    // ── Terminal Shell ────────────────────────────────────────────────────
    const termShell = document.querySelector('.terminal-shell');
    if (termShell) {
      gsap.fromTo(termShell,
        { y: 50, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.85, ease: ease,
          scrollTrigger: { trigger: termShell, start: 'top 85%', once: true }
        }
      );
    }

    // ── Project Filter Nav ────────────────────────────────────────────────
    const projectFilterNav = document.querySelector('.project-filter-nav');
    if (projectFilterNav) {
      gsap.fromTo(projectFilterNav,
        { y: 20, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.6, ease: ease,
          scrollTrigger: { trigger: projectFilterNav, start: 'top 88%', once: true }
        }
      );
    }

    // ── Project Cards with stagger ───────────────────────────────────────
    const projectCards = document.querySelectorAll('.project-card');
    if (projectCards.length) {
      gsap.fromTo(projectCards,
        { y: 50, opacity: 0, scale: 0.96 },
        {
          y: 0, opacity: 1, scale: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: ease,
          scrollTrigger: {
            trigger: '#projectsGrid',
            start: 'top 85%',
            once: true
          }
        }
      );
    }

    // ── GitHub CTA Banner ─────────────────────────────────────────────────
    const ghBanner = document.querySelector('.github-cta-banner');
    if (ghBanner) {
      gsap.fromTo(ghBanner,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.7, ease: ease,
          scrollTrigger: { trigger: ghBanner, start: 'top 87%', once: true }
        }
      );
    }

    // ── Contact Columns ───────────────────────────────────────────────────
    const contactInfoCol = document.querySelector('.contact-info-col');
    const contactFormCol = document.querySelector('.contact-form-col');
    if (contactInfoCol) {
      gsap.fromTo(contactInfoCol,
        { y: 40, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.75, ease: ease,
          scrollTrigger: { trigger: contactInfoCol, start: 'top 85%', once: true }
        }
      );
    }
    if (contactFormCol) {
      gsap.fromTo(contactFormCol,
        { y: 40, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.75, delay: 0.15, ease: ease,
          scrollTrigger: { trigger: contactFormCol, start: 'top 85%', once: true }
        }
      );
    }

    // ── Infinite Skills Stream ────────────────────────────────────────────
    const skillsStream = document.querySelector('.infinite-skills-stream');
    if (skillsStream) {
      gsap.fromTo(skillsStream,
        { opacity: 0 },
        {
          opacity: 1, duration: 0.8, ease: ease,
          scrollTrigger: { trigger: skillsStream, start: 'top 90%', once: true }
        }
      );
    }

    // ── Section horizontal line dividers ─────────────────────────────────
    document.querySelectorAll('.section-divider-line').forEach((divLine) => {
      gsap.fromTo(divLine,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: divLine,
            start: 'top 90%',
            once: true
          }
        }
      );
    });
  }

  // ==========================================================================
  // CORE: Init all portfolio features
  // ==========================================================================
  function initAllFeatures() {
    initCustomCursor();
    initMagneticElements();
    init3DTiltCards();
    initAmbientCanvas();
    initScrollDynamics();
    initCounters();
    initHeadlineRotator();
    initAboutTabs();
    initSkillsFilter();
    initJourneyBranchSwitcher();
    initProjects();
    initDeveloperTerminal();
    initContactAndCopy();
    initControls();
  }

  // ==========================================================================
  // 17. INITIALIZATION ON DOM READY
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP ScrollTrigger if available
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Start with the loader animation — it calls initAllFeatures when done
    initPageLoader();
  });
})();

