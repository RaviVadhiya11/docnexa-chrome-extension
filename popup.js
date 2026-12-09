const openStudio=(tool='')=>chrome.tabs.create({url:chrome.runtime.getURL('studio.html'+(tool?'#'+tool:''))});
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>openStudio(b.dataset.tool));
document.querySelector('#open').onclick=()=>openStudio();
document.querySelector('#capture').onclick=async()=>{const b=document.querySelector('#capture');b.disabled=true;try{const url=await chrome.tabs.captureVisibleTab({format:'png'});const a=document.createElement('a');a.href=url;a.download='DocNexa-capture-'+Date.now()+'.png';a.click();document.querySelector('#notice').textContent='Screenshot download started.';}catch(e){document.querySelector('#notice').textContent='Capture unavailable on this tab: '+e.message;}finally{b.disabled=false;}};
