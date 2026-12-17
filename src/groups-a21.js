/* A21 layer folders keep the original flat compositing order. */
function a21InheritGroup(layer,source){
  if(source?.groupId){layer.groupId=source.groupId;layer.groupName=source.groupName;}
}

function a21MoveLayer(id,index){
  const from=layers.findIndex(layer=>layer.id===id);
  if(from<0||from===index)return false;
  const layer=layers[from];
  if(layer.groupId){
    const first=layers.findIndex(item=>item.groupId===layer.groupId);
    const last=layers.findLastIndex(item=>item.groupId===layer.groupId);
    index=clamp(index,first,last);
  }
  if(index===from)return false;
  layers.splice(from,1);
  const next=layers[index]?.groupId;
  if(!layer.groupId&&next&&next===layers[index-1]?.groupId){
    index=from<index?layers.findLastIndex(item=>item.groupId===next)+1:layers.findIndex(item=>item.groupId===next);
  }
  layers.splice(index,0,layer);
  return index!==from;
}

function a21StackEntries(){
  const entries=[];
  for(const layer of layers){
    const last=entries.at(-1);
    if(layer.groupId&&last?.group===layer.groupId)last.items.push(layer);
    else entries.push({group:layer.groupId,items:[layer]});
  }
  return entries;
}

{
  const pane=$('#layersPane'),open=new Map(),picked=new Set();
  let lastSelection=null,showHidden=false,picking=false,menuGroup=null,followGroup=null,stackScroll=0;
  const button=(parent,label,title,action,disabled=false)=>{
    const control=document.createElement('button');
    control.type='button';
    control.textContent=label;
    control.title=title;
    control.setAttribute('aria-label',title);
    control.disabled=disabled;
    control.onclick=action;
    parent.append(control);
    return control;
  };
  function edit(action){
    documentHistory.perform(()=>{
      action();
      refreshAll();
    });
  }
  function createGroup(){
    const members=layers.filter(layer=>picked.has(layer.id)&&!layer.groupId);
    const first=layers.indexOf(members[0]),last=layers.indexOf(members.at(-1));
    if(!members.length||last-first+1!==members.length){
      setHint('请选择连续、尚未分组的图层再建组',true);
      return;
    }
    edit(()=>{
      const id=uid(),name='组 '+(a21StackEntries().filter(entry=>entry.group).length+1);
      for(const layer of members){layer.groupId=id;layer.groupName=name;}
      open.set(id,true);
      picked.clear();picking=false;
    });
  }
  function dropMembership(layer){
    delete layer.groupId;
    delete layer.groupName;
  }
  function moveGroup(id,direction){
    edit(()=>{
      const entries=a21StackEntries(),from=entries.findIndex(entry=>entry.group===id),to=from+direction;
      if(from<0||to<0||to>=entries.length)return;
      const [group]=entries.splice(from,1);
      entries.splice(to,0,group);
      layers=entries.flatMap(entry=>entry.items);
      followGroup=id;
    });
  }
  function appendToGroup(entry,layer){
    edit(()=>{
      layers.splice(layers.indexOf(layer),1);
      a21InheritGroup(layer,entry.items[0]);
      layers.splice(layers.indexOf(entry.items.at(-1))+1,0,layer);
      open.set(entry.group,true);
      lastSelection=null;
    });
  }
  function moveOut(layer,entry){
    edit(()=>{
      const last=entry.items.at(-1);
      if(last!==layer){
        layers.splice(layers.indexOf(layer),1);
        layers.splice(layers.indexOf(last)+1,0,layer);
      }
      dropMembership(layer);
      lastSelection=null;
    });
  }

  const oldLayers=buildLayers;
  buildLayers=function(){
    const prevStack=pane.querySelector('.a21-stack');
    if(prevStack)stackScroll=prevStack.scrollTop;
    oldLayers();
    const entries=a21StackEntries(),count=layers.filter(layer=>!layer.on).length;
    if(!count)showHidden=false;
    const visible=showHidden
      ?layers.filter(layer=>!layer.on).map(layer=>({items:[layer]})).reverse()
      :entries.filter(entry=>entry.items.some(layer=>layer.on)).reverse();
    const allRows=new Map([...pane.querySelectorAll('[data-lid]')].map(row=>[row.dataset.lid,row]));
    for(const key of picked)if(!layers.some(layer=>layer.id===key&&!layer.groupId))picked.delete(key);
    for(const row of allRows.values())row.hidden=true;

    const selChanged=selId!==lastSelection||!!followGroup;
    let anchor=visible.find(entry=>followGroup?entry.group===followGroup:
      selId!==lastSelection&&entry.items.some(layer=>layer.id===selId));
    lastSelection=selId;followGroup=null;
    if(anchor?.group)open.set(anchor.group,true);
    const nav=document.createElement('div');
    nav.className='a18-stack-nav a21-stack-nav a33-stack-nav';
    button(nav,'启用 '+(layers.length-count),'查看启用图层',()=>{showHidden=false;stackScroll=0;buildLayers();})
      .setAttribute('aria-pressed',String(!showHidden));
    button(nav,'未启用 '+count,'查看未启用图层',()=>{showHidden=true;stackScroll=0;buildLayers();},!count)
      .setAttribute('aria-pressed',String(showHidden));
    if(showHidden){
      button(nav,'恢复全部','重新显示全部未启用图层',()=>edit(()=>{
        for(const layer of layers)layer.on=true;
        showHidden=false;stackScroll=0;lastSelection=null;
      }));
    }else if(!picking){
      button(nav,'＋ 分组','勾选连续图层以创建组',()=>{
        picking=true;if(selLayer()&&!selLayer().groupId)picked.add(selId);buildLayers();
      },!layers.some(layer=>!layer.groupId));
      const groupedEntries=visible.filter(entry=>entry.group);
      if(groupedEntries.length){
        const anyOpen=groupedEntries.some(entry=>open.get(entry.group)!==false);
        button(nav,anyOpen?'全收组':'全展组',anyOpen?'一键折叠全部图层组':'一键展开全部图层组',()=>{
          for(const entry of entries)if(entry.group)open.set(entry.group,!anyOpen);
          buildLayers();
        });
      }
    }else{
      button(nav,'建组 '+picked.size,'将勾选的连续图层建组',createGroup,!picked.size);
      button(nav,'取消','取消选层',()=>{picked.clear();picking=false;buildLayers();});
    }
    const navAnchor=pane.querySelector('.solo-note')||pane.querySelector('.lp-head');
    navAnchor.after(nav);
    const stack=document.createElement('div');stack.className='a21-stack';nav.after(stack);
    stack.addEventListener('scroll',()=>{stackScroll=stack.scrollTop;},{passive:true});

    for(const entry of visible){
      const block=document.createElement('section');
      block.className='a25-stack-entry';stack.append(block);
      const group=entry.group,expanded=!group||open.get(group)!==false;
      if(group){
        const index=entries.indexOf(entry),head=document.createElement('div');
        head.className='a21-group';
        head.dataset.group=group;
        block.append(head);
        button(head,expanded?'▾':'▸',expanded?'折叠组':'展开组',()=>{open.set(group,!expanded);buildLayers();})
          .setAttribute('aria-expanded',String(expanded));
        const name=document.createElement('input');
        name.value=entry.items[0].groupName||'图层组';name.maxLength=48;
        name.setAttribute('aria-label','组名');head.append(name);
        name.onkeydown=event=>{if(event.key==='Enter')name.blur();};
        name.onchange=()=>edit(()=>{for(const layer of entry.items)layer.groupName=name.value.trim()||'图层组';});
        const tally=document.createElement('span');tally.className='a21-tally';
        tally.textContent=entry.items.filter(layer=>layer.on).length+'/'+entry.items.length;head.append(tally);
        button(head,'↑','整组上移',()=>moveGroup(group,1),index===entries.length-1);
        button(head,'↓','整组下移',()=>moveGroup(group,-1),index===0);
        button(head,'⋯','图层组操作',()=>{menuGroup=menuGroup===group?null:group;buildLayers();})
          .setAttribute('aria-expanded',String(menuGroup===group));
        if(menuGroup===group){
          const menu=document.createElement('div');menu.className='a21-group-menu';block.append(menu);
          const turnOn=!entry.items.some(layer=>layer.on);
          button(menu,turnOn?'全部显示':'全部隐藏','切换组成员的可见性',()=>edit(()=>{
            for(const layer of entry.items)layer.on=turnOn;
            menuGroup=null;
          }));
          const selected=selLayer();
          button(menu,'收入当前层','将选中的未分组图层移入组顶',()=>{
            menuGroup=null;appendToGroup(entry,selected);
          },!selected||!!selected.groupId);
          button(menu,'解组','解组并保留当前叠放',()=>edit(()=>{
            entry.items.forEach(dropMembership);menuGroup=null;
          }));
        }
      }
      if(!expanded)continue;
      for(const layer of entry.items.slice().reverse()){
        if(layer.on===showHidden)continue;
        const row=allRows.get(layer.id);
        row.hidden=false;row.classList.toggle('a21-member',!!group);
        block.append(row);
        if(group){
          row.querySelector('[data-up]').disabled=layer===entry.items.at(-1);
          row.querySelector('[data-dn]').disabled=layer===entry.items[0];
          if(layer.id===selId)button(row.querySelector('.acts'),'↗','移出图层组并放在组上方',()=>moveOut(layer,entry))
            .className='mini';
        }else if(picking&&!showHidden){
          const pick=document.createElement('input');
          pick.type='checkbox';pick.checked=picked.has(layer.id);
          pick.setAttribute('aria-label','勾选 '+EFFECTS[layer.key].name);
          pick.onchange=()=>{if(pick.checked)picked.add(layer.id);else picked.delete(layer.id);buildLayers();};
          row.prepend(pick);
        }
      }
    }
    if(!visible.length&&showHidden){buildLayers();return;}
    stack.scrollTop=stackScroll;
    if(selChanged&&selId){
      requestAnimationFrame(()=>{
        const activeRow=stack.querySelector('[data-lid="'+CSS.escape(selId)+'"]');
        if(activeRow&&!activeRow.hidden)activeRow.scrollIntoView({block:'nearest'});
      });
    }
    const selected=selLayer();
    if(selected?.groupId){
      const entry=entries.find(item=>item.group===selected.groupId);
      for(const [id,atTop] of [['lpTop',true],['lpBottom',false]]){
        const control=document.getElementById(id);
        if(control){
          control.disabled=selected===(atTop?entry.items.at(-1):entry.items[0]);
          control.title=atTop?'移到组顶':'移到组底';
          control.setAttribute('aria-label',control.title);
        }
      }
    }
  };
  $('#params').addEventListener('toggle',event=>{
    const details=event.target;
    if(!details.matches?.('.a21-extra'))return;
    if(details.open)a21Details.add(details.dataset.extra);else a21Details.delete(details.dataset.extra);
  },true);
  document.querySelector('.manual-keys')?.insertAdjacentHTML('beforebegin',
    '<p>图层栏点「＋ 分组」，勾选连续图层后点「建组」。组标题可改名，↑ 和 ↓ 移动整组，「⋯」可解组或收入当前层。</p>');
  buildLayers();
}

