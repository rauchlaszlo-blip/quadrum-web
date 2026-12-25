(() => {
  const breakpoint = matchMedia('(max-width:767px)');
  const de = document.documentElement.lang === 'de';
  const page = document.documentElement;
  const root = document.createElement('div');
  root.id = 'qm';
  root.append(document.getElementById('mobile-layout').content.cloneNode(true));
  document.body.prepend(root);
  const find = selector => root.querySelector(selector);
  const names = de ? ['Landhausdielen','Chevron','Tafelparkett'] : ['Svédpadló','Chevron','Táblaparketta'];
  const photos = ['referencia-svedpadlo.jpg','hero-selected.webp','sopron-utana.jpg',
    'gallery/svedpadlo-02.webp','referencia-chevron-vilagos.jpg','geometrikus-selected.webp'].map(p=>'/images/'+p);
  const text = de ? [
    'Lange, parallel verlegte Dielen mit natürlicher Maserung. Auch in Sondermaßen erhältlich.',
    'Schräg geschnittene Stäbe bilden ein gleichmäßiges V-Muster.',
    'Geometrische Motive oder individuelle Muster nach Ihrer Zeichnung.'
  ] : [
    'Hosszú, párhuzamos szálak, természetes faerezet. Egyedi méretben is kérhető.',
    'A ferdén vágott elemek szabályos V alakban találkoznak.',
    'Geometrikus motívumok vagy saját rajz alapján készített minták.'
  ];
  const form=find('#request'), kind=find('#kind'), dialog=find('dialog'), dock=find('#dock');
  const more=find('.more'), first=find('#first'), photo=find('#photo');
  let current=0, loaded=false;
  function show(index) {
    current=(index+3)%3;
    photo.src=photos[current];
    photo.alt=find('#titlePic').textContent=names[current];
    find('#count').textContent='0'+(current+1)+' / 03';
  }
  function quote(index) {
    if(index!=null) kind.selectedIndex=index+1;
    form.scrollIntoView();
    if(typeof window.clarity==='function') window.clarity('event','erdekel_kattintas');
  }
  function preview(i) {
    find('#heading').textContent=names[i];
    find('#big').src=photos[i];
    find('#big').alt=names[i];
    find('#desc').textContent=text[i];
    find('#choose').textContent=de?'Für diesen Boden anfragen':'Erre kérek ajánlatot';
    find('#choose').onclick=()=>{dialog.close();quote(i)};
    dialog.showModal();
  }
  root.querySelectorAll('.lang button').forEach((button,i)=>{
    const lang=['hu','de','en'][i];
    if(lang===document.documentElement.lang) button.className='active';
    else button.onclick=()=>location.assign((lang==='hu'?'/':'/'+lang+'/')+location.search);
  });
  find('#zoom').onclick=()=>preview(current);
  find('.arrows button').onclick=()=>show(current-1);
  find('.arrows button:last-child').onclick=()=>show(current+1);
  find('dialog .row button').onclick=()=>dialog.close();
  first.onclick=find('#dock button').onclick=()=>quote();
  find('.link').onclick=()=>find('#products').scrollIntoView();
  function expand(enabled){
    page.classList.toggle('qmore',enabled);
    more.setAttribute('aria-expanded',String(enabled));
    more.textContent=enabled?(de?'Details schließen ↑':'Részletek bezárása ↑'):
      (de?'Alle Produktdetails und Referenzen ↓':'Minden termék, műszaki adat és referencia ↓');
  }
  more.onclick=()=>{expand(!page.classList.contains('qmore'));more.scrollIntoView()};
  const anchor=de?'#angebot':'#ajanlat';
  function jump(){
    if(!breakpoint.matches || !location.hash) return;
    if(location.hash===anchor) return form.scrollIntoView();
    const target=document.getElementById(location.hash.slice(1));
    if(target && target.closest('body > main')) {expand(true);target.scrollIntoView()}
  }
  window.addEventListener('hashchange',jump);
  document.querySelectorAll('body > main a[href="'+anchor+'"]').forEach(a=>a.addEventListener('click',e=>{
    if(breakpoint.matches){e.preventDefault();quote()}
  }));
  function update(){
    if(!breakpoint.matches) return;
    dock.hidden=first.getBoundingClientRect().bottom>0 || form.getBoundingClientRect().top<innerHeight*0.55;
  }
  function layout(){
    const banner=document.querySelector('.consent-banner'); if(banner){if(breakpoint.matches) find('main').after(banner);else document.body.append(banner)}
    if(!breakpoint.matches){if(dialog.open) dialog.close();return}
    if(!loaded){
      names.forEach((v,i)=>{
        kind.add(new Option(v));
        const button=document.createElement('button'), img=new Image();
        img.src=photos[i+3];img.alt='';
        button.append(img,v);
        button.onclick=()=>preview(i);
        find('#tiles').append(button);
      });
      show(0);
      loaded=true;
      page.classList.add('qmobile');
    }
    update();
    requestAnimationFrame(jump);
  }
  breakpoint.addEventListener('change',layout);
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  layout();
})();
