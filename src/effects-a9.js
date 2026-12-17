/* A9: procedural treatments from the local form index. */
function a9Range(k, lb, d, min, max, st) {
  return { k, lb, d, min, max, st, t: 'range' };
}

function fxBokashi(ctx, w, h, p) {
  const angle = p.angle * Math.PI / 180;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  // Project all four corners onto the gradient axis, regardless of aspect ratio.
  const span = (Math.abs(dx) * w + Math.abs(dy) * h) / 2;
  const gradient = ctx.createLinearGradient(
    w / 2 - dx * span, h / 2 - dy * span,
    w / 2 + dx * span, h / 2 + dy * span
  );
  const [r, g, b] = hex2rgb(p.ink);
  const pigment = 'rgba(' + [r, g, b, p.density].join(',') + ')';
  gradient.addColorStop(0, pigment);
  gradient.addColorStop(p.edge, pigment);
  gradient.addColorStop(Math.min(1, p.edge + p.fade), 'rgba(' + [r, g, b, 0].join(',') + ')');
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function fxDieCut(ctx, w, h, p) {
  const short = Math.min(w, h);
  const rx = short * p.width / 2;
  const ry = short * p.height / 2;
  const centerX = p.cx * w;
  const centerY = p.cy * h;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(p.angle * Math.PI / 180);
  ctx.globalCompositeOperation = p.cut === 'hole' ? 'destination-out' : 'destination-in';
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  if (p.shape === 'ellipse') {
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  } else if (p.shape === 'diamond') {
    ctx.moveTo(-rx, 0);
    ctx.lineTo(0, -ry);
    ctx.lineTo(rx, 0);
    ctx.lineTo(0, ry);
    ctx.closePath();
  } else {
    ctx.roundRect(-rx, -ry, rx * 2, ry * 2, Math.min(rx, ry) * p.round);
  }
  ctx.fill();
  ctx.restore();
}

function fxAquaGel(ctx, w, h, p) {
  const short = Math.min(w, h);
  const width = short * p.width;
  const height = short * p.height;
  const left = (w - width) / 2;
  const top = (h - height) / 2;
  const shape = new Path2D();
  if (p.shape === 'oval') {
    shape.ellipse(w / 2, h / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
  } else {
    shape.roundRect(left, top, width, height, Math.min(width, height) * .28);
  }
  const [r, g, b] = hex2rgb(p.color);
  const tone = (amount, towards) => 'rgb(' +
    [r, g, b].map(v => Math.round(v + (towards - v) * amount)).join(',') + ')';
  const body = ctx.createLinearGradient(0, top, 0, top + height);
  body.addColorStop(0, tone(.25, 255));
  body.addColorStop(.48, p.color);
  body.addColorStop(.79, tone(p.depth, 0));
  body.addColorStop(1, tone(.22, 255));
  ctx.save();
  ctx.fillStyle = body;
  ctx.fill(shape);
  ctx.clip(shape);
  ctx.strokeStyle = 'rgba(255,255,255,.32)';
  ctx.lineWidth = Math.max(1, short * .008);
  ctx.stroke(shape);

  // Scale an elliptical reflection with the form. The clipped edge carries the rim light.
  ctx.translate(w / 2 + p.lightX * width, top + height * .23);
  ctx.scale(width * .43, height * .21);
  const sheen = ctx.createRadialGradient(0, -.22, 0, 0, 0, 1);
  sheen.addColorStop(0, 'rgba(255,255,255,' + p.gloss + ')');
  sheen.addColorStop(.54, 'rgba(255,255,255,' + (p.gloss * .6) + ')');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

Object.assign(EFFECTS, {
  bokashi: {
    cat: 'color', name: '拭染渐层', en: 'BOKASHI GRADATION', dict: 'bokashi-gradation',
    isNew: true, desc: '从画面边缘向内淡出一层色墨，保留原有轮廓和细节',
    params: [
      { k: 'ink', t: 'color', d: '#244665', lb: '墨色' },
      a9Range('density', '墨量', .82, 0, 1, .01),
      a9Range('angle', '淡出方向', 90, 0, 359, 1),
      a9Range('edge', '浓墨带', .05, 0, .7, .01),
      a9Range('fade', '过渡宽度', .48, .02, 1, .01)
    ],
    apply: fxBokashi
  },
  diecut: {
    cat: 'mask', name: '几何模切', en: 'DIE CUT', dict: 'die-cutting',
    isNew: true, layerOnly: true,
    desc: '按几何刀模开孔或裁形。导出透明孔时，隐藏原图及孔下方的图层',
    params: [
      { k: 'cut', t: 'seg', d: 'hole', lb: '保留区域', opts: [['hole', '开孔'], ['shape', '只留形内']] },
      { k: 'shape', t: 'seg', d: 'ellipse', lb: '刀模', opts: [['ellipse', '椭圆'], ['diamond', '菱形'], ['rect', '矩形']] },
      a9Range('width', '刀模宽', .58, .02, 2, .01),
      a9Range('height', '刀模高', .58, .02, 2, .01),
      a9Range('cx', '中心 X', .5, 0, 1, .005),
      a9Range('cy', '中心 Y', .5, 0, 1, .005),
      a9Range('angle', '旋转', 0, 0, 359, 1),
      a9Range('round', '矩形圆角', .22, 0, 1, .01)
    ],
    apply: fxDieCut
  },
  aquagel: {
    cat: 'basic', name: '凝胶高光', en: 'AQUA GEL', dict: 'aqua-gel-highlight',
    isNew: true, noSrc: true, desc: '带上方椭圆高光、深色下沿和透亮边缘的凝胶贴片',
    params: [
      { k: 'shape', t: 'seg', d: 'pill', lb: '形体', opts: [['pill', '圆角'], ['oval', '椭圆']] },
      { k: 'color', t: 'color', d: '#198aab', lb: '凝胶色' },
      a9Range('width', '形体宽', .74, .06, 1, .01),
      a9Range('height', '形体高', .38, .06, 1, .01),
      a9Range('gloss', '高光', .96, 0, 1, .01),
      a9Range('lightX', '光位 X', -.13, -.35, .35, .01),
      a9Range('depth', '暗沿', .67, 0, 1, .01)
    ],
    apply: fxAquaGel
  }
});

Object.assign(THUMBS, {
  bokashi: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#e9e6da"/><path d="M0 0h52v6H0z" fill="#244665"/><path d="M0 6h52v6H0z" fill="#526c83"/><path d="M0 12h52v6H0z" fill="#8d9aa7"/><path d="M0 18h52v6H0z" fill="#b6bdc0"/><path d="M0 36l18-10 9 5 9-7 16 10v4H0z" fill="#263d3f"/></svg>',
  diecut: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#c88c63"/><circle cx="26" cy="19" r="11" fill="#272d30"/><path d="M9 32h34" stroke="#f2d7ac" stroke-dasharray="3 2"/></svg>',
  aquagel: '<svg viewBox="0 0 52 38"><rect width="52" height="38" fill="#e7edf0"/><rect x="7" y="9" width="38" height="20" rx="7" fill="#195877"/><rect x="8" y="10" width="36" height="15" rx="6" fill="#198aab"/><ellipse cx="22" cy="15" rx="11" ry="3" fill="#c9f5ff"/><path d="M14 27h24" stroke="#82ddea"/></svg>'
});
