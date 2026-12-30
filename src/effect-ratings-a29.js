/* Discovery priority based on use and input requirements, independent of render settings. */
const A29_GRADES=[
  {id:'A',label:'常用',hint:'适用面广，容易作为起点或叠加到现有画面。'},
  {id:'B',label:'专项',hint:'风格或用途明确，适合有明确设计意图时使用。'},
  {id:'C',label:'高门槛',hint:'用途较窄，或对素材、版式、文字和手工调整的要求较高。'}
];

const A29_COMMON=new Set([
  // Core editing and color
  'elpoint','elline','elrect','eltext','image','palettebar',
  'duotone','gradmap','meshgrad','selectivecolor','posterize','prussian','glow','splitink','colorveil','lightbeam','relight',
  // Print, drawing and repeatable image finishing
  'papergrain','printseal','monohalftone','overprint','halftone','cutout','woodcut','comicdot','cyanprint','lithogrit','screenink',
  'threshold','silhouette','pixel','channeloffset','lensblur','frostpanel','phosphorbloom',
  'linegraph','contour','archline','specimentag','speedlines','modulargrid','editgrid','brackets','geopanel',
  // Reusable framing, textures and type
  'printmarks','cropsequence','ruleset','tornedge','diecut','dissolve','fibermask','inkwear',
  'stencilrepeat','flowribbon','borderchain','typorhythm','sealtype','sanslevels','knifetype'
]);

const A29_CONDITIONAL=new Set([
  // Narrow print workflows and input-sensitive image mappings
  'iridescence','vibrating','serial','chromemetal','rgbplates','photomontage','lightprint','inktrap',
  'inkproof','reliefplates','inkoverlap','copieredge','contactshade','asciiart','ridgeline','pixelcollage',
  'codecblocks','alphabevel','reliefmesh','slitscan','photohex','creviceshade',
  // Diagram, composition and production studies
  'orthogonal','segmeter','routegrid','foldprint','signalplot','legend','dial','controlplate',
  'copyflow','spreadnotes','depthheadline','capturecard','ratioseries','iconstats','foldstaples',
  'forecrop','marklockup','marksafe','surfacecallout','datapost','easeframes',
  // Specialized form and lettering
  'patternzones','strokefamily','profilevase','fragmenttile','jointedfigure','weatherform','formmorph',
  'glyphgrid','plantplates','ambiguouscube','reliefknob','dropcap','codesheet','volumetype',
  'nestedglyph','modularletters','pathwords','fontcollision'
]);

const A29_TAB={id:'ratings',cn:'评级',en:'按使用优先级浏览'};
let a29Rating='all';

function a29Grade(key){
  if(A29_COMMON.has(key))return A29_GRADES[0];
  if(A29_CONDITIONAL.has(key))return A29_GRADES[2];
  return A29_GRADES[1];
}

function a29Mark(row,key){
  const {id,label,hint}=a29Grade(key);
  const mark=document.createElement('span');
  mark.className='a29-rating-mark';
  mark.textContent=id+' '+label;
  mark.title='评级 '+id+' · '+hint;
  row.querySelector('.pin').before(mark);
  row.dataset.rating=id;
}

function a29RatingNav(){
  let nav=$('#ratingFilters');
  if(!nav){
    nav=document.createElement('select');
    nav.id='ratingFilters';
    nav.setAttribute('aria-label','按评级筛选效果');
    const all={id:'all',label:'全部评级',hint:'按 A、B、C 分组显示效果。'};
    for(const {id,label,hint} of [all,...A29_GRADES]){
      const option=new Option(id==='all'?label:id+' '+label,id);
      option.title=hint;
      nav.add(option);
    }
    nav.value=a29Rating;
    nav.onchange=()=>{
      a29Rating=nav.value;
      nav.title=nav.selectedOptions[0].title;
      $('#cards').scrollTop=0;
      buildCards();
    };
    $('#picker .ptools .cap').after(nav);
  }
  nav.hidden=curCat.v!==A29_TAB.id;
  nav.title=nav.selectedOptions[0].title;
}

function a29RatingCards(add,section){
  const matches=FX_ORDER.filter(fxMatches);
  for(const grade of A29_GRADES){
    if(a29Rating!=='all'&&a29Rating!==grade.id)continue;
    const keys=matches.filter(key=>a29Grade(key)===grade);
    if(!keys.length)continue;
    section(grade.id+' · '+grade.label+'  '+keys.length,grade.hint);
    keys.sort((a,b)=>Number(pins.includes(b))-Number(pins.includes(a)));
    keys.forEach(add);
  }
}