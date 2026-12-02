<section class="page"><div class="wrap">
  <div class="page-head narrow"><span class="tag"><?= e($industry) ?> · <?= e($title) ?></span>
    <h1>QR codes that never expire.</h1>
    <p class="muted">Many "free" QR generators send scans through their own link, then switch the code off after a trial until you pay. Shops print menus, flyers and packaging, and suddenly the code is dead. These codes hold your link or details directly, so they work for ever, with no redirect, no tracking and no account.</p>
  </div>
  <div class="cv">
    <div class="stack">
      <div class="card">
        <div class="qtabs" role="tablist" data-tabs>
          <button type="button" role="tab" data-t="url" aria-selected="true">Link</button><button type="button" role="tab" data-t="wifi">Wi-Fi</button>
          <button type="button" role="tab" data-t="contact">Contact</button><button type="button" role="tab" data-t="text">Text</button>
          <button type="button" role="tab" data-t="email">Email</button><button type="button" role="tab" data-t="phone">Phone / SMS</button>
        </div>
        <div data-pane="url"><div class="field"><label for="q-url">Website link</label><input id="q-url" data-f="url" type="url" inputmode="url" placeholder="https://yourshop.com/menu"></div></div>
        <div data-pane="wifi" hidden>
          <div class="field"><label for="q-ssid">Network name</label><input id="q-ssid" data-f="ssid"></div>
          <div class="row"><div class="field"><label for="q-pass">Password</label><input id="q-pass" data-f="pass" autocomplete="off"></div>
            <div class="field"><label for="q-sec">Security</label><select id="q-sec" data-f="sec"><option value="WPA">WPA / WPA2 / WPA3</option><option value="WEP">WEP</option><option value="nopass">None</option></select></div></div>
          <label class="small" style="font-weight:500;display:flex;gap:8px;align-items:center"><input type="checkbox" data-f="hidden"> Hidden network</label>
        </div>
        <div data-pane="contact" hidden>
          <div class="row"><div class="field"><label for="q-n">Name</label><input id="q-n" data-f="name"></div><div class="field"><label for="q-org">Business</label><input id="q-org" data-f="org"></div></div>
          <div class="row"><div class="field"><label for="q-tel">Phone</label><input id="q-tel" data-f="tel" type="tel"></div><div class="field"><label for="q-em">Email</label><input id="q-em" data-f="email" type="email"></div></div>
          <div class="row"><div class="field"><label for="q-web">Website</label><input id="q-web" data-f="web"></div><div class="field"><label for="q-adr">Address</label><input id="q-adr" data-f="adr"></div></div>
        </div>
        <div data-pane="text" hidden><div class="field"><label for="q-text">Text</label><textarea id="q-text" data-f="text" style="min-height:100px"></textarea></div></div>
        <div data-pane="email" hidden>
          <div class="field"><label for="q-to">Email address</label><input id="q-to" data-f="to" type="email"></div>
          <div class="field"><label for="q-sub">Subject</label><input id="q-sub" data-f="subject"></div>
          <div class="field"><label for="q-body">Message</label><textarea id="q-body" data-f="body" style="min-height:80px"></textarea></div>
        </div>
        <div data-pane="phone" hidden>
          <div class="row"><div class="field"><label for="q-num">Phone number</label><input id="q-num" data-f="num" type="tel" placeholder="+1 555 0142"></div>
            <div class="field"><label for="q-act">When scanned</label><select id="q-act" data-f="act"><option value="tel">Call</option><option value="sms">Text message</option><option value="wa">WhatsApp chat</option></select></div></div>
          <div class="field"><label for="q-msg">Message (for texts)</label><input id="q-msg" data-f="msg"></div>
        </div>
      </div>
      <div class="card">
        <h3>Look</h3>
        <div class="row3">
          <div class="field"><label for="q-fg">Colour</label><input id="q-fg" type="color" value="#16151d" data-o="fg"></div>
          <div class="field"><label for="q-bg">Background</label><input id="q-bg" type="color" value="#ffffff" data-o="bg"></div>
          <div class="field"><label for="q-ec">Damage tolerance</label><select id="q-ec" data-o="ec"><option value="M">Normal</option><option value="Q">High</option><option value="H">Highest (for a logo)</option><option value="L">Low (fits more)</option></select></div>
        </div>
        <div class="row">
          <div class="field"><label>Logo in the middle (optional)</label><div class="sbtns"><button class="btn sm ghost" type="button" data-logo>Choose logo<input type="file" accept="image/*" hidden></button><button class="btn link small" type="button" data-nologo hidden>Remove</button></div></div>
          <div class="field"><label for="q-cap">Caption under the code</label><input id="q-cap" data-o="cap" placeholder="Scan for our menu"></div>
        </div>
      </div>
    </div>
    <div class="cvprev">
      <div class="card center">
        <canvas class="qrprev" width="600" height="600" data-canvas aria-label="QR code preview"></canvas>
        <p class="small muted" data-qinfo></p>
        <div class="out" data-warn></div>
        <div class="sbtns" style="justify-content:center">
          <button class="btn coral sm" type="button" data-png>Download PNG</button>
          <button class="btn ghost sm" type="button" data-svg>Download SVG (for print)</button>
        </div>
        <p class="hint">Test it with your phone camera before you print.</p>
      </div>
    </div>
  </div>
</div></section>
