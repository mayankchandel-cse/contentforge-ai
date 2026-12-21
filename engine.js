/* ============================================================
   ContentForge AI — client-side composition engine
   ------------------------------------------------------------
   No network calls, no API key. Copy is composed in the browser
   from structured briefs: each generator has its own document
   blueprint (sections, hooks, CTAs), each tone has its own voice
   bank (openers, adjectives, closers, punctuation habits), and
   sentences are drawn without repetition from large template
   pools with topic / audience / keyword slots filled in.
   Regenerating re-rolls the composition, so drafts differ in
   structure and wording — not just in the topic noun.
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- small utilities ---------------- */
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  const chance = (p) => Math.random() < p;
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const lowerFirst = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const clean = (s) => String(s || "").replace(/\s+/g, " ").trim().replace(/[.?!]+$/, "");
  const titleCase = (s) =>
    clean(s).replace(/\w\S*/g, (w) => {
      const small = ["a", "an", "the", "and", "or", "for", "of", "to", "in", "on", "with", "your"];
      if (/[A-Z]/.test(w.slice(1))) return w; /* preserve brand casing, e.g. AeroBrew */
      const lw = w.toLowerCase();
      return small.includes(lw) ? lw : cap(lw);
    }).replace(/^./, (c) => c.toUpperCase());

  /* A deck draws templates without repetition until exhausted. */
  function deck(items) {
    let pool = shuffle(items);
    return function draw() {
      if (!pool.length) pool = shuffle(items);
      return pool.pop();
    };
  }

  const STOP = new Set("the a an and or for of to in on with your you how why what is are be this that from at by it its as into about over after before more most best top guide tips ways".split(" "));
  function keywords(topic) {
    return clean(topic).toLowerCase().replace(/[^a-z0-9\s-]/g, "").split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w));
  }
  function hashtag(word) {
    return "#" + word.replace(/[^a-z0-9]/gi, "");
  }

  /* ---------------- tone voice banks ---------------- */
  const TONES = {
    professional: {
      label: "Professional",
      adjectives: ["proven", "reliable", "measurable", "structured", "effective", "practical", "sustainable", "evidence-based"],
      openers: ["In practice,", "The data is clear:", "A structured approach matters here.", "Consider the fundamentals first.", "Done well,", "At its core,"],
      connectors: ["Furthermore,", "As a result,", "In addition,", "Consequently,", "That said,", "In other words,"],
      closers: ["The outcome is consistent, measurable progress.", "That is what separates a plan from a wish.", "Executed consistently, the results compound.", "It is a disciplined approach, and it works."],
      exclaim: 0,
      ctaVerbs: ["Get started", "Learn more", "See how it works", "Book a consultation"],
    },
    friendly: {
      label: "Friendly",
      adjectives: ["simple", "doable", "feel-good", "stress-free", "fun", "easy", "cozy", "refreshing"],
      openers: ["Here's the good news:", "Let's be honest —", "The best part?", "Good news first:", "Picture this:", "Here's the thing:"],
      connectors: ["Plus,", "And honestly,", "Even better,", "On top of that,", "The nice thing is,", "Oh, and"],
      closers: ["You've totally got this.", "Small steps, big difference — promise.", "Future you says thanks.", "That's it. That's the whole secret."],
      exclaim: 0.35,
      ctaVerbs: ["Let's do this", "Try it today", "Join us", "Start here"],
    },
    witty: {
      label: "Witty",
      adjectives: ["sneakily effective", "borderline genius", "ridiculously simple", "actually enjoyable", "low-effort, high-reward", "quietly brilliant"],
      openers: ["Plot twist:", "Nobody talks about this, but", "Hot take:", "Confession time:", "Unpopular opinion:", "Brace yourself —"],
      connectors: ["Meanwhile,", "Translation:", "Spoiler alert:", "In human terms,", "And yes,", "Plot twist number two:"],
      closers: ["Your move.", "Mic drop. Almost.", "Told you it wasn't rocket science.", "Go on, impress yourself."],
      exclaim: 0.3,
      ctaVerbs: ["Make it happen", "Steal this idea", "Try it, thank us later", "Jump in"],
    },
    bold: {
      label: "Bold",
      adjectives: ["relentless", "game-changing", "unstoppable", "next-level", "fearless", "dominant"],
      openers: ["Stop guessing.", "Winners move first.", "No more excuses.", "Here's the truth:", "Average is a choice.", "Listen up:"],
      connectors: ["And here's why it matters:", "That's the difference.", "No fluff.", "Period.", "That's leverage."],
      closers: ["Now go execute.", "Decide. Act. Win.", "The clock is ticking.", "Make it undeniable."],
      exclaim: 0.45,
      ctaVerbs: ["Claim yours now", "Start winning", "Take action", "Get access"],
    },
    empathetic: {
      label: "Empathetic",
      adjectives: ["gentle", "supportive", "reassuring", "calm", "nurturing", "understanding"],
      openers: ["If this feels overwhelming, you're not alone.", "Take a breath —", "We've all been there.", "It's okay to start small.", "Wherever you are in the journey,"],
      connectors: ["And remember,", "Most importantly,", "At your own pace,", "With a little patience,", "Step by step,"],
      closers: ["You're doing better than you think.", "Progress, not perfection.", "Be kind to yourself along the way.", "One small step today is enough."],
      exclaim: 0.12,
      ctaVerbs: ["Start gently", "We're here to help", "Take the first step", "Join when you're ready"],
    },
  };

  function ctx(inputs) {
    const tone = TONES[inputs.tone] || TONES.friendly;
    const topic = clean(inputs.topic || inputs.product || inputs.offer || "your next big idea");
    return {
      tone,
      toneKey: inputs.tone || "friendly",
      topic,
      topicLower: topic,
      Topic: cap(topic),
      topicTitle: titleCase(topic),
      topicShort: titleCase(keywords(topic).slice(0, 3).join(' ') || topic),
      audience: clean(inputs.audience || "busy professionals"),
      keyword: clean(inputs.keyword || ""),
      length: inputs.length || "medium",
      inputs,
      adj: () => pick(tone.adjectives),
      opener: deck(tone.openers),
      connector: deck(tone.connectors),
      closer: deck(tone.closers),
      used: new Set(),
    };
  }
  const fill = (tpl, c) =>
    tpl.replace(/\{topic\}/g, c.topicLower)
       .replace(/\{Topic\}/g, c.Topic)
       .replace(/\{topicTitle\}/g, c.topicTitle)
       .replace(/\{TopicShort\}/g, c.topicShort)
       .replace(/\{audience\}/g, c.audience)
       .replace(/\{adj\}/g, c.adj())
       .replace(/\{keyword\}/g, c.keyword || c.topicLower)
       .replace(/\b([Aa]) ([aeiouAEIOU])/g, "$1n $2");

  /* Generic topic sentences, shared across generators. */
  const GENERIC = [
    "When it comes to {topic}, small consistent actions beat occasional bursts of motivation every single time",
    "Most {audience} don't struggle with {topic} because of a lack of effort — they struggle because nobody showed them a clear system",
    "The real advantage with {topic} comes from understanding what actually moves the needle, then doing more of that",
    "Think of {topic} as a skill you build in layers, not a switch you flip overnight",
    "A {adj} approach to {topic} saves time, removes guesswork, and makes progress visible week after week",
    "What separates people who succeed with {topic} from everyone else is rarely talent — it's clarity about the next step",
    "If {topic} has felt confusing until now, that's a sign the explanation was missing, not that you were",
    "The smartest way to approach {topic} is to start where the payoff is biggest and the friction is lowest",
    "Done right, {topic} stops feeling like another chore and starts feeling like momentum",
    "Every expert you admire once stood exactly where you are now with {topic}: curious, a little unsure, and ready to begin",
    "There's a version of {topic} that fits real life — busy schedules, tight budgets, and all",
    "The goal isn't to do everything at once; it's to make {topic} simple enough that you actually stick with it",
    "Results with {topic} compound quietly at first, then all at once — which is why consistency matters more than intensity",
    "For {audience}, the winning formula is boring in the best way: clear steps, honest feedback, steady repetition",
    "You don't need more information about {topic}; you need the right information in the right order",
    "A few well-chosen habits around {topic} will outperform a complicated plan you abandon by Friday",
    "The people who make {topic} look easy simply removed the friction everyone else tolerates",
    "Give {topic} a fair trial — thirty honest days will teach you more than thirty saved articles",
    "Clarity beats intensity: one clear priority for {topic} outperforms five competing ones",
    "Your environment will either pull you toward {topic} or away from it, so design it deliberately",
    "Feedback loops are the engine of {topic}; shorten the loop and progress speeds up",
    "It is far better to be roughly right about {topic} and moving than perfectly informed and stationary",
  ];

  function sentences(c, bank, count, extraBanks) {
    const pools = [bank].concat(extraBanks || []);
    const drawers = pools.map((b) => deck(b));
    const out = [];
    let i = 0;
    while (out.length < count) {
      const d = drawers[i % drawers.length];
      const tpl = d();
      const s = fill(tpl, c);
      if (!out.includes(s) && !c.used.has(tpl)) { out.push(s); c.used.add(tpl); }
      i++;
      if (i > count * 10) break;
    }
    return out.map((s) => cap(s.replace(/[.?!]*$/, "")) + (chance(c.tone.exclaim * 0.4) ? "!" : "."));
  }
  const STARTERS = new Set(["The","You","We","It","Every","Most","When","Think","Done","A","An","If","There","Results","For","What","Ask","Start","Before","Set","Write","Batch","Review","Borrow","Protect","Track","Surround","Chasing","Skipping","Measuring","Comparing","Progress","Keep","Celebrate","Once","Teaching","Stay","Early","Inside","No","Quality","Setup","Whether","Gift","Small","Made","Behind","This","Join","Try","Stock"]);
  function decap(text) {
    const first = text.split(" ")[0].replace(/[^A-Za-z]/g, "");
    return STARTERS.has(first) ? lowerFirst(text) : text;
  }
  function paragraph(c, bank, count, extra) {
    return sentences(c, bank, count, extra).join(" ");
  }

  /* ============================================================
     1) BLOG POST
     ============================================================ */
  const BLOG = {
    titles: {
      "how-to": [
        "How to Master {topicTitle}: A Step-by-Step Guide for {audience}",
        "How to Get Started With {topicTitle} (Without the Overwhelm)",
        "{topicTitle}, Explained: The Practical How-To Guide",
        "How {audience} Can Win at {topicTitle} in 30 Days",
      ],
      listicle: [
        "9 {adj} Ways to Improve Your {topicTitle} Starting Today",
        "7 Mistakes Everyone Makes With {topicTitle} — and How to Fix Them",
        "11 Lessons About {topicTitle} I Wish I'd Known Sooner",
        "8 Simple Habits That Make {topicTitle} Feel Effortless",
      ],
      beginner: [
        "{topicTitle} for Beginners: Everything You Need to Know",
        "New to {topicTitle}? Start Here",
        "The Beginner's Roadmap to {topicTitle}",
        "{topicTitle} 101: A Friendly First Guide for {audience}",
      ],
      trends: [
        "The Future of {topicTitle}: Trends Shaping 2026 and Beyond",
        "Why {topicTitle} Is Changing Faster Than You Think",
        "{topicTitle} in 2026: What's Working, What's Dead, What's Next",
        "5 {topicTitle} Trends {audience} Can't Afford to Ignore",
      ],
    },
    intros: [
      "If you've ever searched for answers about {topic} and closed the tab more confused than when you opened it, this guide is for you",
      "There's no shortage of advice about {topic} — the problem is that most of it is either too vague to use or too complicated to follow",
      "Let's cut through the noise: {topic} doesn't have to be complicated, expensive, or time-consuming",
      "Whether you're brand new to {topic} or you've tried before and stalled, the next few minutes will give you a clear, workable plan",
      "Ask ten people about {topic} and you'll get ten different answers; this guide sticks to what actually works for {audience}",
    ],
    sections: [
      {
        key: "why",
        headings: ["Why {topicTitle} Matters More Than Ever", "The Real Reason {topicTitle} Is Worth Your Time", "Why {audience} Are Paying Attention to {topicTitle}"],
        bank: [
          "The landscape around {topic} has shifted, and the people who adapt early are the ones who benefit most",
          "Investing effort in {topic} pays off in ways that show up everywhere else — confidence, results, and options",
          "Ignoring {topic} rarely stays neutral; small gaps have a habit of becoming expensive problems later",
          "For {audience}, getting {topic} right is often the difference between staying stuck and building real momentum",
          "The encouraging part is that the fundamentals of {topic} are learnable, repeatable, and forgiving of beginners",
        ],
      },
      {
        key: "start",
        headings: ["Getting Started: Your First Steps", "Where to Begin With {topicTitle}", "The Simple Starting Point Most People Skip"],
        bank: [
          "Start by defining what success with {topic} actually looks like for you — vague goals produce vague effort",
          "Your first step should be small enough to finish today, because early wins build the confidence to continue",
          "Before adding anything new, audit what you're already doing with {topic} and keep only what's working",
          "Set a realistic weekly rhythm for {topic} instead of relying on motivation, which is famously unreliable",
          "Write your plan down; a visible checklist turns {topic} from an intention into a routine",
        ],
      },
      {
        key: "practices",
        headings: ["Best Practices That Actually Work", "The Habits Behind Consistent Results", "What the Best Do Differently"],
        bank: [
          "Batch similar tasks together so {topic} gets focused attention instead of scattered minutes",
          "Review your progress weekly and adjust one variable at a time — that's how you learn what truly works",
          "Borrow proven frameworks for {topic} before inventing your own; originality is overrated at the start",
          "Protect your best hours for {topic}, and let low-value busywork fill the gaps instead of the other way around",
          "Track a single simple metric for {topic} so progress is something you can see, not just hope for",
          "Surround yourself with people who take {topic} seriously; environment quietly shapes behaviour",
        ],
      },
      {
        key: "mistakes",
        headings: ["Common Mistakes to Avoid", "Pitfalls That Slow Everyone Down", "What Not to Do (Learn From Others)"],
        bank: [
          "The most common mistake with {topic} is copying someone else's advanced routine before mastering the basics",
          "Chasing every new trend in {topic} feels productive, but it usually just resets your progress to zero",
          "Skipping the boring fundamentals is tempting — and it's exactly where most {topic} efforts quietly fail",
          "Measuring everything and improving nothing is another trap; pick the numbers that matter and act on them",
          "Comparing your chapter one of {topic} to someone else's chapter twenty is a fast route to quitting",
        ],
      },
      {
        key: "measure",
        headings: ["Measuring Progress and Staying on Track", "How to Know It's Working", "Turning Effort Into Evidence"],
        bank: [
          "Progress with {topic} rarely moves in a straight line, so judge trends over weeks, not single days",
          "Keep a short log of what you tried with {topic} and what happened; patterns emerge faster than you'd expect",
          "When results stall, change the input before questioning the goal — small tweaks often unlock the next level",
          "Celebrate milestones in {topic} deliberately; recognition is fuel, not vanity",
        ],
      },
      {
        key: "future",
        headings: ["Where {topicTitle} Goes From Here", "Levelling Up: Your Next Chapter", "Building on the Foundation"],
        bank: [
          "Once the basics of {topic} feel automatic, the opportunity shifts from doing more to doing it better",
          "The next level of {topic} is usually about refinement: fewer, sharper actions with clearer intent",
          "Teaching what you've learned about {topic} is the fastest way to deepen your own understanding",
          "Stay curious — the field of {topic} keeps evolving, and early adopters keep winning",
        ],
      },
    ],
    checklist: [
      "Define one clear goal for {topic} this month",
      "Schedule three focused sessions a week — protect them like meetings",
      "Track one simple metric and review it every Sunday",
      "Remove one thing that's making {topic} harder than it needs to be",
      "Share your progress with someone who'll keep you honest",
      "Revisit this guide in 30 days and note what changed",
    ],
    conclusions: [
      "You now have everything you need to make real progress with {topic} — the only missing ingredient is a start date, and today works beautifully",
      "Mastery of {topic} isn't reserved for the talented or the lucky; it belongs to the consistent",
      "Start small, stay steady, and let {topic} compound in your favour",
    ],
    faqs: [
      ["How long does it take to see results with {topic}?",
       "Most {audience} notice early wins within two to four weeks of consistent effort. Bigger, compounding results typically show up around the 60–90 day mark, which is why the weekly rhythm matters more than any single session."],
      ["Do I need expensive tools to get started with {topic}?",
       "No. The fundamentals of {topic} can be practised with free or low-cost tools. Invest in premium options only after the habit is established and you know exactly which bottleneck you're paying to remove."],
      ["What's the biggest mistake beginners make with {topic}?",
       "Trying to do everything at once. Pick one goal, one routine, and one metric for {topic}, run it for a month, and only then expand. Focus is the beginner's unfair advantage."],
      ["How much time should I spend on {topic} each week?",
       "Three focused sessions of 30–45 minutes beat one exhausted marathon. Consistency with {topic} matters far more than volume, especially in the first few months."],
    ],
  };

  function generateBlog(c) {
    const angle = c.inputs.angle || "how-to";
    const title = fill(pick(BLOG.titles[angle] || BLOG.titles["how-to"])
      .replace("{adj}", cap(c.adj())).replace(/\{audience\}/g, titleCase(c.audience)), c);
    const cfg = {
      short:  { sections: 3, paras: 1, sents: 2, introParas: 1, list: 4 },
      medium: { sections: 4, paras: 2, sents: 2, introParas: 2, list: 5 },
      long:   { sections: 6, paras: 2, sents: 3, introParas: 2, list: 6 },
    }[c.length] || { sections: 4, paras: 2, sents: 2, introParas: 2, list: 5 };

    const parts = [];
    parts.push("# " + title);
    const metaTopic = c.keyword ? `${c.topicLower} and ${c.keyword}` : c.topicLower;
    parts.push(`*Meta description: A ${c.adj()} guide to ${metaTopic} for ${c.audience} — clear steps, common mistakes to avoid, and a simple plan you can start today.*`);
    parts.push("");

    const introDraw = deck(BLOG.intros);
    for (let i = 0; i < cfg.introParas; i++) {
      const lead = i === 0 ? cap(fill(introDraw(), c)) + ". " : c.opener() + " ";
      const introPara = paragraph(c, GENERIC, 2);
      parts.push(lead + (lead ? decap(introPara) : introPara));
      parts.push("");
    }

    const chosen = BLOG.sections.slice(0, cfg.sections);
    chosen.forEach((sec, idx) => {
      parts.push("## " + fill(pick(sec.headings), c));
      parts.push("");
      for (let p = 0; p < cfg.paras; p++) {
        const lead = p === 1 ? c.connector() + " " : "";
        const secPara = paragraph(c, sec.bank, cfg.sents, [GENERIC]);
        parts.push(lead + (lead ? decap(secPara) : secPara));
        parts.push("");
      }
      if (idx === 1) {
        parts.push("### Your quick-start checklist");
        parts.push("");
        shuffle(BLOG.checklist).slice(0, cfg.list).forEach((item) => {
          parts.push("- " + cap(fill(item, c)) + ".");
        });
        parts.push("");
      }
    });

    parts.push("## Final Thoughts");
    parts.push("");
    parts.push(cap(fill(pick(BLOG.conclusions), c)) + ". " + paragraph(c, GENERIC, 1) + " " + c.closer());
    parts.push("");
    parts.push(`**Ready to put this into practice?** Pick one idea from this guide to ${c.topicLower}, block 30 minutes this week, and start. Then share your progress — ${c.audience} everywhere are figuring this out together.`);

    if (c.inputs.includeFaq && c.length !== "short") {
      parts.push("");
      parts.push("## Frequently Asked Questions");
      shuffle(BLOG.faqs).slice(0, 3).forEach(([q, a]) => {
        parts.push("");
        parts.push("**" + cap(fill(q, c)) + "**");
        parts.push(fill(a, c));
      });
    }
    return { title, text: parts.join("\n") };
  }

  /* ============================================================
     2) INSTAGRAM CAPTION
     ============================================================ */
  const INSTA = {
    hooks: {
      engagement: [
        "POV: you finally figured out {topic} 😭✨",
        "Nobody is talking about {topic} like this…",
        "Stop scrolling. This {topic} tip changes everything 👀",
        "I wish someone told me this about {topic} sooner",
        "Day 1 of taking {topic} seriously 💪",
        "The {topic} glow-up is REAL and here's proof",
      ],
      sales: [
        "Your sign to finally try {topic} ✨",
        "Restocked, refreshed, ready — {topic} is back",
        "This is your {topic} era. Own it.",
        "Small price. Big {topic} energy.",
        "The {topic} upgrade your feed (and your life) deserves",
      ],
      announcement: [
        "Big news 👀 {Topic} is officially here",
        "We've been keeping a secret… {topic} launches today 🎉",
        "It's happening. {Topic}. Finally.",
        "Mark your calendars — {topic} just dropped",
      ],
      education: [
        "3 things about {topic} you probably didn't know 🧠",
        "Save this {topic} cheat sheet for later 📌",
        "{Topic} 101 — the post I wish existed when I started",
        "Let's talk {topic} (the honest version)",
      ],
    },
    body: [
      "Here's what nobody tells {audience}: {topic} gets easier the moment you stop overcomplicating it",
      "We tested, tweaked, and tested again — and this {adj} approach to {topic} won every time",
      "Real talk: progress with {topic} looks boring up close and impressive from a distance",
      "For every {audience} who thought {topic} wasn't for them — this one's yours",
      "The secret ingredient? Consistency with {topic}, even on the days motivation ghosted you",
      "Swipe for the breakdown, save it for the weekend, thank yourself later",
      "This is what happens when {topic} meets a little patience and a lot of heart",
      "Not perfect. Not overnight. Just {topic} done right, one day at a time",
    ],
    ctas: {
      engagement: ["Tell me in the comments — what's your biggest {topic} struggle? 👇", "Tag someone who needs to see this today 💬", "Agree or disagree? Fight me in the comments 😄"],
      sales: ["Link in bio to grab yours before it's gone 🔗", "Tap the link in bio — your future self is already smiling", "DM us \"READY\" and we'll send the details 📩"],
      announcement: ["Set your reminders and tell your people 🔔", "Drop a 🎉 if you're as excited as we are", "Share this to your story so nobody misses it"],
      education: ["Save this for later and share it with a friend who needs it 📌", "Which tip surprised you most? Comment below 👇", "Follow for part 2 — it gets even better"],
    },
    light: [
      "Small moments, big feelings — that's the {topic} effect",
      "Made with love, finished with care, ready for your feed and your life",
      "For {audience} who appreciate the details everyone else misses",
      "This is your reminder that {topic} can be simple and still feel special",
      "Behind every post is a story, and this chapter of {topic} is our favourite yet",
      "Quality you can see, warmth you can feel — that's the promise",
    ],
    tagBanks: {
      generic: ["#contentcreator", "#smallbusiness", "#creatorcommunity", "#dailymotivation", "#growthmindset", "#instagood", "#explorepage", "#viralreels", "#communityovercompetition", "#supportsmallbusiness"],
      lifestyle: ["#lifestyle", "#wellnessjourney", "#mindfulliving", "#selfgrowth", "#habits", "#morningroutine"],
      business: ["#entrepreneur", "#marketingtips", "#businesstips", "#startupindia", "#digitalmarketing", "#brandbuilding"],
      food: ["#foodie", "#instafood", "#homecooking", "#foodlover", "#tasty"],
      fitness: ["#fitnessjourney", "#gymlife", "#healthyliving", "#workoutmotivation", "#fitindia"],
      fashion: ["#ootd", "#styleinspo", "#fashionindia", "#streetstyle"],
      tech: ["#tech", "#innovation", "#ai", "#futuretech", "#gadgets"],
    },
  };

  function generateInstagram(c) {
    const goal = c.inputs.goal || "engagement";
    const useEmoji = c.inputs.emoji !== false;
    const tagCount = Math.max(0, Math.min(30, Number(c.inputs.hashtags ?? 12)));
    const linesCfg = { short: 2, medium: 4, long: 6 }[c.length] || 4;

    const stripEmoji = (s) => (useEmoji ? s : s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/\s+/g, " ").trim());
    const parts = [];
    parts.push(stripEmoji(cap(fill(pick(INSTA.hooks[goal] || INSTA.hooks.engagement), c))));
    parts.push("");
    const bodyDraw = deck(INSTA.body);
    const genericDraw = deck(INSTA.light);
    for (let i = 0; i < linesCfg; i++) {
      const src = i % 2 === 0 ? bodyDraw() : genericDraw();
      let line = cap(fill(src, c));
      if (!/[.!?…]$/.test(line)) line += chance(c.tone.exclaim) ? "!" : ".";
      parts.push(stripEmoji(line));
      if (c.length === "long" && i === 2) parts.push("");
    }
    parts.push("");
    parts.push(stripEmoji(cap(fill(pick(INSTA.ctas[goal] || INSTA.ctas.engagement), c))));
    parts.push("");
    parts.push(stripEmoji(c.closer() + (useEmoji ? " ✨" : "")));

    if (tagCount > 0) {
      const topicTags = keywords(c.topic).map(hashtag);
      const joined = "#" + keywords(c.topic).join("");
      const category = (c.inputs.category || "").toLowerCase();
      let bank = INSTA.tagBanks.generic.slice();
      Object.keys(INSTA.tagBanks).forEach((k) => {
        if (category.includes(k) || c.topicLower.includes(k)) bank = bank.concat(INSTA.tagBanks[k]);
      });
      const tags = [];
      [joined, ...topicTags].forEach((t) => { if (t.length > 2 && !tags.includes(t)) tags.push(t); });
      shuffle(bank).forEach((t) => { if (!tags.includes(t)) tags.push(t); });
      parts.push("");
      parts.push(tags.slice(0, tagCount).join(" "));
    }
    const title = "Caption: " + titleCase(c.topic).slice(0, 60);
    return { title, text: parts.join("\n") };
  }

  /* ============================================================
     3) PRODUCT DESCRIPTION
     ============================================================ */
  const PRODUCT = {
    headlines: [
      "{Topic} — Built for People Who Notice the Difference",
      "Meet {Topic}: The {adj} Upgrade You've Been Waiting For",
      "{Topic}. Less Hassle. More of What You Love.",
      "Why {audience} Are Switching to {Topic}",
      "{Topic} — Designed to Make Every Day Feel Easier",
    ],
    subs: [
      "Thoughtfully designed, honestly priced, and made to be used every single day.",
      "Premium feel without the premium headache — quality you can see, comfort you can feel.",
      "Everything you need, nothing you don't. That's the whole philosophy.",
      "Crafted for real life: busy mornings, long days, and everything in between.",
    ],
    intros: [
      "If you're tired of settling for \"good enough,\" {topic} was made for you",
      "Some products fill a shelf; {topic} earns its place in your routine",
      "We built {topic} after listening to {audience} describe exactly what was missing — then we fixed it",
      "From the first use, {topic} feels different: considered, sturdy, and quietly impressive",
    ],
    benefitFrames: [
      "{Feature} — so you spend less time fussing and more time enjoying",
      "{Feature}, which means consistent results without the learning curve",
      "{Feature} for a noticeably smoother, more {adj} everyday experience",
      "{Feature} — the detail {audience} mention most in their reviews",
      "{Feature}, designed to hold up beautifully to daily use",
      "{Feature} so it fits your life, not the other way around",
    ],
    bank: [
      "Every detail of {topic} was considered twice — once for how it looks, and once for how it feels after a month of daily use",
      "It's the kind of upgrade {audience} describe as small on day one and indispensable by week two",
      "Quality materials and honest construction mean {topic} keeps performing long after cheaper alternatives give up",
      "Setup takes minutes, not an afternoon, and the learning curve is refreshingly flat",
      "Whether it's your first purchase of its kind or a long-awaited upgrade, {topic} meets you where you are",
      "We obsessed over the unglamorous details so you never have to think about them",
      "The result is a {adj} everyday experience that quietly raises the standard for everything around it",
      "Gift it, keep it, recommend it — {topic} has a habit of earning compliments either way",
      "It arrives ready to use, beautifully packed, and backed by support that actually answers",
      "This is the version of {topic} you keep, not the one you replace next season",
    ],
    closers: [
      "Join thousands of happy customers who made the switch — your future self will notice the difference within a week",
      "Try it risk-free: if {topic} doesn't earn its place in your routine, send it back on us",
      "Stock moves quickly and every batch is quality-checked by hand, so grab yours while this run lasts",
    ],
  };

  function generateProduct(c) {
    const features = String(c.inputs.features || "")
      .split(/[,\n]/).map((f) => clean(f)).filter(Boolean);
    const featureList = features.length ? features : [
      "Premium build quality", "Easy to use from day one", "Designed for everyday comfort", "Backed by responsive support",
    ];
    const cfg = { short: 2, medium: 3, long: 4 }[c.length] || 3;
    const category = clean(c.inputs.category || "");
    const price = clean(c.inputs.price || "");

    const headline = fill(pick(PRODUCT.headlines)
      .replace("{adj}", cap(c.adj())).replace(/\{audience\}/g, titleCase(c.audience)), c);
    const parts = [];
    parts.push(headline);
    parts.push(pick(PRODUCT.subs));
    if (category) parts.push(`Category: ${titleCase(category)}${price ? "  ·  " + price : ""}`);
    else if (price) parts.push(price);
    parts.push("");

    for (let i = 0; i < cfg; i++) {
      const lead = i === 0 ? cap(fill(pick(PRODUCT.intros), c)) + ". " : (i === 1 ? c.connector() + " " : "");
      const prodPara = paragraph(c, PRODUCT.bank, i === 0 ? 2 : 3);
      parts.push(lead + (i === 1 ? decap(prodPara) : prodPara));
      parts.push("");
    }

    parts.push("Why you'll love it:");
    const frameDraw = deck(PRODUCT.benefitFrames);
    featureList.slice(0, c.length === "short" ? 4 : 7).forEach((f) => {
      const line = fill(frameDraw(), c).replace("{Feature}", cap(f));
      parts.push("• " + cap(line) + ".");
    });
    parts.push("");

    parts.push(`Made for ${c.audience} who want quality without compromise — at home, at work, and everywhere in between.`);
    parts.push("");
    parts.push(cap(fill(pick(PRODUCT.closers), c)) + ".");
    parts.push("");
    const cta = pick(c.tone.ctaVerbs);
    parts.push(price ? `[ ${cta} — ${price} ]` : `[ ${cta} ]`);
    parts.push("Free shipping · Easy returns · Secure checkout");

    return { title: titleCase(c.topic) + " — Product Description", text: parts.join("\n") };
  }

  /* ============================================================
     4) EMAIL
     ============================================================ */
  const EMAIL = {
    subjects: [
      "A {adj} way to approach {topic}",
      "{TopicShort}: what {audience} need to know",
      "Your {TopicShort} game plan is inside",
      "Quick win: {topic}, simplified",
      "We made {topic} easier for you",
      "The {TopicShort} update you've been waiting for",
      "Ready when you are: {topic}",
      "3 ideas to improve your {topic} this week",
    ],
    preheaders: [
      "Clear steps, zero fluff — read it in two minutes.",
      "The short version, plus what to do next.",
      "Everything you need, nothing you don't.",
      "A practical update you'll actually use.",
    ],
    greetings: {
      professional: ["Dear {name},", "Hello {name},", "Good day {name},"],
      friendly: ["Hi {name} 👋", "Hey {name}!", "Hello {name},"],
      witty: ["Hey {name} — yes, you 👀", "Hi {name}, plot twist inside:", "Hello {name}, good news first:"],
      bold: ["{name}, let's get straight to it.", "Hi {name}. No fluff today.", "{name} — this one's important."],
      empathetic: ["Hi {name}, hope you're doing well 🌿", "Hello {name},", "Hi {name} — take your time with this one."],
    },
    openings: [
      "I'm writing because {topic} is one of those things that quietly shapes results for {audience} — and there's a better way to handle it",
      "Quick note on {topic}: we've been working on something we think you'll genuinely appreciate",
      "If {topic} has been on your mind lately, you're in good company — and this email will make it simpler",
      "You asked, we listened: here's our honest take on {topic}, plus the exact next step we'd recommend",
    ],
    bullets: [
      "A clear, step-by-step path for {topic} — no guesswork",
      "Real examples from {audience} who've already seen results",
      "The one mistake to avoid (it costs more than people realise)",
      "A {adj} checklist you can use this week",
      "Support from a real human whenever you need it",
    ],
    bank: [
      "We put this together with {audience} in mind, because {topic} deserves more than a generic announcement",
      "Inside you'll find the details that matter, the dates to remember, and exactly how to take advantage",
      "No pressure and no spam — just a genuinely {adj} opportunity we didn't want you to miss",
      "Early birds tend to get the best of {topic}, so consider this your friendly head start",
      "If you've been waiting for the right moment on {topic}, this is about as clear a sign as it gets",
      "We've kept it simple: clear value, honest terms, and support from real people if you need it",
      "Thousands of {audience} already trust us with {topic}, and we'd love to earn your trust too",
      "Everything is ready on our side — all that's missing is you",
      "Questions are welcome; reply to this email and a real person will get back to you",
      "We know your inbox is busy, so we've made this one worth the open",
    ],
    signoffs: {
      professional: ["Best regards,", "Kind regards,", "With appreciation,"],
      friendly: ["Talk soon,", "Cheers,", "With thanks,"],
      witty: ["Go make it happen,", "Your friendly neighbourhood team,", "Onwards,"],
      bold: ["Let's win,", "To your success,", "Execute well,"],
      empathetic: ["Warmly,", "Take care,", "Here for you,"],
    },
  };

  function generateEmail(c) {
    const sender = clean(c.inputs.sender || "The ContentForge Team");
    const recipient = clean(c.inputs.recipient || "there");
    const ctaText = clean(c.inputs.cta || "") || pick(c.tone.ctaVerbs);
    const cfg = { short: 1, medium: 2, long: 3 }[c.length] || 2;

    const subjectDraw = deck(EMAIL.subjects);
    const subjects = [0, 1, 2].map(() =>
      cap(fill(subjectDraw(), c).replace("{adj}", c.adj())));
    const parts = [];
    parts.push("Subject line options:");
    subjects.forEach((s, i) => parts.push(`${i + 1}. ${s}`));
    parts.push(`Preheader: ${pick(EMAIL.preheaders)}`);
    parts.push("");
    parts.push("— — —");
    parts.push("");
    parts.push(pick(EMAIL.greetings[c.toneKey] || EMAIL.greetings.friendly).replace("{name}", recipient));
    parts.push("");
    parts.push(cap(fill(pick(EMAIL.openings), c)) + ". " + paragraph(c, EMAIL.bank, 2));
    parts.push("");
    for (let i = 1; i < cfg; i++) {
      parts.push(c.connector() + " " + decap(paragraph(c, EMAIL.bank, 3)));
      parts.push("");
    }
    parts.push("Here's what's inside for you:");
    shuffle(EMAIL.bullets).slice(0, c.length === "short" ? 3 : 4).forEach((b) => {
      parts.push("• " + cap(fill(b, c).replace("{adj}", c.adj())) + ".");
    });
    parts.push("");
    parts.push(paragraph(c, EMAIL.bank, 2) + " " + c.closer());
    parts.push("");
    parts.push(`[ ${ctaText} ]`);
    parts.push("");
    parts.push(pick(EMAIL.signoffs[c.toneKey] || EMAIL.signoffs.friendly));
    parts.push(sender);
    if (c.length === "long") {
      parts.push("");
      parts.push(`P.S. Not sure where to start with ${c.topicLower}? Reply to this email and tell us your biggest question — we read every response.`);
    }
    return { title: "Email: " + subjects[0], text: parts.join("\n") };
  }

  /* ============================================================
     5) AD COPY
     ============================================================ */
  const AD = {
    hooks: [
      "Still struggling with {topic}? There's a smarter way",
      "{Audience} are switching to {topic} — here's why",
      "Stop overpaying for {topic}. Start getting results",
      "The {adj} {topic} solution everyone's talking about",
      "What if {topic} finally felt easy?",
      "Your competitors already fixed their {topic}. Have you?",
      "Join 10,000+ happy customers who upgraded their {topic}",
      "Tired of {topic} eating your time and budget?",
    ],
    descriptions: [
      "A {adj} approach to {topic}, built for {audience}. Clear pricing, fast setup, real support.",
      "Everything you need for {topic} in one place. Join thousands who made the switch this month.",
      "Designed for {audience} who value results over hype. Try it today — satisfaction guaranteed.",
      "Save time, cut costs, and finally feel in control of {topic}. Start in minutes, not weeks.",
    ],
    googleHeadlines: [
      "{TopicShort} Made Simple", "Best {TopicShort} Solution", "{TopicShort} Experts",
      "Try {TopicShort} Today", "Save on {TopicShort}", "Top-Rated {TopicShort}",
      "Get Started in Minutes", "Trusted by Thousands",
    ],
    angles: ["Pain point", "Social proof", "Curiosity", "Value / offer"],
  };

  function truncate(s, max) {
    if (s.length <= max) return s;
    return s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
  }

  function generateAd(c) {
    const platform = c.inputs.platform || "Meta (Facebook / Instagram)";
    const benefit = clean(c.inputs.benefit || "");
    const ctaText = clean(c.inputs.cta || "") || pick(c.tone.ctaVerbs);
    const variantCount = { short: 2, medium: 3, long: 3 }[c.length] || 3;
    const hookDraw = deck(AD.hooks);
    const descDraw = deck(AD.descriptions);
    const angleDraw = deck(AD.angles);

    const parts = [];
    parts.push(`${platform} ad copy — ${c.topicTitle}`);
    parts.push(`Audience: ${titleCase(c.audience)} · Tone: ${c.tone.label}${benefit ? " · Key benefit: " + benefit : ""}`);
    parts.push("");

    for (let v = 0; v < variantCount; v++) {
      const hook = cap(fill(hookDraw(), c)
        .replace("{adj}", c.adj())
        .replace("{Audience}", cap(c.audience)));
      const desc = cap(fill(descDraw(), c).replace("{adj}", c.adj()));
      parts.push(`— Variant ${String.fromCharCode(65 + v)} · ${angleDraw()} angle —`);
      if (platform.startsWith("Google")) {
        const hDraw = deck(AD.googleHeadlines);
        const headlines = [0, 1, 2].map(() => {
          const tpl = hDraw();
          const words = c.topicShort.split(" ");
          let h = "";
          do {
            const shortCtx = Object.assign({}, c, { topicShort: words.join(" ") });
            h = fill(tpl, shortCtx).replace("{Audience}", titleCase(c.audience));
            words.pop();
          } while (h.length > 30 && words.length >= 1);
          if (h.length > 30) h = h.slice(0, 30).replace(/\s+\S*$/, "");
          return h;
        });
        parts.push("Headlines (max 30 chars each):");
        headlines.forEach((h, i) => parts.push(`  ${i + 1}. ${h}  (${h.length}/30)`));
        parts.push(`Description: ${desc.split(". ")[0].length <= 90 ? desc.split(". ")[0] + "." : truncate(desc, 90)}`);
        parts.push(`Call to action: ${ctaText}`);
      } else if (platform.startsWith("LinkedIn")) {
        parts.push(`Intro text: ${hook}. ${desc}`);
        parts.push(`Headline: ${c.topicTitle} — Built for ${titleCase(c.audience)}`);
        parts.push(`CTA button: ${ctaText}`);
      } else {
        parts.push(`Primary text: ${hook}${chance(c.tone.exclaim) ? "!" : "."} ${desc}${benefit ? " " + cap(benefit) + "." : ""}`);
        parts.push(`Headline: ${c.topicTitle} — ${cap(c.adj())} Results for ${titleCase(c.audience)}`);
        parts.push(`Description: ${truncate(desc, 60)}`);
        parts.push(`CTA button: ${ctaText}`);
      }
      parts.push("");
    }

    if (c.length === "long") {
      parts.push("Testing notes:");
      parts.push("• Run all variants to the same audience for 3–4 days before judging — early data lies.");
      parts.push("• Keep the winning hook, then test one new visual against it; change one variable at a time.");
      parts.push(`• Retarget page visitors with the social-proof variant — warm audiences convert 2–3× better on ${c.topicLower}.`);
      parts.push("• Refresh creative every 2–3 weeks to avoid ad fatigue.");
    } else {
      parts.push(`Tip: test Variant A against Variant B for 3–4 days, keep the winner, then iterate on the hook.`);
    }
    return { title: "Ad Copy: " + titleCase(c.topic).slice(0, 60), text: parts.join("\n") };
  }

  /* ---------------- public API ---------------- */
  const GENERATORS = {
    blog: generateBlog,
    instagram: generateInstagram,
    product: generateProduct,
    email: generateEmail,
    ad: generateAd,
  };

  window.ContentForgeEngine = {
    generate(type, inputs) {
      const fn = GENERATORS[type] || generateBlog;
      const c = ctx(inputs || {});
      const result = fn(c);
      return { title: result.title, text: result.text.trim() };
    },
    tones: Object.keys(TONES).map((k) => ({ value: k, label: TONES[k].label })),
  };
})();
