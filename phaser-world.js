/* RAD LIFE Phase 3: non-authoritative Phaser presentation adapter. */
(() => {
 'use strict';
 const PREFERENCE='radlife.presentation.phaser.v1';
 const source=document.getElementById('map');
 const world=document.getElementById('world');
 let enabled=true, game=null, scene=null, host=null, loading=false, failed=false, ready=false, frame=null, lastDraw=0, bootTimer=null;
 try { enabled=localStorage.getItem(PREFERENCE)!=='legacy'; } catch {}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function reveal(on){ if(host)host.style.visibility=on?'visible':'hidden'; }
 function status(){return failed?'Legacy (Phaser unavailable)':!enabled?'Legacy':ready?'Phaser · Canvas':'Phaser · loading on map';}
 function fallback(error){failed=true;ready=false;clearTimeout(bootTimer);reveal(false);console.warn('RAD LIFE Phaser fallback:',error);const old=game;game=null;scene=null;try{old?.destroy(true)}catch{} }
 function setEnabled(value){enabled=!!value;try{localStorage.setItem(PREFERENCE,enabled?'phaser':'legacy')}catch{} if(!enabled){reveal(false);scene?.sys?.sleep();}else if(!failed){scene?.sys?.wake();}return status()}
 function mount(){
  if(loading||game||failed||!enabled)return;
  loading=true;
  host=document.createElement('div');host.id='rad-phaser-map';host.setAttribute('aria-hidden','true');
  Object.assign(host.style,{position:'absolute',inset:'0',pointerEvents:'none',visibility:'hidden',overflow:'hidden'});
  source.insertAdjacentElement('afterend',host);
  let script=document.createElement('script');script.src='./vendor/phaser/phaser.min.js';
  script.onerror=()=>fallback('Local Phaser bundle failed to load');
  script.onload=()=>{if(failed)return;try{const Phaser=window.Phaser;if(!Phaser)throw Error('Missing Phaser global');
   class MapScene extends Phaser.Scene {
    constructor(){super('rad-map');}
    create(){try{
     scene=this;this.w=source.width;this.h=source.height;
     this.mapTexture=this.textures.createCanvas('rad-map-frame',this.w,this.h);
     this.mapImage=this.add.image(0,0,'rad-map-frame').setOrigin(0);
     this.marker=this.add.graphics().setDepth(1);
     this.fade=this.add.rectangle(0,0,this.w,this.h,0x102731,0).setOrigin(0).setDepth(2);
     this.lastLocation=null;this.lastFrame=null;
     this.events.on('wake',()=>{this.lastFrame=null;});
     const output=this.game.canvas;Object.assign(output.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',imageRendering:'pixelated',pointerEvents:'none'});
     output.setAttribute('aria-hidden','true');
     ready=true;clearTimeout(bootTimer);
    }catch(error){fallback(error)}}
    update(time){try{
     if(!enabled||!frame||!frame.visible||document.hidden){reveal(false);return;}
     const f=frame;
     if(this.w!==source.width||this.h!==source.height){this.w=source.width;this.h=source.height;this.scale.resize(this.w,this.h);this.mapTexture.setSize(this.w,this.h);this.mapImage.setDisplaySize(this.w,this.h);this.fade.setSize(this.w,this.h).setDisplaySize(this.w,this.h);this.lastFrame=null;}
     if(this.lastFrame!==f){const ctx=this.mapTexture.getContext();ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,this.w,this.h);ctx.drawImage(source,0,0);this.mapTexture.refresh();this.lastFrame=f;}
     if(this.lastLocation!==null&&this.lastLocation!==f.location&&!reduced.matches){this.tweens.killTweensOf(this.fade);this.fade.setAlpha(.8);this.tweens.add({targets:this.fade,alpha:0,duration:320,ease:'Sine.easeOut'});}
     this.lastLocation=f.location;
     this.marker.clear();
     if(f.target){let x=Math.round(f.target.x),y=Math.round(f.target.y*this.h/272),pulse=reduced.matches?0:(Math.sin(time/160)+1)*2;this.marker.lineStyle(2,0x23343b,.85);this.marker.strokeEllipse(x,y,20+pulse,10+pulse);this.marker.lineStyle(1,0xf8d780,1);this.marker.strokeEllipse(x,y,17+pulse,7+pulse);this.marker.fillStyle(0xffdf88,1);this.marker.fillTriangle(x-3,y-12,x+3,y-12,x,y-7);}
     reveal(true);
    }catch(error){fallback(error)}}
   }
   game=new Phaser.Game({type:Phaser.CANVAS,parent:host,width:source.width,height:source.height,pixelArt:true,transparent:true,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false,gamepad:false},fps:{target:30,limit:30},scale:{mode:Phaser.Scale.NONE,autoCenter:Phaser.Scale.NO_CENTER},scene:[MapScene],banner:false});
  }catch(error){fallback(error)}};
  bootTimer=setTimeout(()=>{if(!ready)fallback('Phaser startup timed out')},10000);
  document.head.append(script);
 }
 function present(snapshot){if(!enabled||failed)return;if(!snapshot.visible){frame=null;reveal(false);return;}if(!game&&!loading)mount();if(!ready)return;let now=performance.now();if(now-lastDraw<30&&frame?.location===snapshot.location)return;lastDraw=now;frame=snapshot;}
 function hide(){frame=null;reveal(false)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 window.addEventListener('pagehide',hide);
 window.radPhaserWorld={present,hide,setEnabled,status,get enabled(){return enabled},get ready(){return ready},get version(){return window.Phaser?.VERSION},get diagnostics(){return {ready,failed,renderer:game?.renderer?.type,location:scene?.lastLocation,width:scene?.w,height:scene?.h}}};
})();
