// Accent colour: this public page has no account and loads no
// shared code. It only reads the non-sensitive accent hint cookie
// the apps set at login, so the gradient and app icon match the
// visitor's accent; violet is the default. The gradient pairs
// mirror shared common.css; keep them in step.
const ACCENT_GRADIENTS = {
  '#f5b544': ['amber', '#b45309', '#f59e0b', '#f97316'],
  '#f06a8a': ['pink', '#be185d', '#f06a8a', '#a855f7'],
  '#4cc9d8': ['cyan', '#0369a1', '#0891b2', '#2dd4bf'],
  '#9b7ff0': ['violet', '#7c3aed', '#a855f7', '#ec4899'],
  '#5ec97a': ['green', '#15803d', '#22c55e', '#84cc16'],
  '#e5534b': ['red', '#b91c1c', '#e5534b', '#f97316'],
  '#4a8fe7': ['blue', '#1d4ed8', '#4a8fe7', '#22d3ee'],
  '#f2efe9': ['white', '#94a3b8', '#f2efe9', '#cbd5e1']};
function accentCookie(){
 const m=document.cookie.match(/(?:^|; )accent=(#[0-9a-fA-F]{6})/);
 return m?m[1].toLowerCase():null}
function accent(){
 const saved=(localStorage.getItem('accent')||accentCookie()||'').toLowerCase();
 return ACCENT_GRADIENTS[saved]?saved:'#9b7ff0'}
// App icon: monochrome pulse glyph on the accent gradient.
function drawIcon(color){
 const pair=ACCENT_GRADIENTS[color]||ACCENT_GRADIENTS['#9b7ff0'];
 const c=document.createElement('canvas');c.width=c.height=512;
 const x=c.getContext('2d');
 const grad=x.createLinearGradient(0,0,512,512);
 grad.addColorStop(0,pair[1]);grad.addColorStop(.5,pair[2]);
 grad.addColorStop(1,pair[3]);
 x.fillStyle=grad;x.fillRect(0,0,512,512);
 const fg=color==='#f2efe9'?'#1c1033':'#ffffff';
 x.fillStyle=fg;x.strokeStyle=fg;
 x.lineWidth=42;x.lineCap='round';x.lineJoin='round';x.beginPath();
 x.moveTo(86,256);x.lineTo(180,256);x.lineTo(226,150);
 x.lineTo(292,362);x.lineTo(338,256);x.lineTo(426,256);x.stroke();
 return c.toDataURL('image/png')}
function applyAccent(color){
 color=(color||'').toLowerCase();
 if(!ACCENT_GRADIENTS[color])color='#9b7ff0';
 document.documentElement.style.setProperty('--amber',color);
 if(document.body)document.body.dataset.accent=ACCENT_GRADIENTS[color][0];
 const url=drawIcon(color);
 document.querySelectorAll('link[rel="apple-touch-icon"],link[rel="icon"]')
  .forEach(l=>l.href=url)}
function setAccent(color){localStorage.setItem('accent',color);applyAccent(color);
 // Shared hint so the other *.userandom.ch login pages match.
 const domain=location.hostname.endsWith('userandom.ch')
  ?'; Domain=.userandom.ch':'';
 document.cookie='accent='+color+'; Path=/'+domain+
  '; SameSite=Lax; Max-Age=31536000'+(location.protocol==='https:'?'; Secure':'')}
// accent.js loads in <head>: body may not exist yet, so paint the
// data-accent as soon as it does. The server injects the account
// accent as --amber at the end of <head>; prefer it over the hint.
applyAccent(accent());
document.addEventListener('DOMContentLoaded',()=>{
 const injected=getComputedStyle(document.documentElement)
  .getPropertyValue('--amber').trim().toLowerCase();
 applyAccent(ACCENT_GRADIENTS[injected]?injected:accent())});
