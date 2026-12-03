// Fill PDF forms: reads the form fields of a PDF and fills them in your browser, optionally from a profile that is
// saved only in this browser (never on our server). Nothing is uploaded.
import { kb, dropzone, saveLink } from '/assets/js/zip.js';
const $ = (s) => document.querySelector(s);
const msg = $('[data-msg]'), box = $('[data-fields]'), work = $('[data-work]'), out = $('[data-out]');
const KEY = 'agints.profile';
const PROFILE = [
  ['full_name', 'Full name', ['full name', 'name', 'applicant name', 'your name', 'customer name', 'nom', 'nombre']],
  ['first_name', 'First name', ['first name', 'given name', 'forename', 'first', 'fname', 'prenom', 'vorname']],
  ['last_name', 'Last name', ['last name', 'surname', 'family name', 'last', 'lname', 'apellido', 'nachname']],
  ['email', 'Email', ['email', 'e mail', 'email address', 'mail']],
  ['phone', 'Phone', ['phone', 'telephone', 'tel', 'mobile', 'cell', 'phone number', 'contact number']],
  ['dob', 'Date of birth', ['date of birth', 'dob', 'birth date', 'birthdate', 'birthday']],
  ['address', 'Street address', ['address', 'street', 'street address', 'address line 1', 'address 1', 'addr']],
  ['city', 'City', ['city', 'town', 'city town', 'locality']],
  ['region', 'State / region', ['state', 'region', 'province', 'county']],
  ['postcode', 'Postcode / ZIP', ['postcode', 'post code', 'zip', 'zip code', 'postal code']],
  ['country', 'Country', ['country', 'nation']],
  ['company', 'Company', ['company', 'organisation', 'organization', 'employer', 'business name', 'firm']],
  ['job', 'Job title', ['job title', 'title position', 'position', 'occupation', 'job', 'designation']],
  ['website', 'Website', ['website', 'web site', 'url', 'homepage']],
];
let pdf = null, base = 'form', inputs = [];

const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
function profileForm() {
  const p = load(), g = $('[data-profile]'); g.replaceChildren();
  for (const [k, label] of PROFILE) { const f = document.createElement('div'), l = document.createElement('label'), i = document.createElement('input'); f.className = 'field'; l.htmlFor = 'pf-' + k; l.textContent = label; i.id = 'pf-' + k; i.dataset.k = k; i.value = p[k] || ''; i.autocomplete = { full_name: 'name', first_name: 'given-name', last_name: 'family-name', email: 'email', phone: 'tel', dob: 'bday', address: 'street-address', city: 'address-level2', region: 'address-level1', postcode: 'postal-code', country: 'country-name', company: 'organization', job: 'organization-title', website: 'url' }[k] || 'off'; f.append(l, i); g.append(f); }
}
profileForm();
$('[data-psave]').addEventListener('click', () => { const p = {}; document.querySelectorAll('[data-profile] input').forEach(i => { if (i.value.trim()) p[i.dataset.k] = i.value.trim(); }); try { localStorage.setItem(KEY, JSON.stringify(p)); $('[data-pmsg]').textContent = 'Saved in this browser only.'; } catch (e) { $('[data-pmsg]').textContent = 'Your browser blocked saving.'; } });
$('[data-pclear]').addEventListener('click', () => { localStorage.removeItem(KEY); profileForm(); $('[data-pmsg]').textContent = 'Profile deleted from this browser.'; });

const norm = (s) => String(s || '').toLowerCase().replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').replace(/\b(txt|text|field|fld|f|input|1st)\b/g, ' ').replace(/\s+/g, ' ').trim();
function guess(name, tip) {
  const n = ' ' + norm(name) + ' ', t = ' ' + norm(tip) + ' '; let best = null, score = 0;
  for (const [k, , syn] of PROFILE) for (const s of syn) {
    const hit = (n.includes(' ' + s + ' ') ? 2 : 0) + (t.includes(' ' + s + ' ') ? 2 : 0) + (norm(name) === s ? 3 : 0);
    if (hit && s.length + hit * 5 > score) { score = s.length + hit * 5; best = k; }
  }
  if (best === 'full_name' && /\b(first|given|last|sur|family|company|business|employer)\b/.test(n + t)) return null;
  return best;
}
const pretty = (s) => String(s).replace(/\[\d+\]/g, '').split('.').pop().replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim() || s;

dropzone($('[data-pick]'), async ([f]) => {
  if (!f) return; out.replaceChildren(); box.replaceChildren(); work.hidden = true; inputs = [];
  try {
    pdf = await PDFLib.PDFDocument.load(new Uint8Array(await f.arrayBuffer())); base = f.name.replace(/\.pdf$/i, '');
    const fields = pdf.getForm().getFields();
    if (!fields.length) { msg.textContent = 'This PDF has no fillable fields. Use Sign PDF to type text anywhere on it.'; return; }
    for (const fl of fields) {
      const name = fl.getName(); let tip = ''; try { tip = fl.acroField.dict.get(PDFLib.PDFName.of('TU'))?.decodeText?.() || ''; } catch (e) {}
      const wrap = document.createElement('div'), lab = document.createElement('label'), id = 'ff-' + inputs.length; wrap.className = 'field'; lab.htmlFor = id; lab.textContent = tip || pretty(name);
      let el;
      if (fl instanceof PDFLib.PDFTextField) { el = document.createElement(fl.isMultiline() ? 'textarea' : 'input'); el.value = fl.getText() || ''; const ml = fl.getMaxLength(); if (ml) el.maxLength = ml; if (fl.isReadOnly()) el.disabled = true; }
      else if (fl instanceof PDFLib.PDFCheckBox) { el = document.createElement('input'); el.type = 'checkbox'; el.checked = fl.isChecked(); wrap.classList.add('checks'); }
      else if (fl instanceof PDFLib.PDFDropdown || fl instanceof PDFLib.PDFOptionList || fl instanceof PDFLib.PDFRadioGroup) {
        el = document.createElement('select'); const opts = fl.getOptions(), cur = (fl.getSelected?.() || [])[0];
        el.append(new Option('—', '')); for (const o of opts) el.append(new Option(o, o, false, o === cur || (fl instanceof PDFLib.PDFRadioGroup && fl.getSelected() === o)));
      } else continue;
      el.id = id; wrap.append(lab, el); box.append(wrap);
      inputs.push({ fl, el, key: guess(name, tip) });
    }
    work.hidden = false; const n = inputs.filter(i => i.key).length;
    msg.textContent = `${f.name} · ${kb(f.size)} · ${inputs.length} fields${n ? `, ${n} can be filled from your profile` : ''}.`;
    $('[data-auto]').disabled = !n;
  } catch (e) { msg.textContent = /encrypt/i.test(String(e)) ? 'This PDF is password-protected. Unlock it first.' : 'This file could not be opened as a PDF.'; }
});

$('[data-auto]').addEventListener('click', () => {
  const p = load(); let n = 0;
  if (!p.full_name && (p.first_name || p.last_name)) p.full_name = [p.first_name, p.last_name].filter(Boolean).join(' ');
  if (p.full_name && !p.first_name) { const parts = p.full_name.split(/\s+/); p.first_name = parts[0]; p.last_name = p.last_name || parts.slice(1).join(' '); }
  for (const i of inputs) if (i.key && p[i.key] && i.el.tagName !== 'SELECT' && i.el.type !== 'checkbox' && !i.el.disabled && !i.el.value) { i.el.value = p[i.key]; i.el.classList.add('filled'); n++; }
  msg.textContent = n ? `Filled ${n} field${n > 1 ? 's' : ''} from your profile. Check them, then save.` : 'Nothing to fill: add details to your profile first (below), or the fields are already filled.';
});

$('[data-save]').addEventListener('click', async () => {
  if (!pdf || !window.agintsAllow()) return;
  try {
    for (const { fl, el } of inputs) {
      if (fl instanceof PDFLib.PDFTextField) { if (!fl.isReadOnly()) fl.setText(el.value || undefined); }
      else if (fl instanceof PDFLib.PDFCheckBox) el.checked ? fl.check() : fl.uncheck();
      else if (el.value) fl.select(el.value);
    }
    const form = pdf.getForm(); form.updateFieldAppearances(await pdf.embedFont(PDFLib.StandardFonts.Helvetica));
    if ($('[data-flat]').checked) form.flatten();
    const blob = new Blob([await pdf.save()], { type: 'application/pdf' }), a = saveLink(blob, base + '-filled.pdf'); a.classList.add('coral'); out.replaceChildren(a); a.click();
    msg.textContent = 'Saved. Your original PDF is unchanged.';
  } catch (e) { msg.textContent = /WinAnsi|encode/i.test(String(e)) ? 'Some text uses letters this form\'s font can\'t show. Use Latin letters, or type on the PDF with Sign PDF.' : 'Could not save the form: ' + e.message; }
});
