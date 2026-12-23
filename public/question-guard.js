// Applied before the analytics request and re-applied by the service.
// Best-effort masking is no substitute for the visitor's own review.
window.ktCleanQuestion = function(q){
  if(typeof q!=='string'||q.length>600)return '';
  const s=q.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
  if(/(?:\b(?:password|passcode|api[_ -]?key|private[_ -]?key|access[_ -]?token|secret|mot de passe)\s*(?:[:=]|is\b|est\b)|\bBearer\s+\S+|-----BEGIN|(?:gsk_|sk-|ghp_|AKIA|eyJ)[a-zA-Z0-9_-]{9,})/i.test(s))return '';
  return s.replace(/(?:https?:\/\/|www\.)[^\s]+/gi,'[link]')
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g,'[email]')
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g,'[address]')
    .replace(/(?:\+?\d[\s().-]*){7,}\d/g,'[number]')
    .replace(/\b[A-Za-z0-9_-]{35,}\b/g,'[redacted]').slice(0,600);
}

