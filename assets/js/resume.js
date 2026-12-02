// CV builder: the form is saved in this browser, the PDF is drawn with pdf-lib. Nothing is uploaded.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const KEY = 'agints.cv';
  const form = $('[data-cvform]'), sheet = $('[data-sheet]'), out = $('[data-out]');
  const GROUPS = {
    jobs: { label: 'Job', fields: [['title', 'Job title'], ['org', 'Company'], ['place', 'City'], ['start', 'Start (e.g. Mar 2022)'], ['end', 'End (or "Present")'], ['points', 'What you did and achieved (one per line)', 'area']] },
    edu: { label: 'Course', fields: [['title', 'Degree or course'], ['org', 'School, college or university'], ['place', 'City'], ['start', 'Start'], ['end', 'End'], ['points', 'Details (optional, one per line)', 'area']] },
  };
  const blank = () => ({ template: 'classic', accent: '#1f3a93', paper: 'a4', jobs: [{}], edu: [{}] });
  let cv = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cv)); } catch (e) {} };

  /* ---------- Form ---------- */
  function fill() {
    $$('[data-k]', form).forEach(el => { el.value = cv[el.dataset.k] ?? el.value ?? ''; if (cv[el.dataset.k] === undefined && el.tagName === 'SELECT') cv[el.dataset.k] = el.value; });
    Object.keys(GROUPS).forEach(drawGroup);
    preview();
  }
  function drawGroup(g) {
    const box = $(`[data-group=${g}] [data-list]`, form); box.innerHTML = '';
    cv[g].forEach((entry, i) => {
      const fs = document.createElement('fieldset'); fs.className = 'entry';
      const lg = document.createElement('legend'); lg.textContent = GROUPS[g].label + ' ' + (i + 1); fs.append(lg);
      const grid = document.createElement('div'); grid.className = 'row';
      GROUPS[g].fields.forEach(([k, label, kind]) => {
        const f = document.createElement('div'); f.className = 'field'; if (kind) f.style.gridColumn = '1 / -1';
        const id = `${g}-${i}-${k}`, l = document.createElement('label'); l.htmlFor = id; l.textContent = label;
        const inp = document.createElement(kind ? 'textarea' : 'input'); inp.id = id; inp.value = entry[k] || ''; if (kind) inp.style.minHeight = '90px';
        inp.addEventListener('input', () => { entry[k] = inp.value; save(); preview(); });
        f.append(l, inp); grid.append(f);
      });
      const ctl = document.createElement('div'); ctl.className = 'sbtns';
      const mk = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn link small'; b.textContent = t; b.addEventListener('click', fn); ctl.append(b); };
      if (i > 0) mk('Move up', () => { [cv[g][i - 1], cv[g][i]] = [cv[g][i], cv[g][i - 1]]; save(); drawGroup(g); preview(); });
      mk('Remove', () => { cv[g].splice(i, 1); save(); drawGroup(g); preview(); });
      fs.append(grid, ctl); box.append(fs);
    });
  }
  form.addEventListener('input', (ev) => { const k = ev.target.dataset.k; if (!k) return; cv[k] = ev.target.value; save(); preview(); });
  $$('[data-add]', form).forEach(b => b.addEventListener('click', () => { const g = b.closest('[data-group]').dataset.group; cv[g].push({}); save(); drawGroup(g); preview(); }));

  /* ---------- Content model shared by preview and PDF ---------- */
  const lines = (s) => String(s || '').split('\n').map(x => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
  const has = (e) => e && Object.values(e).some(v => String(v || '').trim());
  const span = (e) => [e.start, e.end].filter(x => (x || '').trim()).join(' – ');
  function model() {
    const contact = [cv.email, cv.phone, cv.location, cv.link].map(x => (x || '').trim()).filter(Boolean);
    const sections = [];
    if ((cv.summary || '').trim()) sections.push({ h: 'Profile', para: cv.summary.trim() });
    [['jobs', 'Experience'], ['edu', 'Education']].forEach(([g, h]) => {
      const es = cv[g].filter(has).map(e => ({ title: (e.title || '').trim(), sub: [e.org, e.place].map(x => (x || '').trim()).filter(Boolean).join(', '), when: span(e), points: lines(e.points) }));
      if (es.length) sections.push({ h, entries: es });
    });
    const skills = String(cv.skills || '').split(',').map(x => x.trim()).filter(Boolean);
    if (skills.length) sections.push({ h: 'Skills', para: skills.join(' · ') });
    if ((cv.languages || '').trim()) sections.push({ h: 'Languages', para: cv.languages.trim() });
    const extra = lines(cv.extra); if (extra.length) sections.push({ h: 'Certificates and more', list: extra });
    return { name: (cv.name || '').trim(), role: (cv.role || '').trim(), contact, sections };
  }

  /* ---------- Live preview ---------- */
  function preview() {
    const m = model(), el = (t, cls, txt) => { const x = document.createElement(t); if (cls) x.className = cls; if (txt !== undefined) x.textContent = txt; return x; };
    sheet.innerHTML = ''; sheet.className = 'sheet ' + cv.template + ' ' + cv.paper; sheet.style.setProperty('--ac', cv.accent);
    const head = el('header');
    head.append(el('h2', '', m.name || 'Your Name'));
    if (m.role) head.append(el('p', 'role', m.role));
    if (m.contact.length) head.append(el('p', 'contact', m.contact.join('  ·  ')));
    sheet.append(head);
    if (!m.sections.length) sheet.append(el('p', 'empty', 'Start typing on the left. Your CV appears here.'));
    m.sections.forEach(s => {
      const sec = el('section'); sec.append(el('h3', '', s.h));
      if (s.para) sec.append(el('p', '', s.para));
      if (s.list) { const ul = el('ul'); s.list.forEach(x => ul.append(el('li', '', x))); sec.append(ul); }
      (s.entries || []).forEach(e => {
        const d = el('div', 'ent'), top = el('div', 'top');
        top.append(el('strong', '', e.title || e.sub), el('span', 'when', e.when)); d.append(top);
        if (e.title && e.sub) d.append(el('div', 'sub', e.sub));
        if (e.points.length) { const ul = el('ul'); e.points.forEach(x => ul.append(el('li', '', x))); d.append(ul); }
        sec.append(d);
      });
      sheet.append(sec);
    });
  }

  /* ---------- PDF ---------- */
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  async function makePdf() {
    const m = model(), { PDFDocument, StandardFonts, rgb } = PDFLib;
    const doc = await PDFDocument.create();
    doc.setTitle((m.name || 'CV') + ' – CV'); doc.setAuthor(m.name || ''); doc.setCreator('Agints CV builder (agints.tech)');
    const R = await doc.embedFont(StandardFonts.Helvetica), B = await doc.embedFont(StandardFonts.HelveticaBold);
    // Check every character can be shown by the built-in PDF fonts
    const all = JSON.stringify(m); try { R.encodeText(all); } catch (e) { const err = new Error('nonlatin'); err.nonlatin = true; throw err; }
    const [PW, PH] = cv.paper === 'letter' ? [612, 792] : [595.28, 841.89], M = 50, W = PW - 2 * M, ac = hex(cv.accent), ink = rgb(.1, .1, .12), grey = rgb(.38, .38, .42);
    let page = doc.addPage([PW, PH]), y = PH - M;
    const need = (h) => { if (y - h < M) { page = doc.addPage([PW, PH]); y = PH - M; } };
    const wrap = (text, font, size, width) => {
      const out = [];
      String(text).split('\n').forEach(par => {
        let line = '';
        par.split(/\s+/).filter(Boolean).forEach(w => {
          const t = line ? line + ' ' + w : w;
          if (font.widthOfTextAtSize(t, size) <= width) line = t;
          else { if (line) out.push(line); while (font.widthOfTextAtSize(w, size) > width) { let k = w.length; while (k > 1 && font.widthOfTextAtSize(w.slice(0, k), size) > width) k--; out.push(w.slice(0, k)); w = w.slice(k); } line = w; }
        });
        out.push(line);
      });
      return out;
    };
    const text = (t, { font = R, size = 10, color = ink, x = M, width = W, gap = 1.4, align = 'left' } = {}) => {
      wrap(t, font, size, width).forEach(l => {
        need(size * gap); y -= size * gap * 0.82;
        const w = font.widthOfTextAtSize(l, size), dx = align === 'center' ? (width - w) / 2 : align === 'right' ? width - w : 0;
        page.drawText(l, { x: x + dx, y, size, font, color }); y -= size * gap * 0.18;
      });
    };
    // Header
    const centre = cv.template === 'classic' ? 'center' : 'left';
    if (cv.template === 'modern') { page.drawRectangle({ x: 0, y: PH - 8, width: PW, height: 8, color: ac }); }
    text(m.name || 'Your Name', { font: B, size: 24, color: cv.template === 'modern' ? ac : ink, align: centre, gap: 1.2 });
    if (m.role) { y -= 2; text(m.role, { size: 12.5, color: cv.template === 'modern' ? ink : ac, align: centre }); }
    if (m.contact.length) { y -= 2; text(m.contact.join('   ·   '), { size: 9.5, color: grey, align: centre }); }
    y -= 8;
    m.sections.forEach(s => {
      need(40); y -= 10;
      text(s.h.toUpperCase(), { font: B, size: 10.5, color: ac, gap: 1.3 });
      page.drawLine({ start: { x: M, y: y - 2 }, end: { x: M + W, y: y - 2 }, thickness: 0.8, color: ac }); y -= 8;
      if (s.para) text(s.para, { size: 10 });
      (s.list || []).forEach(li => bullet(li));
      (s.entries || []).forEach(e => {
        need(34); y -= 4;
        const whenW = e.when ? R.widthOfTextAtSize(e.when, 9.5) + 12 : 0, yTop = y;
        text(e.title || e.sub, { font: B, size: 11, width: W - whenW });
        if (e.when) page.drawText(e.when, { x: M + W - whenW + 12, y: yTop - 11 * 1.4 * 0.82, size: 9.5, font: R, color: grey });
        if (e.title && e.sub) text(e.sub, { size: 10, color: grey });
        e.points.forEach(p => bullet(p));
        y -= 3;
      });
    });
    function bullet(t) {
      const ls = wrap(t, R, 10, W - 14);
      ls.forEach((l, i) => { need(14); y -= 14 * 0.82; if (i === 0) page.drawCircle({ x: M + 4, y: y + 3.2, size: 1.6, color: ink }); page.drawText(l, { x: M + 14, y, size: 10, font: R, color: ink }); y -= 14 * 0.18; });
    }
    return doc.save();
  }

  $('[data-pdf]').addEventListener('click', async (ev) => {
    const btn = ev.currentTarget; btn.disabled = true; out.innerHTML = '';
    try {
      const blob = new Blob([await makePdf()], { type: 'application/pdf' });
      const name = ((cv.name || 'my').trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-') || 'my') + '-CV.pdf';
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.className = 'btn sm'; a.textContent = 'Download ' + name;
      out.append(a); a.click();
    } catch (e) {
      const p = document.createElement('p'); p.className = 'flash';
      if (e.nonlatin) {
        p.textContent = 'Your CV has letters the built-in PDF font cannot show (for example Arabic, Chinese or Cyrillic). Use "Print" and choose "Save as PDF" instead; it keeps every letter.';
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = 'Print / Save as PDF'; b.addEventListener('click', () => window.print());
        out.append(p, b);
      } else { p.textContent = 'Something went wrong making the PDF.'; out.append(p); }
    }
    btn.disabled = false;
  });

  /* ---------- Example, backup, clear ---------- */
  $('[data-sample]').addEventListener('click', () => {
    if (has({ n: cv.name, s: cv.summary }) && !confirm('Replace what you have typed with an example?')) return;
    cv = Object.assign(blank(), {
      name: 'Alex Morgan', role: 'Customer Support Team Lead', email: 'alex.morgan@example.com', phone: '+1 555 0142', location: 'Austin, USA', link: 'linkedin.com/in/alexmorgan',
      summary: 'Support lead with 6 years of experience in fast-growing software companies. I coach small teams, fix the cause of problems rather than the symptom, and keep customers happy while queues grow.',
      jobs: [{ title: 'Customer Support Team Lead', org: 'Brightline Software', place: 'Austin', start: 'Mar 2022', end: 'Present', points: 'Lead a team of 8 handling 3,000 tickets a month\nCut first-response time from 9 hours to 2 hours\nWrote the help centre that now answers 40% of questions' },
        { title: 'Support Specialist', org: 'Parcelo', place: 'Remote', start: 'Jun 2019', end: 'Feb 2022', points: 'Handled email, chat and phone support for 20,000 customers\nTrained 12 new starters' }],
      edu: [{ title: 'BA in Business Administration', org: 'University of Texas', place: 'Austin', start: '2015', end: '2019' }],
      skills: 'Zendesk, Intercom, Coaching, SQL basics, Excel, Process improvement', languages: 'English (native), Spanish (conversational)', extra: 'Google Project Management Certificate, 2023',
    });
    save(); fill();
  });
  $('[data-backup]').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' })); a.download = 'my-cv-backup.json'; a.click();
  });
  const rb = $('[data-restore]'), ri = $('input', rb);
  rb.addEventListener('click', (e) => { if (e.target !== ri) ri.click(); });
  ri.addEventListener('change', async () => {
    try { const d = JSON.parse(await ri.files[0].text()); if (typeof d !== 'object' || !d) throw 0; cv = Object.assign(blank(), d); ['jobs', 'edu'].forEach(g => { if (!Array.isArray(cv[g])) cv[g] = [{}]; }); save(); fill(); }
    catch (e) { out.innerHTML = '<p class="flash">That file is not a CV backup from Agints.</p>'; }
    ri.value = '';
  });
  $('[data-wipe]').addEventListener('click', () => { if (!confirm('Clear your CV from this browser?')) return; cv = blank(); try { localStorage.removeItem(KEY); } catch (e) {} $$('[data-k]', form).forEach(el => { if (el.tagName !== 'SELECT') el.value = ''; }); fill(); });

  fill();
})();
