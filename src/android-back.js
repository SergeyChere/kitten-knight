// Android: hardware Back button pauses the game / closes menus; on the main menu it exits.
(function(){var C=window.Capacitor,App=C&&C.Plugins&&C.Plugins.App;if(!App||!App.addListener)return;
 function esc(){window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}))}
 App.addListener('backButton',function(){var ov=document.getElementById('overlay'),pn=document.getElementById('panel'),t=(document.getElementById('oTitle')||{}).textContent||'';
  if(!ov.classList.contains('show')||pn.classList.contains('show')||t==='Pause'||ov.classList.contains('revive'))esc();else App.exitApp()});
 App.addListener('pause',function(){var ov=document.getElementById('overlay');if(!ov.classList.contains('show'))esc()});
})();
