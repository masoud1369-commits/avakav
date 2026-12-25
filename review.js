const byId = id => document.getElementById(id);
const audio = byId('audio');
const seek = byId('seek');
const language = byId('language');
const weights = [25, 35, 25, 15];
const moments = [1, 3, 5, 7];
const original = ['yes', 'yes', 'yes', 'no'];
let marks = [...original];
let english = location.hash === '#en';
const word = (fa, en) => english ? en : fa;
const num = value => english ? String(value) : String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit]);
const clock = seconds => '00:' + String(Math.floor(seconds)).padStart(2, '0');
const labels = {
  brand: ['آواکاو','Avakav'], desk: ['بازبینی تماس','Call review'],
  kind: ['پشتیبانی اینترنت  /  تماس ۰۷','INTERNET SUPPORT  /  CALL 07'],
  title: ['چرا بسته‌ام فعال نشده؟','Why isn’t my plan active?'],
  tag: ['تماس ساختگی','Fictional call'],
  talk: ['متن تماس','Transcript'], tap: ['برای شنیدن، روی جمله بزنید','Select a line to listen'],
  review: ['ارزیابی کیفیت','Quality review'], reset: ['از اول','Reset'],
  note: ['صدای مصنوعی فارسی · تغییرات فقط تا بستن یا تازه‌سازی صفحه می‌مانند.','Synthetic Persian audio · Changes clear on refresh.'],
  tip: ['امتحان کنید:', 'Try this:'],
  detail: ['«درستی راهنمایی» را نامشخص بگذارید. اگر پوشش به ۸۰٪ نرسد، امتیاز نهایی نمایش داده نمی‌شود.',
           'Set “Correct advice” to Unknown. A score needs at least 80% of the relevant weight reviewed.'],
  error: ['امکان پخش صدا نیست. دوباره پخش را بزنید.','Audio unavailable. Try pressing play again.']
};
const criteria = [
  ['تشخیص درخواست','Identified the issue'], ['درستی راهنمایی','Correct advice'],
  ['توضیح گام بعدی','Next step explained'], ['جمع‌بندی پایانی','Closing recap']
];
const options = {
  yes: ['رعایت شد','Met'], no: ['رعایت نشد','Missed'],
  unknown: ['نامشخص','Unknown'], skip: ['نامرتبط','N/A']
};
function element(tag, text, parent) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}
function grade() {
  let known = 0, relevant = 0, points = 0;
  marks.forEach((choice, index) => {
    if (choice !== 'skip') relevant += weights[index];
    if (choice === 'yes' || choice === 'no') known += weights[index];
    if (choice === 'yes') points += weights[index];
  });
  const covered = relevant ? known / relevant : 0;
  const ready = covered >= .8;
  const score = ready ? Math.round(100 * points / known) : null;
  byId('meter').style.setProperty('--percent', (score ?? 0) + '%');
  byId('score').textContent = ready ? num(score) : '—';
  byId('result').textContent = !relevant ? word('معیار مرتبطی نمانده','No applicable checks') :
    ready ? word('امتیاز از ۱۰۰','Score out of 100') : word('شواهد کافی نیست','Insufficient evidence');
  byId('coverage').textContent = !relevant ? word('یک معیار انتخاب کنید','Choose a criterion') :
    word('پوشش ارزیابی: ','Review coverage: ') + num(Math.round(100 * covered)) + word('٪','%');
}
function showTime() {
  const seconds = audio.currentTime;
  seek.value = seconds;
  byId('time').textContent = clock(seconds);
  const active = Math.max(0,transcript.findLastIndex(line => line[0] <= seconds));
  Array.from(byId('lines').children).forEach((row,index) => row.classList.toggle('active',active === index));
  Array.from(byId('wave').children).forEach((bar,index) => bar.classList.toggle('played',index / wave.length < seconds/duration));
}
async function playFrom(seconds) {
  byId('error').hidden = true;
  audio.currentTime = seconds;
  showTime();
  try { await audio.play(); }
  catch (error) { if (error.name !== 'AbortError') byId('error').hidden = false; }
}
function showPlay() {
  byId('play').setAttribute('aria-label',audio.paused ? word('پخش','Play') : word('مکث','Pause'));
  byId('play').querySelector('path').setAttribute('d',audio.paused ? 'M6 3v18l15-9Z' : 'M5 4h5v16H5zm9 0h5v16h-5z');
}
function render() {
  document.documentElement.lang = word('fa','en');
  document.documentElement.dir = word('rtl','ltr');
  language.textContent = word('English','فارسی');
  for (const [id,pair] of Object.entries(labels)) byId(id).textContent = word(...pair);
  seek.setAttribute('aria-label',word('زمان پخش','Playhead'));
  byId('speed').setAttribute('aria-label',word('سرعت پخش','Playback speed'));
  byId('lines').replaceChildren();
  transcript.forEach(([seconds,fa,en], index) => {
    const row = element('button','',byId('lines'));
    row.className = index%2 ? 'agent' : 'customer';
    element('bdi',clock(seconds),row);
    element('strong',index%2 ? word('کارشناس','Agent') : word('مشتری','Caller'),row);
    element('span',word(fa,en),row);
    row.onclick = () => playFrom(seconds);
  });
  byId('checks').replaceChildren();
  criteria.forEach((pair,index) => {
    const row = element('div','',byId('checks'));
    const title = word(...pair);
    const seconds = transcript[moments[index]][0];
    const listen = element('button','',row);
    element('bdi','▶ '+clock(seconds),listen);
    listen.setAttribute('aria-label',word('شنیدن شاهد: ','Listen: ')+title);
    listen.onclick = () => {
      playFrom(seconds);
      const match = byId('lines').children[moments[index]];
      if (match.getBoundingClientRect().top < 0) match.scrollIntoView({block:'center'});
    };
    const name = element('span',title,row);
    element('small',num(weights[index])+word(' امتیاز',' pts'),name);
    const select = element('select','',row);
    select.setAttribute('aria-label',title);
    for (const [key, option] of Object.entries(options)) element('option',word(...option),select).value=key;
    select.value = marks[index];
    select.dataset.mark = marks[index];
    select.onchange = () => {
      marks[index] = select.dataset.mark = select.value;
      grade();
    };
  });
  grade();
  showTime();
  showPlay();
}
byId('reset').onclick = () => { marks = [...original]; render(); };
language.onclick = () => { location.hash = english ? 'fa' : 'en'; };
window.onhashchange = () => { english = location.hash === '#en'; render(); };
wave.forEach(level => element('i','',byId('wave')).style.height = level+'%');
seek.max = duration;
byId('length').textContent = clock(duration);
seek.oninput = () => { audio.currentTime = Number(seek.value); showTime(); };
byId('play').onclick = () => audio.paused ? playFrom(audio.ended ? 0 : audio.currentTime) : audio.pause();
byId('speed').onclick = () => {
  audio.playbackRate = audio.playbackRate === 1 ? 1.25 : audio.playbackRate === 1.25 ? 1.5 : 1;
  byId('speed').textContent = audio.playbackRate + '×';
};
audio.ontimeupdate = showTime;
audio.onplay = audio.onpause = showPlay;
render();
