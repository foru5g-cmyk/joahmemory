// joa-mod joathemecustom 1 1.0.1
(() => {
  'use strict';
  const ID='joathemecustom', KEY='x'+ID, ATTR='data-joathemecustom';
  // This file is loaded by Joamemory, not by a userscript manager.
  const EMOJI_PRESETS = [
    ['mermaid','인어의 보석함','🫧 🐚 🪸 🦪'],
    ['moon','달빛 우주','🌙 🪐 ✨ 🌌'],
    ['cherry','블랙 체리','🍒 🎀 🖤 🥀'],
    ['forest','비밀의 숲','🌿 🍄 🦋 🍀'],
    ['gothic','고딕 로맨스','🕯️ 🗝️ 🥀 💌'],
    ['sheep','꿈꾸는 양','🐑 ☁️ ⭐ 💤']
  ];
  const DEFAULT = { enabled: false, color: '#0E2025', brightness: 210, opacity: 22, emojiSize: 100,
    emojiMode:'original', customEmoji:'🌙 ✨', emojiGap:70, emojiLayout:'diagonal' };
  const emojiModes = ['original','hidden','custom',...EMOJI_PRESETS.map(p=>p[0])];
  const layouts = ['grid','random','diagonal'];
  // Keep full grapheme sequences (ZWJ, flags, variation selectors, keycaps).
  // Fallback works on browsers without Intl.Segmenter.
  const emojiToken = /(?:[0-9#*]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:[\u{E0020}-\u{E007E}]+\u{E007F})?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*)/gu;
  function parseEmoji(value) {
    if (typeof value!=='string' || value.length>256) return null;
    const compact=value.replace(/[\s,，]+/gu,'');
    const list=compact.match(emojiToken)||[];
    return list.length>=1 && list.length<=12 && list.join('')===compact ? list : null;
  }
  function selectedEmoji(){
    return config.emojiMode==='custom' ? parseEmoji(config.customEmoji) || parseEmoji(DEFAULT.customEmoji) :
      (EMOJI_PRESETS.find(p=>p[0]===config.emojiMode)?.[2] || '').split(' ').filter(Boolean);
  }
  const PRESETS = [
    ['심해의 밤', '#0E2025'], ['자정의 바다', '#101B26'],
    ['블랙 사파이어', '#101729'], ['밤바다의 진주', '#111D29'],
    ['블랙 플럼', '#201526'], ['블랙 체리', '#25151D'],
    ['기본 차콜', '#2C2E37'], ['검푸른 안개', '#161E26'],
    ['인어의 보석함','#40565C'], ['달빛 우주','#252333'],
    ['체리 벨벳','#352129'], ['비밀의 숲','#26362C'],
    ['고딕 로맨스','#30262D'], ['꿈꾸는 양','#302D3B'],
    ['딥 블랙 체리','#251319'], ['자정의 블루베리','#121522'],
    ['푸른 흑연','#151D25'], ['블랙 오로라','#0D1C20'],
    ['인디고 나이트','#101425'], ['보랏빛 새벽','#211C30'],
    ['차콜 블랙','#151515']
  ];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i+2), 16));
  const hex = a => '#' + a.map(x => Math.round(x).toString(16).padStart(2,'0')).join('').toUpperCase();
  const mix = (a,b,k) => hex(rgb(a).map((v,i) => v*(1-k)+rgb(b)[i]*k));
  const normalize = v => {
    const s = String(v || '').trim().replace(/^#/, '').toUpperCase();
    if (/^[0-9A-F]{3}$/.test(s)) return '#' + s.split('').map(c=>c+c).join('');
    return /^[0-9A-F]{6}$/.test(s) ? '#' + s : null;
  };
  // Contrast is advisory only; the original Joamemory black-preset detection stays unchanged.
  const luminance = h => rgb(h).map(v => v/255).map(v => v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const contrast = (a,b) => {
    const x=luminance(a), y=luminance(b);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  };
  const bounded = (v,lo,hi,fallback) => typeof v === "number" && Number.isFinite(v) ? Math.max(lo,Math.min(hi,Math.round(v))) : fallback;
  function validated(saved){
    const result={...DEFAULT};
    if(!saved || typeof saved!=='object')return result;
    const c=normalize(saved.color);
    if(c)result.color=c;
    if(typeof saved.enabled==='boolean')result.enabled=saved.enabled;
    result.brightness=bounded(saved.brightness,150,255,DEFAULT.brightness);
    result.opacity=bounded(saved.opacity,0,50,DEFAULT.opacity);
    result.emojiSize=bounded(saved.emojiSize,40,150,DEFAULT.emojiSize);
    result.emojiGap=bounded(saved.emojiGap,45,110,DEFAULT.emojiGap);
    if(emojiModes.includes(saved.emojiMode))result.emojiMode=saved.emojiMode;
    const custom=parseEmoji(saved.customEmoji);
    if(custom)result.customEmoji=custom.join(' ');
    if(saved.back && typeof saved.back==='object')result.back={thOn:String(saved.back.thOn||''),thSkin:String(saved.back.thSkin||''),thEmoC:String(saved.back.thEmoC||'')};
    if(layouts.includes(saved.emojiLayout))result.emojiLayout=saved.emojiLayout;
    return result;
  }
  let config={...DEFAULT}, tab='color', running=false, generation=0, stop=null, headObserver=null, frame=0, poll=0;
  let saveChain=Promise.resolve(), saveNotice='';
  const save=()=>{
    const value=JSON.stringify(config), gen=generation;
    saveChain=saveChain.catch(()=>{}).then(async()=>{
      if(!running || gen!==generation)return;
      try { await setValue(KEY,value); saveNotice=''; }
      catch (_) { saveNotice='설정을 저장하지 못했어요. 다시 시도해 주세요.'; }
      const el=panel()?.querySelector('[data-jtc-save]');
      if(el)el.textContent=saveNotice;
    });
    return saveChain;
  };
  const isRoom = () => /^(?:\/stories\/[^/]+\/episodes\/[^/]+|\/characters\/[^/]+\/chats\/[^/]+|\/u\/[^/]+\/c\/[^/]+)(?:\/|$)/.test(location.pathname);

  const AI = ':is([class~="rounded-[4px_20px_20px_20px]"],[class~="rounded-[0px_10px_10px_10px]"],.break-all.rounded-none)';
  const ME = '[class~="rounded-[20px_20px_4px_20px]"]';
  const prefix = ':root:root:root[' + ATTR + '] body ';
  const style = document.createElement('style');
  style.id = 'joathemecustom-style';

  // Read only the public stylesheet Joamemory creates for its emoji theme.
  // No access to another userscript's private storage, API, messages or functions.
  const emojiCSS = s => s && s!==style && s.id!=='pml-style' && /background-size:\s*300px\s+330px\s*!important/i.test(s.textContent) &&
    /background-image:\s*url\(["']?data:image\/svg\+xml;base64,/i.test(s.textContent);
  let source = null, sourceObserver = null;
  let currentCSS = '', active = false, refreshTimer = 0;
  const findSource = () => {
    const found = Array.from(document.querySelectorAll('style')).find(emojiCSS) || null;
    if (found === source) return;
    if (sourceObserver) sourceObserver.disconnect();
    sourceObserver=null;
    source = found;
    if (source) {
      sourceObserver = new MutationObserver(schedule);
      sourceObserver.observe(source, {childList:true, characterData:true, subtree:true, attributes:true, attributeFilter:['media','disabled']});
    }
  };
  const isEmoji = () => !!(source && source.isConnected && emojiCSS(source) && !source.disabled &&
    (!source.media || source.media === 'all' || matchMedia(source.media).matches));
  const isBlack = () => isEmoji() && /background-color:\s*#2c2e37\s*!important/i.test(source.textContent);
  const getPen = () => {
    const rule = source?.textContent.match(/::highlight\(jm-pen\)\s*\{([^}]+)\}/i);
    return normalize(rule?.[1].match(/background-color\s*:\s*(?:color-mix\(in srgb,\s*)?(#[0-9a-f]{6})/i)?.[1]);
  };
  const svgURL = svg => 'url("data:image/svg+xml;base64,'+btoa(Array.from(new TextEncoder().encode(svg),b=>String.fromCharCode(b)).join(''))+'")';
  const xmlText = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  let imageCacheKey='', imageCache='';
  function emojiImage() {
    if(config.emojiMode==='hidden')return 'none';
    if(config.emojiMode!=='original'){
      const list=selectedEmoji();
      const key=JSON.stringify([config.emojiMode,list,config.emojiGap,config.emojiLayout,config.emojiSize,config.opacity]);
      if(key===imageCacheKey)return imageCache;
      const gap=config.emojiGap, tile=gap*4, font=23*config.emojiSize/100;
      // Stable positions: no reshuffling when chat streams, sliders move or page refreshes.
      const rand=(i,n)=>((Math.imul(i+1,2654435761)^Math.imul(n+17,2246822519))>>>0)%1000/1000;
      let glyphs='';
      for(let i=0;i<16;i++){
        const row=Math.floor(i/4), col=i%4;
        let x=(col+.5)*gap, y=(row+.5)*gap, angle=0;
        if(config.emojiLayout==='diagonal'){
          x+=(row%2===0?-1:1)*gap*.17; angle=i%2?-13:13;
        }else if(config.emojiLayout==='random'){
          x+=(rand(i,1)-.5)*gap*.20; y+=(rand(i,2)-.5)*gap*.20;
          angle=Math.round((rand(i,3)-.5)*46);
        }
        // Permute the 16 cells so every chosen emoji appears, even in random mode.
        const index=(config.emojiLayout==='random' ? (i*7+3)%16 : i)%list.length;
        // Center text within the cell with an alphabetic baseline fallback for Safari SVG.
        const baseline=y+font*.34;
        glyphs+='<text x="'+x+'" y="'+baseline+'" text-anchor="middle" font-size="'+font+'" transform="rotate('+angle+' '+x+' '+y+')">'+xmlText(list[index])+'</text>';
      }
      imageCache=svgURL('<svg xmlns="http://www.w3.org/2000/svg" width="'+tile+'" height="'+tile+'" viewBox="0 0 '+tile+' '+tile+'"><g opacity="'+config.opacity/100+'" font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">'+glyphs+'</g></svg>');
      imageCacheKey=key;
      return imageCache;
    }
    return originalEmojiImage();
  }
  function originalEmojiImage() {
    const raw = source?.textContent.match(/background-image:\s*url\(["']?data:image\/svg\+xml;base64,([A-Za-z0-9+/=]+)["']?\)/i)?.[1];
    if (!raw) return '';
    const key=JSON.stringify(['original',raw,config.opacity,config.emojiSize]);
    if(key===imageCacheKey)return imageCache;
    try {
      const svg = new TextDecoder().decode(Uint8Array.from(atob(raw), c=>c.charCodeAt(0)));
      const doc = new DOMParser().parseFromString(svg,'image/svg+xml');
      if (doc.documentElement.localName !== 'svg' || doc.querySelector('parsererror')) return '';
      const group=doc.querySelector('g'); if (!group) return '';
      group.setAttribute('opacity',String(config.opacity/100));
      for (const el of group.querySelectorAll('text[font-size]')) {
        const n=Number(el.getAttribute('font-size')); if(Number.isFinite(n)) el.setAttribute('font-size',String(n*config.emojiSize/100));
      }
      imageCache=svgURL(new XMLSerializer().serializeToString(doc));
      imageCacheKey=key;
      return imageCache;
    } catch (_) { return ''; }
  }
  function makeCSS(bg, pen) {
    const surface = mix(bg,'#FFFFFF',.075);
    const border = mix(bg,'#FFFFFF',.15);
    const head = mix(bg,'#FFFFFF',.055);
    const a = prefix + AI, m = prefix + ME;
    const md = a + ' .wrtn-markdown';
    const fg = hex([config.brightness,config.brightness,config.brightness]);
    const image = emojiImage();
    // Only prose and emphasis; do not recolor name pills, overlays, code or controls.
    const prose = [md+' > p',md+' > p em',md+' > p em *',md+' > p > span:not([class]):not([style])',md+' :is(li,blockquote)'].map(x=>x+':not([data-jmnm]):not([data-jmnm] *):not(.jm-nm-l *):not(.jm-pen-l *):not(.jm-mask-l *):not(pre *):not(code *)').join(',');
    // Override only our scoped background and optional emoji pattern; leave Joamemory source untouched.
    // Names, masks, fonts, layout, and custom user colors stay under Joamemory control.
    return [
      prose+'{color:'+fg+'!important}',
      image ? a+'{background-image:'+image+'!important'+(config.emojiMode!=='original'&&config.emojiMode!=='hidden'?';background-size:'+config.emojiGap*4+'px '+config.emojiGap*4+'px!important;background-repeat:repeat!important':'')+'}' : '',
      prefix+'div.flex-col.gap-2.relative.w-full.items-start:has('+AI+')::before{'+
        (config.emojiMode==='hidden'?'content:none!important;opacity:0!important':
          (config.emojiMode!=='original'?'content:'+JSON.stringify(selectedEmoji().slice(0,3).join(' '))+'!important;':'')+
          'opacity:'+Math.min(1,config.opacity/22*.9)+'!important;font-size:'+13*config.emojiSize/100+'px!important')+'}',
      a+'{background-color:'+bg+'!important;border-color:'+border+'!important}',
      m+'{background-color:'+surface+'!important;border-color:'+border+'!important}',
      md+'>p:first-child:not(:only-child){background-color:'+head+'!important;border-color:'+border+'!important}',
      md+' :is(blockquote,table,pre){background-color:'+head+'!important;border-color:'+border+'!important}',
      md+' :not(pre)>code{background-color:'+surface+'!important}',
      md+' :is(hr,th,td){border-color:'+border+'!important}',
      md+' th{background-color:'+surface+'!important}',
      md+' .wrtn-codeblock>div:first-child{background-color:'+surface+'!important;border-color:'+border+'!important}',
      md+' .wrtn-codeblock pre{background-color:'+head+'!important;border-color:'+border+'!important}',
      a+' .rounded-lg:has(.ProseMirror),'+m+' .rounded-lg:has(.ProseMirror){background-color:'+head+'!important}',
      prefix+'[data-message-group-id] .memo-turn-badge{background-color:'+surface+'!important}',
      // Chromium native highlights. iOS keeps Joamemory's own screen-blend overlay.
      pen ? 'html['+ATTR+']::highlight(jm-pen),'+a+' ::highlight(jm-pen){background-color:'+pen+'4D!important;color:'+mix('#FFFFFF',pen,.55)+'!important}' : ''
    ].join('\n');
  }

  const BLACK={thOn:'on',thSkin:'emoji',thEmoC:'#2C2E37'};
  const putTheme=async o=>{for(const k in o)await setValue(k,o[k]);await themeLoad();};
  async function goBlack(){
    if(isBlack())return;
    const back={};for(const k in BLACK)back[k]=String(await getValue(k,'')||'');
    config.back=back;await putTheme(BLACK);
  }
  async function goBack(back){
    if(!back)return;
    for(const k in BLACK)if(String(await getValue(k,''))!==BLACK[k])return;
    await putTheme(back);
  }

  const panel=()=>root.querySelector('[data-jtc-page]');
  const ownPattern=()=>config.emojiMode!=='original'&&config.emojiMode!=='hidden';
  const fg=()=>hex(Array(3).fill(config.brightness));
  const isStandaloneActive=()=>document.documentElement.hasAttribute('data-pocket-moonlight');
  function statusText(){
    if(isStandaloneActive())return '기존 독립 확프를 먼저 꺼 주세요. 중복 적용을 방지하고 있어요.';
    if(!config.enabled)return '꺼짐 · 조아메모리 원래 테마 사용 중';
    if(!isRoom())return '채팅방에서 적용돼요.';
    if(!isBlack())return '다른 테마를 쓰는 중이에요. 켜기를 다시 누르면 검정색으로 바꿔요.';
    return '적용 중 · 배경, 글씨, 이모지 조절 가능';
  }
  function updatePreview(){
    const p=panel();
    if(!p)return;
    const sample=p.querySelector('[data-jtc-preview]');
    if(sample){
      const image=emojiImage()||'none';
      sample.style.backgroundColor=config.color;
      sample.style.color=fg();
      sample.style.backgroundImage=image;
      sample.style.backgroundSize=ownPattern()?config.emojiGap*4+'px '+config.emojiGap*4+'px':'300px 330px';
    }
    const cnt=p.querySelector('[data-jtc-contrast]');
    const ratio=contrast(fg(),config.color);
    if(cnt){
      cnt.textContent='본문 명암비 '+ratio.toFixed(2)+':1 · '+(ratio<4.5?'가독성이 낮을 수 있어요 (적용 가능)':'일반 본문 권장 기준 충족');
      cnt.style.color=ratio<4.5?'#D69D54':'';
    }
    const status=p.querySelector('[data-jtc-status]');
    if(status&&status.textContent!==statusText())status.textContent=statusText();
    for(const k of ['brightness','opacity','emojiSize','emojiGap']){
      const v=p.querySelector('[data-jtc-value="'+k+'"]');
      if(v)v.textContent=rangeLabel(k);
    }
    const saveEl=p.querySelector('[data-jtc-save]');
    if(saveEl)saveEl.textContent=saveNotice;
  }
  function refresh(){
    if(!running)return;
    if(!source || !source.isConnected || !emojiCSS(source))findSource();
    const next=!!(config.enabled && isRoom() && isBlack() && !isStandaloneActive());
    const css=next?makeCSS(config.color,getPen()):'';
    if(active!==next || currentCSS!==css){
      active=next;currentCSS=css;
      style.textContent=css;
      document.documentElement.toggleAttribute(ATTR,next);
      clearTimeout(refreshTimer);
      refreshTimer=setTimeout(()=>{
        refreshTimer=0;
        if(running)window.dispatchEvent(new Event('resize'));
      },80);
    }
    updatePreview();
  }
  function schedule(){
    if(!running||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      if(!running)return;
      findSource();refresh();
    });
  }
  function release(){
    running=false;
    generation++;
    stop?.abort(); stop=null;
    sourceObserver?.disconnect();sourceObserver=null;source=null;
    headObserver?.disconnect();headObserver=null;
    clearInterval(poll);poll=0;
    if(frame)cancelAnimationFrame(frame);frame=0;
    clearTimeout(refreshTimer);refreshTimer=0;
    const wasActive=active;
    active=false;currentCSS='';style.textContent='';style.remove();
    document.documentElement.removeAttribute(ATTR);
    imageCacheKey='';imageCache='';
    if(wasActive)window.dispatchEvent(new Event('resize'));
  }

  const rangeSpec={
    brightness:[150,255,1,'본문 글씨 밝기'],
    opacity:[0,50,1,'이모지 투명도'],
    emojiSize:[40,150,5,'이모지 크기'],
    emojiGap:[45,110,1,'이모지 간격']
  };
  const rangeLabel=k=>k==='emojiGap'?config[k]+' px':(k==='brightness'?Math.round(config[k]/255*100):config[k])+'%';
  const btn=(action,arg,label,on=false,extra='')=>
    '<button type="button" class="mpill" data-act="md:'+ID+':'+esc(action)+'" data-arg="'+esc(String(arg))+'" aria-pressed="'+String(on)+'" '+extra+'>'+esc(label)+'</button>';
  const range=(k,disabled=false)=>{
    const [min,max,step,label]=rangeSpec[k];
    return '<label style="display:block;margin:12px 0 4px"><span style="display:flex;justify-content:space-between;gap:8px"><b>'+esc(label)+'</b><output data-jtc-value="'+k+'">'+esc(rangeLabel(k))+'</output></span><input aria-label="'+esc(label)+'" type="range" data-'+ID+'="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+config[k]+'" style="width:100%;margin:7px 0" '+(disabled?'disabled':'')+'></label>';
  };
  const grid='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0';
  function colorPane(){
    return '<div class="mrow" style="gap:6px;flex-wrap:wrap">'+
      '<input type="color" aria-label="배경색 고르기" data-'+ID+'="color" value="'+config.color+'" style="width:44px;height:36px;padding:2px;flex:none">'+
      '<input type="text" aria-label="HEX 배경색" data-jtc-hex value="'+config.color.slice(1)+'" maxlength="7" autocomplete="off" spellcheck="false" style="flex:1;min-width:72px;font-size:16px;text-transform:uppercase">'+btn('hex','','적용')+'</div>'+
      '<div style="'+grid+'">'+PRESETS.map(([name,color])=>'<button type="button" class="mpill" data-act="md:'+ID+':color" data-arg="'+color+'" aria-pressed="'+(color===config.color)+'" style="display:flex;align-items:center;justify-content:flex-start;gap:6px;min-width:0;padding:7px 5px"><span style="width:18px;height:18px;flex:none;border:1px solid #808080;border-radius:5px;background:'+color+'"></span><span style="font-size:12px;white-space:normal">'+esc(name)+'</span></button>').join('')+'</div>'+
      range('brightness')+btn('resetBrightness','','글씨 밝기 초기화');
  }
  function emojiPane(){
    const hidden=config.emojiMode==='hidden', own=ownPattern();
    return '<div class="mpills" style="justify-content:flex-start;gap:6px">'+btn('emoji','original','조아 기본',config.emojiMode==='original')+btn('emoji','hidden','이모지 숨기기',hidden)+'</div>'+
      '<div style="'+grid+'">'+EMOJI_PRESETS.map(([id,name,list])=>'<button type="button" class="mpill" data-act="md:'+ID+':emoji" data-arg="'+id+'" aria-pressed="'+(config.emojiMode===id)+'" style="display:grid;place-items:center;gap:5px;min-width:0;padding:8px 4px"><span style="font-size:18px">'+esc(list)+'</span><span style="font-size:12px;white-space:normal">'+esc(name)+'</span></button>').join('')+'</div>'+
      '<div style="margin:8px 0 5px;font-size:12px">직접 조합 · 이모지 1~12개</div><div class="mrow" style="gap:6px"><input aria-label="나만의 이모지" type="text" data-jtc-custom value="'+esc(config.customEmoji)+'" maxlength="256" autocomplete="off" spellcheck="false" style="flex:1;min-width:0;font-size:16px">'+btn('custom','','적용',config.emojiMode==='custom')+'</div>'+
      range('opacity',hidden)+range('emojiSize',hidden)+range('emojiGap',!own)+
      '<label class="mrow" style="margin:8px 0"><b style="flex:1">배치 방식</b><select data-'+ID+'="emojiLayout" aria-label="이모지 배치" '+(!own?'disabled':'')+'>'+[['grid','규칙적'],['random','랜덤'],['diagonal','대각선']].map(([v,n])=>'<option value="'+v+'" '+(config.emojiLayout===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
      (!own?'<small style="display:block;margin:8px 0">간격과 배치 방식은 자체 이모지 패턴에 적용돼요.</small>':'')+
      btn('resetEmoji','','이모지 설정 초기화');
  }
  function page(){
    const image=emojiImage()||'none', size=ownPattern()?config.emojiGap*4+'px '+config.emojiGap*4+'px':'300px 330px';
    const ratio=contrast(fg(),config.color);
    return '<div class="pg" data-jtc-page><div class="pg-card">'+
      '<div class="mrow" style="gap:8px;flex-wrap:wrap"><b style="flex:1">조아 테마 커스텀🌙</b><div class="mpills">'+btn('on','1','켜기',config.enabled)+btn('on','0','끄기',!config.enabled)+'</div></div>'+
      '<div data-jtc-status role="status" style="font-size:12px;margin:8px 0">'+esc(statusText())+'</div>'+
      '<div data-jtc-preview style="background-color:'+config.color+';background-image:'+esc(image)+';background-size:'+size+';background-repeat:repeat;background-position:center;color:'+fg()+';border:1px solid #777;border-radius:10px;padding:14px;font-size:14px;line-height:1.7">달빛 아래, 우리의 이야기 ✦</div>'+
      '<div data-jtc-contrast style="font-size:11px;margin:7px 0;'+(ratio<4.5?'color:#D69D54':'')+'">본문 명암비 '+ratio.toFixed(2)+':1 · '+(ratio<4.5?'가독성이 낮을 수 있어요 (적용 가능)':'일반 본문 권장 기준 충족')+'</div>'+
      '<div class="mpills" style="display:flex;gap:6px;margin:12px 0">'+btn('tab','color','🎨 색상',tab==='color','style="flex:1"')+btn('tab','emoji','✨ 이모지',tab==='emoji','style="flex:1"')+'</div>'+
      (tab==='color'?colorPane():emojiPane())+
      '<p data-jtc-error role="status" style="font-size:12px;color:#E78691;margin:7px 0" hidden></p>'+
      '<p data-jtc-save role="status" style="font-size:12px;color:#E78691">'+esc(saveNotice)+'</p>'+
      '<div style="margin-top:10px">'+btn('on','0','조아메모리 원래 화면으로',!config.enabled,'style="width:100%"')+'</div></div></div>';
  }
  function error(message){
    const el=panel()?.querySelector('[data-jtc-error]');
    if(el){el.textContent=message;el.hidden=!message;}
  }
  function chooseColor(value){
    const c=normalize(value);
    if(!c){error('3자리 또는 6자리 HEX 색상 코드를 입력해 주세요.');return false;}
    config.color=c;return true;
  }
  function chooseCustom(value){
    const list=parseEmoji(value);
    if(!list){error('이모지만 1~12개 입력해 주세요.');return false;}
    config.customEmoji=list.join(' ');config.emojiMode='custom';return true;
  }
  function input(e){
    const p=panel(), el=e.target, k=el?.dataset?.[ID];
    if(!running||!p||!p.contains(el)||!k)return;
    if(Object.hasOwn(rangeSpec,k)){
      const [min,max]=rangeSpec[k];
      config[k]=bounded(Number(el.value),min,max,config[k]);
    } else if(k==='color'){
      const c=normalize(el.value);if(!c)return;
      config.color=c;
      const h=p.querySelector('[data-jtc-hex]');if(h)h.value=c.slice(1);
      for(const b of p.querySelectorAll('[data-act="md:'+ID+':color"]'))b.setAttribute('aria-pressed',String(b.dataset.arg===c));
    } else if(k==='emojiLayout' && layouts.includes(el.value))config.emojiLayout=el.value;
    else return;
    error('');refresh();
  }
  async function act(a,v,el,keep){
    if(!running)return;
    if(a==='tab'){
      if(v!=='color'&&v!=='emoji')return;
      tab=v;keep(render);return;
    }
    if(a==='on'){if(v!=='0'&&v!=='1')return;
      config.enabled=v==='1';
      if(config.enabled)await goBlack();
      else{const back=config.back;delete config.back;await goBack(back);}
      findSource();
    }
    else if(a==='hex'){if(!chooseColor(panel()?.querySelector('[data-jtc-hex]')?.value))return;}
    else if(a==='color'){if(!chooseColor(v))return;}
    else if(a==='emoji'){if(!emojiModes.includes(v)||v==='custom')return;config.emojiMode=v;}
    else if(a==='custom'){if(!chooseCustom(panel()?.querySelector('[data-jtc-custom]')?.value))return;}
    else if(a==='resetBrightness')config.brightness=DEFAULT.brightness;
    else if(a==='resetEmoji'){
      for(const k of ['opacity','emojiSize','emojiGap','emojiMode','customEmoji','emojiLayout'])config[k]=DEFAULT[k];
    }else return;
    error('');refresh();keep(render);await save();
  }
  MODS[ID]={
    name:'조아 테마 커스텀🌙', ic:'🌙', by:'랙시',
    news:'켜면 조아 테마가 자동으로 검정색으로 바뀌고, 끄면 쓰던 테마로 돌아와요',
    async init(){
      release();const gen=generation;
      let restored={...DEFAULT};
      try{restored=validated(JSON.parse(String(await getValue(KEY,''))||'{}'));}catch(_){}
      if(gen!==generation)return;
      config=restored;running=true;tab='color';saveNotice='';
      document.documentElement.appendChild(style);
      stop=new AbortController();
      const options={signal:stop.signal};
      root.addEventListener('input',input,options);
      root.addEventListener('change',e=>{
        const p=panel(), el=e.target, k=el?.dataset?.[ID];
        if(!running||!p||!p.contains(el)||!(Object.hasOwn(rangeSpec,k)||k==='color'||k==='emojiLayout'))return;
        input(e);void save();
      },options);
      // Observe style changes only, not conversation content.
      headObserver=new MutationObserver(schedule);
      if(document.head)headObserver.observe(document.head,{childList:true});
      headObserver.observe(document.documentElement,{childList:true,attributes:true,attributeFilter:['data-pocket-moonlight']});
      window.addEventListener('popstate',schedule,options);
      window.addEventListener('pageshow',schedule,options);
      poll=setInterval(()=>{if(running){findSource();refresh();}},1000);
      findSource();refresh();
    },
    drop(){
      const back=config.back;release();
      if(back)Promise.resolve(getValue('xcode:'+ID,'')).then(c=>{if(!c)return goBack(back);}).catch(()=>{});
    },
    page,
    act
  };
})();
