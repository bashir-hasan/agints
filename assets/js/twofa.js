// Draws the setup QR code on the page. Nothing leaves the browser.
(() => {
  const cv = document.querySelector('[data-otp-qr]');
  if (cv && window.qrcode) {
    const q = qrcode(0, 'M'); q.addData(cv.dataset.uri, 'Byte'); q.make();
    const n = q.getModuleCount(), pad = 3, scale = Math.floor(cv.width / (n + pad * 2)), off = Math.floor((cv.width - scale * n) / 2);
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(off + c * scale, off + r * scale, scale, scale);
  }
  const btn = document.querySelector('[data-copy-codes]'), pre = document.querySelector('[data-codes]');
  if (btn && pre && navigator.clipboard) {
    btn.hidden = false;
    btn.addEventListener('click', () => navigator.clipboard.writeText(pre.textContent).then(() => { btn.textContent = 'Copied'; }));
  }
})();
