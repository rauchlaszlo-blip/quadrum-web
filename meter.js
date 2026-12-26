(() => {
  const endpoint = 'https://meres.quadrumparkett.com/';
  const lang = document.documentElement.lang;
  const sent = new Set();
  let active = false;
  function enable() {
    if (active) return;
    active = true;
    const params = new URLSearchParams(location.search);
    const tagged = params.get('utm_source')?.toLowerCase() === 'chatgpt';
    const source = tagged && ['paid','cpc','paid_social'].includes(params.get('utm_medium')?.toLowerCase())
      ? 'paid' : tagged || /^https:\/\/(www\.)?chatgpt\.com\//i.test(document.referrer) ? 'chatgpt' : 'other';
    const device = matchMedia('(max-width:767px)').matches ? 'mobile' : 'desktop';
    function hit(event) {
      if (!active || sent.has(event) || document.visibilityState !== 'visible') return;
      sent.add(event);
      fetch(endpoint, {method:'POST', body:[lang,device,source,event].join('.'),
        credentials:'omit', referrerPolicy:'no-referrer', keepalive:true, redirect:'error'}).catch(()=>{});
    }
    let elapsed = 0, last;
    function tick() {
      const now = performance.now();
      if (last != null) elapsed += now-last;
      last = document.hidden ? null : now;
      hit('view');
      for (const s of [5,15,30]) if (elapsed >= s*1000) hit('sec'+s);
      if (elapsed >= 30000) clearInterval(timer);
    }
    const timer=setInterval(tick,500);
    tick();
    document.addEventListener('visibilitychange',tick);
    function depth() {
      const max = document.documentElement.scrollHeight-innerHeight;
      if (max>0) for(const n of [25,50,75,100]) if((scrollY+1)*100 >= n*max) hit('depth'+n);
    }
    addEventListener('scroll',depth,{passive:true});
    const forms = [...document.querySelectorAll('form.form')];
    if ('IntersectionObserver' in window) {
      const io=new IntersectionObserver(entries=>{
        for(const e of entries) if(e.isIntersecting && e.intersectionRatio>=0.15) {
          if(e.target.matches('form')) hit('quote');
          else hit(e.target.dataset.gallery);
        }
      },{threshold:0.15});
      [...forms,...document.querySelectorAll('[data-gallery]')].forEach(el=>io.observe(el));
    }
    for(const f of forms) {
      function start(e) {
        if(e.isTrusted && e.target.matches('input:not([type=hidden]):not([name^="_"]), textarea, select')) {
          hit('quote'); hit('start');
        }
      }
      f.addEventListener('input',start);
      f.addEventListener('change',start);
      f.addEventListener('submit',e=>{if(e.isTrusted)hit('submit')});
    }
    document.querySelectorAll('#qm #tiles button').forEach((el,i)=>{
      const key=['svedpadlo','chevron','tablaparketta'][i];
      if(key) el.addEventListener('click',()=>hit(key));
    });
    const photo=document.querySelector('#qm #photo');
    if(photo && 'IntersectionObserver' in window) {
      function product(){
        const r=photo.getBoundingClientRect();
        if(r.height && r.top<innerHeight && r.bottom>0){
          const key=['svedpadlo','chevron','tablaparketta'][Number(document.querySelector('#qm #count').textContent.slice(0,2))-1];
          if(key) hit(key);
        }
      }
      new IntersectionObserver(product).observe(photo);
      photo.addEventListener('load',product);
    }
    document.addEventListener('click',e=>{
      const a=e.target.closest('a');
      if(!a)return;
      for(const [prefix,key] of [['tel:','phone'],['mailto:','email'],['https://wa.me/','whatsapp'],['https://m.me/','messenger']])
        if(a.href.startsWith(prefix))hit(key);
    },true);
  }
  window.addEventListener('quadrum-consent',e=>{
    if(e.detail==='accepted')enable();else active=false;
  });
  document.addEventListener('DOMContentLoaded',()=>{
    try { if(localStorage.getItem('quadrum_clarity_consent')==='accepted' &&
      localStorage.getItem('quadrum_meter_v1')==='accepted') enable(); } catch {}
  });
})();
