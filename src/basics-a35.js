/* A35: eltext professional typography (leading, East Asian vertical layout, crisp hard-edge offsetShadow) + primary inspector priorities. */
{
  EFFECTS.image.desc = '独立图片层；在框与取景中选择素材、位置与内置一键去白底/纯色透明抠图。';

  EFFECTS.eltext.params.push(
    a10Select('vertical', '排版方向', '0', [['0', '横排'], ['1', '竖排(右→左)']]),
    { k: 'leading', t: 'range', d: 1.3, min: 0.85, max: 2.4, st: 0.01, lb: '行距 (Leading)' },
    { k: 'offsetShadow', t: 'range', d: 0, min: 0, max: 1, st: 0.05, lb: '硬边色偏微影' },
    a10Color('shadowColor', '偏影颜色', '#1CC8EE'),
    { k: 'shadowX', t: 'range', d: 3, min: -36, max: 36, st: 0.5, u: ' px', lb: '偏影偏移 X' },
    { k: 'shadowY', t: 'range', d: 3, min: -36, max: 36, st: 0.5, u: ' px', lb: '偏影偏移 Y' }
  );

  a22Preset('eltext', 'vertbook', '竖排画册题签', {
    text: '圣殿形态\n图录第四',
    vertical: '1',
    face: 'song',
    size: 0.056,
    leading: 1.42,
    tracking: 0.12,
    x: 0.88,
    y: 0.14,
    align: '0',
    bold: '1',
    italic: '0',
    outline: '0',
    offsetShadow: 0,
    fontCustom: ''
  });

  a22Preset('eltext', 'misprint', '硬边错版偏影', {
    text: 'STARLIT DRAFT',
    vertical: '0',
    face: 'geo',
    size: 0.088,
    leading: 1.15,
    tracking: 0.02,
    x: 0.08,
    y: 0.84,
    align: '0',
    bold: '1',
    italic: '1',
    outline: '0',
    offsetShadow: 0.92,
    shadowColor: '#1CC8EE',
    shadowX: 3,
    shadowY: 3,
    fontCustom: ''
  });

  const a35PriorEltext = EFFECTS.eltext.apply;
  const A35_VERT_GLYPH_MAP = {
    '「': '﹁', '」': '﹂', '『': '﹃', '』': '﹄',
    '（': '︵', '）': '︶', '《': '︽', '》': '︾',
    '〈': '︿', '〉': '﹀', '【': '︻', '】': '︼',
    '〔': '︹', '〕': '︺', '｛': '︷', '｝': '︸',
    '［': '﹇', '］': '﹈'
  };
  const A35_VERT_ROTATE_PUNCT = /^[〖〗()\[\]{}—–―…‥～~ー:：;；\-=]$/;
  const A35_VERT_SMALL_STOP = /^[。、，．]$/;
  const A35_ASCII_WORD_CHAR = /^[A-Za-z0-9.,:/#&+_'-]$/;

  function a35TokenizeVerticalColumn(line, ctx, size, gap) {
    const chars = Array.from(line);
    const tokens = [];
    let i = 0;
    while (i < chars.length) {
      const ch = chars[i];
      if (A35_ASCII_WORD_CHAR.test(ch)) {
        let j = i + 1;
        while (j < chars.length) {
          if (A35_ASCII_WORD_CHAR.test(chars[j])) { j++; continue; }
          if (chars[j] === ' ' && j + 1 < chars.length && A35_ASCII_WORD_CHAR.test(chars[j + 1])) { j++; continue; }
          break;
        }
        const run = chars.slice(i, j).join('');
        if (Array.from(run).length >= 2) {
          const runChars = gap ? Array.from(run) : [run];
          const widths = runChars.map(c => ctx.measureText(c).width);
          const span = widths.reduce((s, v) => s + v, 0) + Math.max(0, runChars.length - 1) * gap;
          tokens.push({ kind: 'latin', text: run, chars: runChars, widths, span });
          i = j;
          continue;
        }
      }
      if (A35_VERT_GLYPH_MAP[ch]) {
        tokens.push({ kind: 'upright', text: A35_VERT_GLYPH_MAP[ch], span: size });
      } else if (A35_VERT_ROTATE_PUNCT.test(ch)) {
        tokens.push({ kind: 'rot90', text: ch, span: size });
      } else if (A35_VERT_SMALL_STOP.test(ch)) {
        tokens.push({ kind: 'stop', text: ch, span: size * 0.78 });
      } else {
        tokens.push({ kind: 'upright', text: ch, span: size });
      }
      i++;
    }
    const height = tokens.reduce((s, t) => s + t.span, 0) + Math.max(0, tokens.length - 1) * gap;
    return { tokens, height };
  }

  EFFECTS.eltext.apply = function (ctx, w, h, p) {
    const hasCustomLeading = typeof p.leading === 'number' && Math.abs(p.leading - 1.3) > 1e-6;
    const effLeading = hasCustomLeading ? p.leading : (p.lh ?? 1.3);
    const isVert = p.vertical === '1';
    const hardShadowAmt = clamp(Number(p.offsetShadow) || 0, 0, 1);

    // 100% pixel-identical fast path for existing horizontal recipes
    if (!isVert && hardShadowAmt <= 0 && Math.abs(effLeading - (p.lh ?? 1.3)) < 1e-6) {
      a35PriorEltext(ctx, w, h, p);
      return;
    }

    const fonts = {
      geo: 'Georgia,serif',
      mono: 'Consolas,monospace',
      hei: '"Microsoft YaHei",sans-serif',
      song: 'SimSun,serif',
      kai: 'KaiTi,serif',
      sans: 'Arial,sans-serif'
    };
    const size = p.size * h;
    const custom = String(p.fontCustom || '').replace(/["\\]/g, '');
    ctx.save();
    ctx.font = (p.italic === '1' ? 'italic ' : '') + (p.bold === '1' ? '700 ' : '400 ') +
      size + 'px ' + (custom ? '"' + custom + '",' : '') + (fonts[p.face] || fonts.sans);
    ctx.translate(w * p.x, h * p.y);
    ctx.rotate(a10Angle(p.rotation || 0));
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(1, size * (p.strokeWidth ?? 0.025));
    ctx.lineJoin = 'round';

    const gap = (p.tracking || 0) * size;
    const rawLines = String(p.text || '').split(/\\n|\r?\n/);

    if (!isVert) {
      const lines = rawLines.map(text => {
        const chars = gap ? Array.from(text) : [text];
        const widths = chars.map(ch => ctx.measureText(ch).width);
        return { chars, widths, width: widths.reduce((sum, n) => sum + n, 0) + Math.max(0, chars.length - 1) * gap };
      });
      const longest = lines.reduce((width, line) => Math.max(width, line.width), 1);
      let shrink = 1;
      if (p.fit === 'shrink') {
        shrink = Math.min(1, (w * p.width) / longest);
        ctx.scale(shrink, shrink);
      }
      const invShrink = 1 / Math.max(0.05, shrink);
      const hx = (p.shadowX ?? 3) * invShrink;
      const hy = (p.shadowY ?? 3) * invShrink;
      const baseAlpha = ctx.globalAlpha;

      for (let row = 0; row < lines.length; row++) {
        const line = lines[row];
        const y = row * size * effLeading;
        let x = p.align === '1' ? -line.width / 2 : p.align === '2' ? -line.width : 0;
        for (let i = 0; i < line.chars.length; i++) {
          const char = line.chars[i];
          if (hardShadowAmt > 0) {
            ctx.globalAlpha = baseAlpha * hardShadowAmt;
            const sc = p.shadowColor || '#1CC8EE';
            if (p.outline === '1') { ctx.strokeStyle = sc; ctx.strokeText(char, x + hx, y + hy); }
            else { ctx.fillStyle = sc; ctx.fillText(char, x + hx, y + hy); }
            ctx.globalAlpha = baseAlpha;
          }
          const offset = (p.shadow || 0) * size;
          if (offset) {
            ctx.fillStyle = p.shadowInk;
            if (p.outline === '1') { ctx.strokeStyle = p.shadowInk; ctx.strokeText(char, x + offset, y + offset); }
            else ctx.fillText(char, x + offset, y + offset);
          }
          if (p.outline === '2') { ctx.strokeStyle = p.strokeInk; ctx.strokeText(char, x, y); }
          else if (p.outline === '1') { ctx.strokeStyle = p.color; ctx.strokeText(char, x, y); }
          if (p.outline !== '1') { ctx.fillStyle = p.color; ctx.fillText(char, x, y); }
          x += line.widths[i] + gap;
        }
      }
      ctx.restore();
      return;
    }

    // East Asian vertical layout: columns flow Right-to-Left (col 0 at x=0, col 1 at -size*effLeading, ...)
    const cols = rawLines.map(line => a35TokenizeVerticalColumn(line, ctx, size, gap));
    const tallest = cols.reduce((m, c) => Math.max(m, c.height), 1);
    let shrink = 1;
    if (p.fit === 'shrink') {
      shrink = Math.min(1, (h * (p.width ?? 0.8)) / tallest);
      ctx.scale(shrink, shrink);
    }
    const invShrink = 1 / Math.max(0.05, shrink);
    const hx = (p.shadowX ?? 3) * invShrink;
    const hy = (p.shadowY ?? 3) * invShrink;
    const legOff = (p.shadow || 0) * size;
    const baseAlpha = ctx.globalAlpha;

    const paintPiece = (str, px, py, rotRad, alignMode) => {
      const renderPass = (dx, dy, fillCol, strokeCol, mode, alphaMul) => {
        ctx.save();
        ctx.globalAlpha = baseAlpha * alphaMul;
        ctx.translate(px + dx, py + dy);
        if (rotRad) ctx.rotate(rotRad);
        ctx.textAlign = alignMode;
        ctx.textBaseline = 'middle';
        if (mode === 'shadow') {
          if (p.outline === '1') { ctx.strokeStyle = fillCol; ctx.strokeText(str, 0, 0); }
          else { ctx.fillStyle = fillCol; ctx.fillText(str, 0, 0); }
        } else {
          if (p.outline === '2') { ctx.strokeStyle = strokeCol; ctx.strokeText(str, 0, 0); }
          else if (p.outline === '1') { ctx.strokeStyle = fillCol; ctx.strokeText(str, 0, 0); }
          if (p.outline !== '1') { ctx.fillStyle = fillCol; ctx.fillText(str, 0, 0); }
        }
        ctx.restore();
      };
      if (hardShadowAmt > 0) {
        renderPass(hx, hy, p.shadowColor || '#1CC8EE', p.shadowColor || '#1CC8EE', 'shadow', hardShadowAmt);
      }
      if (legOff) {
        renderPass(legOff, legOff, p.shadowInk, p.shadowInk, 'shadow', 1);
      }
      renderPass(0, 0, p.color, p.strokeInk, 'main', 1);
    };

    for (let colIdx = 0; colIdx < cols.length; colIdx++) {
      const col = cols[colIdx];
      const colX = -colIdx * size * effLeading;
      let cursorY = p.align === '1' ? -col.height / 2 : p.align === '2' ? -col.height : 0;

      for (const tok of col.tokens) {
        if (tok.kind === 'latin') {
          let runOffset = 0;
          for (let k = 0; k < tok.chars.length; k++) {
            const cw = tok.widths[k];
            paintPiece(tok.chars[k], colX, cursorY + runOffset, Math.PI / 2, 'left');
            runOffset += cw + gap;
          }
        } else if (tok.kind === 'rot90') {
          paintPiece(tok.text, colX, cursorY + tok.span / 2, Math.PI / 2, 'center');
        } else if (tok.kind === 'stop') {
          paintPiece(tok.text, colX + size * 0.26, cursorY + tok.span * 0.34, 0, 'center');
        } else {
          paintPiece(tok.text, colX, cursorY + tok.span / 2, 0, 'center');
        }
        cursorY += tok.span + gap;
      }
    }
    ctx.restore();
  };

  const a35PriorBasicPrimary = a22BasicPrimary;
  a22BasicPrimary = function (key, p = {}) {
    if (key === 'eltext') {
      return 'template text fontCustom face size vertical leading' +
        ' fit' + (p.fit === 'shrink' ? ' width' : '') +
        ' outline color' + (p.outline === '2' ? ' strokeInk strokeWidth' : '') +
        ' offsetShadow' + ((p.offsetShadow || 0) > 0 ? ' shadowColor shadowX shadowY' : '');
    }
    if (key === 'palettebar') {
      return 'auto style axis showHex count size gap' + (p.auto === '0' ? ' colors' : '') + ' labelInk';
    }
    return a35PriorBasicPrimary(key, p);
  };
}
