
/* A11 ranges use normalized node coordinates and symmetric Bézier tangents. */
function copyRange(range) {
  if(!range)return null;
  const cloned=a26PartCopy(range);
  if(range.parts)cloned.parts=range.parts.map(a26PartCopy);
  return cloned;
}
function rangeFrame(owner, W, H) {
  return owner.mode === 'filter'
    ? { x: 0, y: 0, w: W, h: H }
    : { x: owner.x * W, y: owner.y * H, w: owner.w * W, h: owner.h * H, angle: frameAngle(owner) };
}
function mapRange(range, from, to) {
  return {
    ...range,
    parts:range.parts?.map(part=>mapRange(part,from,to)),
    brush:range.brush?range.brush*Math.min(from.w,from.h)/Math.min(to.w,to.h):undefined,
    nodes: range.nodes.map(n => {
      const map = (x, y) => rotatePoint(
        rotatePoint({x:from.x + x*from.w, y:from.y + y*from.h}, from, from.angle),
        to, -to.angle
      );
      const a = map(n.x, n.y), b = map(n.x + (n.hx || 0), n.y + (n.hy || 0));
      return {x:(a.x-to.x)/to.w, y:(a.y-to.y)/to.h,
        hx:(b.x-a.x)/to.w, hy:(b.y-a.y)/to.h};
    })
  };
}
function setLayerMode(layer, mode) {
  if (layer.mode === mode) return;
  const {w, h} = img ? docSize() : {w:1, h:1};
  const from = rangeFrame(layer, w, h);
  layer.mode = mode;
  if (layer.range) layer.range = mapRange(layer.range, from, rangeFrame(layer, w, h));
}
function traceRange(path, nodes, frame, closed) {
  if (!nodes.length) return;
  const { x, y, w, h } = frame;
  path.moveTo(x + nodes[0].x * w, y + nodes[0].y * h);
  for (let i = 1; i <= (closed ? nodes.length : nodes.length - 1); i++) {
    const a = nodes[i - 1], b = nodes[i % nodes.length];
    if (a.hx || a.hy || b.hx || b.hy) {
      path.bezierCurveTo(
        x + (a.x + (a.hx || 0)) * w, y + (a.y + (a.hy || 0)) * h,
        x + (b.x - (b.hx || 0)) * w, y + (b.y - (b.hy || 0)) * h,
        x + b.x * w, y + b.y * h
      );
    } else path.lineTo(x + b.x * w, y + b.y * h);
  }
  if (closed) path.closePath();
}
function rangePath(range, frame, W, H) {
  let path = new Path2D();
  traceRange(path, range.nodes, frame, true);
  if (frame.angle) {
    const local = path, x = frame.x + frame.w/2, y = frame.y + frame.h/2;
    path = new Path2D();
    path.addPath(local, new DOMMatrix().translate(x,y).rotate(frame.angle).translate(-x,-y));
  }
  if (range.inverted) path.rect(0, 0, W, H);
  return path;
}
function adjustmentMask(layer, previous, W, H, region) {
  const below=layer.mask&&previous,range=a26Active(layer),feather=layer.effectTransform?.feather*W/docSize().w;
  if(!range&&!below&&!feather)return null;
  const frame=rangeFrame(layer,W,H);
  let w=W,h=H;
  if(region){frame.x-=region.x;frame.y-=region.y;w=region.w;h=region.h;}
  const canvas=range?a26Matte(range,frame,w,h,W/docSize().w):makeSurface(W,H);
  const ctx=canvas.getContext('2d');
  if(feather&&!range&&!below)a27FrameFeather(ctx,W,H,feather,true);
  if(below){
    if(range)ctx.globalCompositeOperation='destination-in';
    drawPlaced(ctx,below);
  }
  if(feather&&(range||below))a27FrameFeather(ctx,W,H,feather);
  const data=ctx.getImageData(0,0,w,h).data;
  canvas.width=canvas.height=0;
  return data;
}

