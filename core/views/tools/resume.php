<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>A clean CV in minutes, with no sign-up and no paywall.</h1>
    <p class="muted">Many "free" CV builders ask for your email, then charge to download. This one doesn't. The PDF has real, selectable text, so job portals and applicant tracking systems can read it. <strong>Your details stay in this browser.</strong></p>
  </div>

  <div class="cv">
    <form class="cvform stack" data-cvform autocomplete="on" novalidate>
      <div class="card">
        <h3>You</h3>
        <div class="row"><div class="field"><label for="cv-name">Full name</label><input id="cv-name" data-k="name" autocomplete="name"></div>
          <div class="field"><label for="cv-role">Job title you want</label><input id="cv-role" data-k="role" placeholder="e.g. Customer Service Lead"></div></div>
        <div class="row"><div class="field"><label for="cv-email">Email</label><input id="cv-email" data-k="email" type="email" autocomplete="email"></div>
          <div class="field"><label for="cv-phone">Phone</label><input id="cv-phone" data-k="phone" type="tel" autocomplete="tel"></div></div>
        <div class="row"><div class="field"><label for="cv-loc">City, country</label><input id="cv-loc" data-k="location"></div>
          <div class="field"><label for="cv-link">Website or LinkedIn</label><input id="cv-link" data-k="link"></div></div>
        <div class="field"><label for="cv-sum">Summary</label><textarea id="cv-sum" data-k="summary" style="min-height:90px" placeholder="Two or three lines: who you are, what you're good at, what you want next."></textarea></div>
      </div>
      <div class="card" data-group="jobs"><h3>Experience</h3><div data-list></div><button class="btn sm ghost" type="button" data-add>+ Add a job</button></div>
      <div class="card" data-group="edu"><h3>Education</h3><div data-list></div><button class="btn sm ghost" type="button" data-add>+ Add education</button></div>
      <div class="card">
        <h3>Skills and more</h3>
        <div class="field"><label for="cv-skills">Skills</label><input id="cv-skills" data-k="skills" placeholder="Separate with commas: Excel, Customer service, Spanish"></div>
        <div class="field"><label for="cv-langs">Languages</label><input id="cv-langs" data-k="languages" placeholder="English (fluent), French (basic)"></div>
        <div class="field"><label for="cv-extra">Certificates, awards or volunteering</label><textarea id="cv-extra" data-k="extra" style="min-height:70px" placeholder="One per line"></textarea></div>
      </div>
      <div class="card">
        <h3>Look</h3>
        <div class="row3">
          <div class="field"><label for="cv-tpl">Style</label><select id="cv-tpl" data-k="template"><option value="classic">Classic</option><option value="modern">Modern</option></select></div>
          <div class="field"><label for="cv-color">Accent</label><select id="cv-color" data-k="accent"><option value="#1f3a93">Navy</option><option value="#16151d">Black</option><option value="#1f7a5a">Green</option><option value="#b3341b">Brick</option><option value="#6b3fa0">Plum</option></select></div>
          <div class="field"><label for="cv-paper">Paper</label><select id="cv-paper" data-k="paper"><option value="a4">A4</option><option value="letter">US Letter</option></select></div>
        </div>
        <div class="sbtns">
          <button class="btn coral" type="button" data-pdf>Download PDF</button>
          <button class="btn ghost sm" type="button" data-sample>Fill with an example</button>
          <button class="btn ghost sm" type="button" data-backup>Save a backup</button>
          <button class="btn ghost sm" type="button" data-restore>Open a backup<input type="file" accept=".json,application/json" hidden></button>
          <button class="btn link small" type="button" data-wipe>Clear everything</button>
        </div>
        <div class="out" data-out></div>
        <p class="hint">Saved automatically in this browser only. Use "Save a backup" to move it to another device.</p>
      </div>
    </form>
    <div class="cvprev"><div class="sheet" data-sheet aria-label="Preview"></div></div>
  </div>
</div></section>
