/* A34 UI: Minimalist AI onboarding & playbook self-discovery note inside Quick Manual (?). */
{
  const manualBody = $('#quickManual > .manual-body');
  if (manualBody && !manualBody.querySelector('#manualAiGuide')) {
    const aiSection = document.createElement('section');
    aiSection.id = 'manualAiGuide';
    aiSection.className = 'a34-manual-ai';
    aiSection.setAttribute('aria-label', 'AI 接入与预设路数');
    aiSection.innerHTML =
      '<strong>AI 接入与 5 套预设路数（自发现）</strong>' +
      '<p>本文件与导出的 <code>.editable.html</code> 均内置 <code>#fi-ai-guide</code>；控制台调用 <code>FI.automation.guide()</code> 或 <code>playbooks(id?)</code> 可直读 4 步诊断、6 条防踩坑硬规与 5 套多图层骨架。</p>' +
      '<p>纯 Node 秒查：<code>node form-index-render-a34.mjs guide</code> · <code>playbooks [id]</code> → <code>catalog</code> / <code>describe</code> → <code>deliver</code> 四件套。</p>' +
      '<p>路数仅作结构骨架与审美红线启发，请按原图禁区、负空间与画内吸色定制，严禁照抄示例文案与死板套壳。</p>';
    const manualKeys = manualBody.querySelector('.manual-keys');
    if (manualKeys) manualKeys.before(aiSection);
    else manualBody.append(aiSection);
  }
}
