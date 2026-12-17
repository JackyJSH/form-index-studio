/* Export the current full-resolution composite through frames from one strip preset. */
function a24StripLayers(){
  const group=selLayer()?.groupId;
  if(!group)return [];
  return layers.filter(layer=>layer.groupId===group&&layer.on&&Number.isInteger(layer.stripIndex))
    .sort((a,b)=>a.stripIndex-b.stripIndex);
}

function a24StripFrames(tiles,W,H){
  return tiles.map(layer=>{
    const box=placedBounds(layer,frameAngle(layer),W,H);
    const x=clamp(Math.round(box.x*W),0,W),y=clamp(Math.round(box.y*H),0,H);
    return {

      x,y,w:clamp(Math.round((box.x+box.w)*W),0,W)-x,
      h:clamp(Math.round((box.y+box.h)*H),0,H)-y
    };
  }).filter(box=>box.w>0&&box.h>0);
}

const a24CrcTable=Uint32Array.from({length:256},(_,byte)=>{
  let crc=byte;
  for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  return crc;
});

async function a24Zip(files){
  // ZIP STORE keeps the already-compressed PNGs as-is.
  const parts=[],directory=[],encoder=new TextEncoder();
  let offset=0,directorySize=0;
  for(const {name,blob} of files){
    const filename=encoder.encode(name),size=blob.size;
    let crc=0xffffffff;
    for(const byte of new Uint8Array(await blob.arrayBuffer()))crc=(crc>>>8)^a24CrcTable[(crc^byte)&255];
    crc=(crc^0xffffffff)>>>0;

    const local=new Uint8Array(30+filename.length),l=new DataView(local.buffer);
    l.setUint32(0,0x04034b50,true);
    l.setUint16(4,20,true);
    l.setUint16(12,0x21,true);
    l.setUint32(14,crc,true);
    l.setUint32(18,size,true);
    l.setUint32(22,size,true);
    l.setUint16(26,filename.length,true);
    local.set(filename,30);

    const center=new Uint8Array(46+filename.length),c=new DataView(center.buffer);
    c.setUint32(0,0x02014b50,true);
    c.setUint16(4,20,true);
    c.setUint16(6,20,true);
    c.setUint16(14,0x21,true);
    c.setUint32(16,crc,true);
    c.setUint32(20,size,true);
    c.setUint32(24,size,true);
    c.setUint16(28,filename.length,true);
    c.setUint32(42,offset,true);
    center.set(filename,46);

    parts.push(local,blob);
    directory.push(center);
    offset+=local.length+size;
    directorySize+=center.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);
  end.setUint16(10,files.length,true);
  end.setUint32(12,directorySize,true);
  end.setUint32(16,offset,true);
  return new Blob([...parts,...directory,end.buffer],{type:'application/zip'});
}

function a24StripExport(panel){
  const button=document.createElement('button');
  button.id='downloadStripZip';
  button.type='button';
  button.textContent='下载所选切片组的 ZIP';
  const note=document.createElement('p');
  note.textContent='选择切片组内任一图层。按可见切片的外接矩形裁出当前合成，保留叠加效果。超出画布的部分会裁掉。';
  panel.append(button,note);
  const busy=$('#busy'),status=$('#busyTxt'),download=$('#dl');
  let exporting=false;
  const sync=()=>{button.disabled=exporting||!img||!a24StripLayers().length;};
  button.onclick=async()=>{
    if(!busy.hidden||!img)return;
    let composite,tile;
    exporting=true;sync();
    status.textContent='准备切片导出';
    busy.hidden=false;download.disabled=true;
    try{
      await nextPaint();
      const {w:W,h:H}=docSize(),tiles=a24StripLayers(),frames=a24StripFrames(tiles,W,H);
      if(!frames.length)throw Error('所选组没有位于画布内的可见切片');
      if(frames.reduce((sum,box)=>sum+box.w*box.h,0)>64e6)throw Error('切片总面积超过 6400 万像素，请缩小部分切片');
      const filename=(imgName||'fi')+'_slices.zip';

      status.textContent='渲染画布 '+W+'×'+H;
      composite=makeSurface(W,H);
      renderTo(composite.getContext('2d'),W,H,null);
      tile=makeSurface(1,1);
      const files=[];
      for(const [i,box] of frames.entries()){
        status.textContent='编码切片 '+(i+1)+' / '+frames.length;
        tile.width=box.w;tile.height=box.h;
        tile.getContext('2d').drawImage(composite,box.x,box.y,box.w,box.h,0,0,box.w,box.h);
        const blob=await new Promise(resolve=>tile.toBlob(resolve,'image/png'));
        if(!blob)throw Error('切片 PNG 编码失败');
        files.push({name:'slice-'+String(i+1).padStart(2,'0')+'.png',blob});
      }
      composite.width=composite.height=0;
      tile.width=tile.height=0;
      status.textContent='打包 ZIP';
      const url=URL.createObjectURL(await a24Zip(files)),link=document.createElement('a');
      link.href=url;link.download=filename;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),15000);
      const skipped=tiles.length-files.length;
      setHint('已导出 '+files.length+' 张 PNG'+(skipped?' · 跳过 '+skipped+' 张画布外切片':''));
    }catch(error){
      setHint('切片导出失败：'+error.message,true);
    }finally{
      if(composite)composite.width=composite.height=0;
      if(tile)tile.width=tile.height=0;
      exporting=false;busy.hidden=true;download.disabled=!img;sync();
    }
  };
  sync();
  return sync;
}
