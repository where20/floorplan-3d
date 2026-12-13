const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./editor-Deq2VoHf.js","./modulepreload-polyfill-B5Qt9EMX.js","./editor-j_BiE2LQ.css","./scan-Pi8V8YL8.js","./scan-DrPONqNR.css","./console-B0n0i32G.js","./console-keppEKOa.css","./island-gwhl2cso.js","./island-C4gifq8i.css"])))=>i.map(i=>d[i]);
import"./modulepreload-polyfill-B5Qt9EMX.js";const wp="modulepreload",bp=function(n,e){return new URL(n,e).href},nh={},pr=function(e,t,i){let s=Promise.resolve();if(t&&t.length>0){let l=function(c){return Promise.all(c.map(u=>Promise.resolve(u).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};const r=document.getElementsByTagName("link"),a=document.querySelector("meta[property=csp-nonce]"),h=a?.nonce||a?.getAttribute("nonce");s=l(t.map(c=>{if(c=bp(c,i),c in nh)return;nh[c]=!0;const u=c.endsWith(".css"),d=u?'[rel="stylesheet"]':"";if(!!i)for(let v=r.length-1;v>=0;v--){const p=r[v];if(p.href===c&&(!u||p.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${c}"]${d}`))return;const g=document.createElement("link");if(g.rel=u?"stylesheet":wp,u||(g.as="script"),g.crossOrigin="",g.href=c,h&&g.setAttribute("nonce",h),document.head.appendChild(g),u)return new Promise((v,p)=>{g.addEventListener("load",v),g.addEventListener("error",()=>p(new Error(`Unable to preload CSS for ${c}`)))})}))}function o(l){const r=new Event("vite:preloadError",{cancelable:!0});if(r.payload=l,window.dispatchEvent(r),!r.defaultPrevented)throw l}return s.then(l=>{for(const r of l||[])r.status==="rejected"&&o(r.reason);return e().catch(o)})},Ec="homeassistant";function An(){if(window.__HASS__)return window.__HASS__;try{return(window.parent!==window&&window.parent.document.querySelector("home-assistant"))?.hass||null}catch{return null}}const jl=(n,e,t)=>Math.min(t,Math.max(e,n)),Sp=(n,e,t)=>"#"+[n,e,t].map(i=>Math.round(jl(i,0,255)).toString(16).padStart(2,"0")).join(""),Ep=n=>{const e=/^#?([0-9a-f]{6})$/i.exec(n||"");if(!e)return null;const t=parseInt(e[1],16);return[t>>16&255,t>>8&255,t&255]},Ea=n=>!n||n.state==="unavailable"||n.state==="unknown";function Vd(n=[]){const e={};for(const[t,i]of[["cool",["cool"]],["heat",["heat"]],["dry",["dry"]],["fan",["fan_only"]],["auto",["auto","heat_cool"]]]){const s=i.find(o=>n.includes(o));s&&(e[t]=s)}return e}const Tp=["auto","low","medium","high","turbo"],Ap={auto:["auto"],low:["low","quiet","circulate"],medium:["medium","mid","middle"],high:["high","on"],turbo:["turbo","top","highest","strong"]};function Wd(n=[]){const e={};for(const[t,i]of Object.entries(Ap)){const s=n.find(o=>i.includes(String(o).toLowerCase()));s&&(e[t]=s)}return e}function Cp(n){if(Ea(n))return null;const e=n.attributes||{};if(n.entity_id?.startsWith("media_player."))return{on:!["off","standby"].includes(n.state)};const t={on:n.state==="on"};return n.state==="on"&&Number.isFinite(e.brightness)&&(t.brightness=jl(e.brightness/255,.05,1)),e.color_mode==="color_temp"&&Number.isFinite(e.color_temp_kelvin)?(t.temp=jl(e.color_temp_kelvin,2200,6500),t.color=null):["hs","xy","rgb","rgbw","rgbww"].includes(e.color_mode)&&Array.isArray(e.rgb_color)&&(t.color=Sp(...e.rgb_color)),t}function Rp(n){if(Ea(n))return null;const e=n.attributes||{},t=Vd(e.hvac_modes),i={on:n.state!=="off"};i.idle=n.state!=="off"&&(e.hvac_action==="idle"||e.hvac_action==="off");const s=Object.entries(t).find(([,c])=>c===n.state)?.[0];s&&(i.mode=s),Number.isFinite(e.temperature)?i.target=e.temperature:Number.isFinite(e.target_temp_low)&&Number.isFinite(e.target_temp_high)&&(i.target=Math.round((e.target_temp_low+e.target_temp_high)/2)),Number.isFinite(e.current_temperature)&&(i.roomTemp=e.current_temperature);const o=Wd(e.fan_modes),l=Object.entries(o).find(([,c])=>c===e.fan_mode)?.[0];l&&(i.fan=l);const r=e.swing_modes||[];e.swing_mode&&r.length&&(i.swing=e.swing_mode==="off"?"off":"swing");const a=e.preset_modes||[];a.includes("sleep")&&(i.sleep=e.preset_mode==="sleep"),a.includes("eco")&&(i.eco=e.preset_mode==="eco");const h={modes:["cool","heat","dry","fan","auto"].filter(c=>t[c]),fans:Tp.filter(c=>o[c]),swing:r.includes("off")&&r.length>1,sleep:a.includes("sleep"),eco:a.includes("eco")};return{ac:i,features:h}}function Lp(n){if(Ea(n))return null;const e=Number(n.state);return Number.isFinite(e)?n.attributes?.unit_of_measurement==="°F"?(e-32)*5/9:e:null}const ih="script.light_soft_fade",Pp=.6;function Dp([n,e,t]){const i=Math.max(n,e,t)/255,s=Math.min(n,e,t)/255,o=i-s,[l,r,a]=[n/255,e/255,t/255];let h=0;return o>0&&(h=i===l?(60*(r-a)/o+360)%360:i===r?60*(a-l)/o+120:60*(l-r)/o+240),[Math.round(h*10)/10,Math.round((i>0?o/i:0)*1e3)/10]}function Ip(n,e,t,i){const s=e?.attributes||{},o={};if(t)o.hs=Dp(t);else if(Number.isFinite(n.temp))o.kelvin=Math.round(n.temp);else if(e?.state==="on"&&s.color_mode==="color_temp"&&s.color_temp_kelvin)o.kelvin=s.color_temp_kelvin;else if(e?.state==="on"&&Array.isArray(s.hs_color)&&["hs","xy","rgb","rgbw","rgbww"].includes(s.color_mode))o.hs=s.hs_color;else return null;const l=Number.isFinite(n.brightness)?n.brightness:Number.isFinite(i?.brightness)?i.brightness:e?.state==="on"&&Number.isFinite(s.brightness)?s.brightness/255:1;return o.brightness=Math.max(1,Math.min(255,Math.round(l*255))),o}function Up(n,e,t,i,s=null){const o=n.split(".")[0],l={entity_id:n},r=(d,f={},g=o)=>[g,d,{...l,...f}];if(o==="switch"||o==="fan"||o==="input_boolean"||o==="media_player")return typeof e.on!="boolean"?[]:[r(e.on?"turn_on":"turn_off")];if(o==="light"){if(e.on===!1)return[r("turn_off")];const d={};Number.isFinite(e.brightness)&&(d.brightness_pct=Math.round(e.brightness*100)),Number.isFinite(e.temp)&&(d.color_temp_kelvin=Math.round(e.temp));const f=Ep(e.color);if(f&&(d.rgb_color=f),!Object.keys(d).length&&e.on!==!0)return[];const g=Object.keys(d).length&&s?.[ih]?Ip(e,i,f,t):null;return g?[["script","turn_on",{entity_id:ih,variables:{lights:n,to:g,seconds:Pp}}]]:[r("turn_on",d)]}if(o!=="climate")return[];const a=i?.attributes||{},h=Vd(a.hvac_modes),c=Wd(a.fan_modes),u=[];if(e.on===!1)return[r("set_hvac_mode",{hvac_mode:"off"})];if(e.on===!0||e.mode){const d=!i||i.state==="off",f=Number.isFinite(t?.roomTemp)&&Number.isFinite(t?.target)&&t.roomTemp<t.target?"heat":"cool",g=e.mode||(d?f:t?.mode)||f,v=h[g]||Object.values(h)[0];v&&u.push(r("set_hvac_mode",{hvac_mode:v}))}Number.isFinite(e.target)&&u.push(r("set_temperature",{temperature:e.target})),e.fan&&c[e.fan]&&u.push(r("set_fan_mode",{fan_mode:c[e.fan]})),e.swing&&u.push(r("set_swing_mode",{swing_mode:e.swing==="off"?"off":"on"}));for(const d of["sleep","eco"])typeof e[d]=="boolean"&&u.push(r("set_preset_mode",{preset_mode:e[d]?d:"none"}));return u}const Vo=new Map;function Np(n){Vo.clear();const e=t=>t?.service===Ec&&t.id?t.id:null;for(const t of n.lights)e(t.link)&&Vo.set(t.id,{kind:"light",entity:t.link.id});for(const t of n.acs)(e(t.link)||e(t.sensor))&&Vo.set(t.id,{kind:"ac",entity:e(t.link),sensor:e(t.sensor)})}async function Op({id:n,patch:e,state:t}){const i=Vo.get(n),s=An();if(!i?.entity||!s)return;const o=Up(i.entity,e,t,s.states[i.entity],s.states);for(const[l,r,a]of o){const{entity_id:h,...c}=a;await s.callService(l,r,c,{entity_id:h})}}const $d=new Set,Fp=n=>{$d.add(n)};function kp(n,{interval:e=250}={}){const t=new Map;let i=!0;const s=()=>{const l=An();if(!l)return;const r={lights:{},acs:{},features:{}};let a=!1;for(const[h,c]of Vo){const u=c.entity?l.states[c.entity]:null,d=c.sensor?l.states[c.sensor]:null,f=t.get(h);if($d.delete(h)||i||!f||f.s!==u||f.t!==d)if(t.set(h,{s:u,t:d}),c.kind==="light"){const p=Cp(u);p&&(r.lights[h]=p,a=!0)}else{const p=u?Rp(u):null,m=p?{...p.ac}:{},w=Lp(d);w!=null&&(m.roomTemp=w),Object.keys(m).length&&(r.acs[h]=m,a=!0),p&&(r.features[h]=p.features)}}i=!1,a&&n(r)};s();const o=setInterval(s,e);return()=>clearInterval(o)}function zp(){const n=An();if(!n)return[];const e=i=>{const s=n.entities?.[i],o=s?.area_id||n.devices?.[s?.device_id]?.area_id;return o?n.areas?.[o]?.name||o:null},t=[];for(const[i,s]of Object.entries(n.states)){const o=n.entities?.[i];if(o?.hidden||o?.entity_category)continue;const l=i.split(".")[0],r=s.attributes||{},a={service:Ec,id:i,name:r.friendly_name||i,room:e(i),online:!Ea(s)};if(l==="light"){const h=r.supported_color_modes||[],c=[];h.some(u=>u!=="onoff")&&c.push("brightness"),h.includes("color_temp")&&c.push("temp"),h.some(u=>["hs","xy","rgb","rgbw","rgbww"].includes(u))&&c.push("color"),t.push({...a,kind:"light",capabilities:c,detail:`light · ${h.join(", ")||"on/off"}`})}else["switch","fan","input_boolean"].includes(l)?t.push({...a,kind:"light",capabilities:[],detail:`${l} · ${r.device_class||"on/off"}`}):l==="media_player"?t.push({...a,kind:"light",capabilities:[],detail:`media player · ${r.device_class||"on/off"}`}):l==="climate"?t.push({...a,kind:"ac",min:r.min_temp,max:r.max_temp,detail:`climate · ${(r.hvac_modes||[]).join(", ")}`}):l==="sensor"&&(r.device_class==="temperature"||["°C","°F"].includes(r.unit_of_measurement))&&t.push({...a,kind:"sensor",detail:"temperature sensor"})}return t.sort((i,s)=>i.name.localeCompare(s.name,void 0,{sensitivity:"base",numeric:!0})||i.id.localeCompare(s.id))}const Yl="house3d-data";async function Bp(){const n=An();if(!n?.callWS)return null;try{return(await n.callWS({type:"lovelace/config",url_path:Yl}))?.house3d_plan||null}catch{return null}}async function Hp(n){const e=An();if(!e?.callWS)throw new Error("Open this page from Home Assistant to save");if(!e.user?.is_admin)throw new Error("Only a Home Assistant admin can change the plan");let t=null;try{t=(await e.callWS({type:"lovelace/config",url_path:Yl}))?.house3d_plan||null}catch{}await e.callWS({type:"lovelace/config/save",url_path:Yl,config:{views:[],house3d_plan:n,house3d_plan_prev:t,saved:new Date().toISOString(),by:e.user?.name||null}})}function Gp(n){const e=An();if(!e)return[];const t=new Map;for(const o of n.lights)o.link?.service===Ec&&o.link.id&&t.set(o.link.id,[...t.get(o.link.id)||[],o.id]);const i=(o,l=new Set)=>{if(l.has(o))return[];l.add(o);const r=e.states[o]?.attributes?.entity_id;return Array.isArray(r)?r.flatMap(a=>i(a,l)):[o]},s=[];for(const[o,l]of Object.entries(e.states)){if(!Array.isArray(l.attributes?.entity_id)||!["light","switch","group","fan","media_player"].includes(o.split(".")[0]))continue;const r=[...new Set(i(o).flatMap(a=>t.get(a)||[]))];r.length>=2&&s.push({id:o,name:l.attributes.friendly_name||o,members:r})}return s.sort((o,l)=>o.members.length-l.members.length||o.name.localeCompare(l.name))}async function Vp(n,e){const t=An();if(!t)return;const i=n.split(".")[0]==="group"?"homeassistant":n.split(".")[0];await t.callService(i,e?"turn_on":"turn_off",{},{entity_id:n})}function Wp(n,{interval:e=5e3}={}){let t=null;const i=()=>{const o=An()?.states?.["sun.sun"];!o||o===t||(t=o,n({azimuth:Number(o.attributes.azimuth),elevation:Number(o.attributes.elevation),state:o.state}))};i();const s=setInterval(i,e);return()=>clearInterval(s)}const Yt=n=>An()?.states?.[n]||null;function sh(n){const e=An();return e?.devices?.[e?.entities?.[n]?.device_id]?.model||""}async function mr(n,e,t={}){const i=An();if(!i)throw new Error("Not connected to Home Assistant");await i.callService("media_player",e,t,{entity_id:n})}async function Ui(n,e,t={},i=null){const s=An();if(!s)throw new Error("Not connected to Home Assistant");await s.callService(n,e,t,i?{entity_id:i}:void 0)}function $p(n,e,{interval:t=500}={}){const i=n.lights.filter(a=>a.type==="presence"&&(a.presence||a.inBed));if(!i.length)return()=>{};const s=new Map,o=a=>a?.state==="on",l=()=>{const a=An()?.states;if(a)for(const h of i){const c=a[h.distance];let u=c?Number(c.state):NaN;const d=c?.attributes?.unit_of_measurement;d==="cm"?u/=100:d==="mm"?u/=1e3:d==="ft"&&(u*=.3048);const f={present:o(a[h.presence]),moving:o(a[h.moving]),distance:Number.isFinite(u)?Math.round(u*20)/20:null,inBed:o(a[h.inBed])},g=JSON.stringify(f);s.get(h.id)!==g&&(s.set(h.id,g),e(h.id,f))}};l();const r=setInterval(l,t);return()=>clearInterval(r)}const Zl=["ceiling","pendant","spots","floor","table","strip","switch","outlet","ceilingFan","fan","tv","soundbar","speaker","appliance","washer","dryer","fridge","presence","bike","floorFan"],Xp=["switch","outlet"],qp=["ceiling","pendant","spots","floor","table","strip","ceilingFan"],jp=n=>qp.includes(n.type)&&!(n.type==="ceilingFan"&&n.hasLight===!1)&&!(n.capabilities||[]).some(e=>e==="color"||e==="temp"),Yp=n=>typeof n.led=="string"&&/^#[0-9a-f]{6}$/i.test(n.led)?{color:n.led}:{temp:Number.isFinite(n.led)?Math.min(6500,Math.max(2200,n.led)):3e3,color:null},oh=["ceilingFan","fan","tv","soundbar","speaker","appliance","washer","dryer","fridge","presence","bike","floorFan"],Zp={switch:1.2,outlet:.3},gr={coffeeTable:.4,tv:.46,tvStand:.46,nightstand:.5,sideboard:.76,desk:.76,diningSet:.76,dresser:.84,vanity:.86,kitchen:.9,island:.93,fridge:1.92,bookshelf:n=>n.height??1.8,wardrobe:n=>n.height??2.1},Kp={coffeeTable:.58,tv:.4,tvStand:.4,nightstand:.4,sideboard:.42,desk:.65,diningSet:1,dresser:.45,vanity:.5,kitchen:.62,island:.86,fridge:.68,bookshelf:.32,wardrobe:.6},Jp={nightstand:.46,fridge:.7,coffeeTable:1.1,tv:1.7,tvStand:1.5,sideboard:1.6,desk:1.4,diningSet:1.8,dresser:1.3,vanity:1,kitchen:3,island:2,bookshelf:1,wardrobe:1.6},rh={presence:()=>.025,soundbar:()=>.035,tv:n=>.03+(n.length??1.25)*.29,table:()=>0,appliance:()=>0,speaker:()=>.1,floorFan:()=>0};function Qp([n,e],t=[],i=null){let s=null;for(const o of t){if(!(o.type in gr)||!Array.isArray(o.pos)||i&&o.level&&o.level!==i)continue;const l=(o.width??Jp[o.type])+.04,r=Kp[o.type]+.04,a=(o.rot||0)*Math.PI/180,h=n-o.pos[0],c=e-o.pos[1],u=h*Math.cos(a)-c*Math.sin(a),d=h*Math.sin(a)+c*Math.cos(a);if(Math.abs(u)>l/2||Math.abs(d)>r/2)continue;const f=typeof gr[o.type]=="function"?gr[o.type](o):gr[o.type];(!s||f>s.top)&&(s={type:o.type,top:f})}return s}function em([n,e],t,i=[]){const s=(a,h)=>t.some(c=>a>c.x&&a<c.x+c.w&&h>c.z&&h<c.z+c.d),o=(a,h)=>i.some(c=>(c.type==="open"||c.type==="door")&&a>=Math.min(c.from[0],c.to[0])-.01&&a<=Math.max(c.from[0],c.to[0])+.01&&h>=Math.min(c.from[1],c.to[1])-.01&&h<=Math.max(c.from[1],c.to[1])+.01);let l=null;const r=.05;for(const a of t){const h=[[a.x,a.x+a.w,a.z,"x",[0,-1],0],[a.x,a.x+a.w,a.z+a.d,"x",[0,1],180],[a.z,a.z+a.d,a.x,"z",[-1,0],90],[a.z,a.z+a.d,a.x+a.w,"z",[1,0],-90]];for(const[c,u,d,f,[g,v],p]of h)for(let m=c+.1;m<=u-.1+1e-6;m+=r){const[w,x]=f==="x"?[m,d]:[d,m];if(s(w+g*.06,x+v*.06)||o(w,x))continue;const C=Math.hypot(n-w,e-x);(!l||C<l.d)&&(l={d:C,pos:[Math.round(w*1e3)/1e3,Math.round(x*1e3)/1e3],rot:p})}}return l}const ah=["north","south","east","west"];class Kl extends Error{}const Jl=Zl,Qo=["tuya","link","sensor"];function tm(n){return n?.link?.service&&n.link.id?{service:n.link.service,id:n.link.id}:n?.tuya?.deviceId?{service:"smartlife",id:n.tuya.deviceId}:null}const Ci=n=>!!tm(n),_b={smartlife:{name:"Smart Life",short:"Smart Life"},homeassistant:{name:"Home Assistant",short:"Home Assistant"},hue:{name:"Philips Hue",short:"Hue"},homekit:{name:"Apple Home",short:"Apple Home"}},Go=["oak","walnut","tile","stone"],ha=.3;function Tc(n){const e=Array.isArray(n?.levels)?n.levels.filter(t=>t&&typeof t.id=="string"&&t.id):[];return e.length?e:[{id:"main",name:"Ground floor"}]}async function Xd(){const n=window.__HOUSE_BOOT__;if(n?.config)return n.config;if(!new URLSearchParams(location.search).get("plan")){const i=await Bp();if(i)return i}const e=n?.plan!=="custom"&&n?.plan||new URLSearchParams(location.search).get("plan")||"demo",t=await fetch(`./plans/${e}.json`,{cache:"no-cache"});if(!t.ok)throw new Kl(`Plan "${e}" not found (HTTP ${t.status})`);try{return await t.json()}catch(i){throw new Kl(`Plan "${e}" is not valid JSON: ${i.message}`)}}async function xb(){return Ac(await Xd())}function an(n,e){if(!n)throw new Kl(e)}const vr=n=>Array.isArray(n)&&n.length===2&&n.every(Number.isFinite);function Ac(n){an(n&&typeof n=="object","Plan must be a JSON object"),an(Array.isArray(n.rooms)&&n.rooms.length>0,'Plan needs at least one room in "rooms"');const e=new Set,t=(_,y)=>{an(typeof _=="string"&&_,`${y} is missing an "id"`),an(!e.has(_),`Duplicate id "${_}"`),e.add(_)},i=n.wallHeight??2.6,s=new Set;let o=0;const l=Tc(n).map(_=>{an(!s.has(_.id),`Duplicate floor id "${_.id}"`),s.add(_.id);const y=Number.isFinite(_.wallHeight)&&_.wallHeight>0?_.wallHeight:i,E={id:_.id,name:_.name||_.id,wallHeight:y,elevation:o};return o+=y+ha,E}),r=l[0].id,a=(_,y)=>_.level==null?r:(an(s.has(_.level),`${y} is on unknown floor "${_.level}"`),_.level),h=[],c=n.rooms.map(_=>{t(_.id,"A room"),an(Array.isArray(_.rect)&&_.rect.length===4&&_.rect.every(Number.isFinite),`Room "${_.id}" needs "rect": [x, z, width, depth]`);const[y,E,F,K]=_.rect;return an(F>0&&K>0,`Room "${_.id}" has an empty rect`),{id:_.id,partOf:_.partOf||null,name:_.name||_.id,x:y,z:E,w:F,d:K,floor:_.floor||"oak",level:a(_,`Room "${_.id}"`),hidden:_.hidden===!0,active:_.active!==!1,showHuman:_.showHuman!==!1}}),u=new Map(c.filter(_=>!_.partOf).map(_=>[_.id,_]));for(const _ of c){const y=_.partOf?u.get(_.partOf):_;an(y,`Room "${_.id}" is part of unknown room "${_.partOf}"`),h.push({id:y.id,part:_.id,name:y.name,x:_.x,z:_.z,w:_.w,d:_.d,floor:_.partOf?y.floor:_.floor,level:y.level,active:y.active})}const d=[...u.values()].map(_=>{const y=h.filter(A=>A.id===_.id),E=Math.min(...y.map(A=>A.x)),F=Math.min(...y.map(A=>A.z)),K=Math.max(...y.map(A=>A.x+A.w)),z=Math.max(...y.map(A=>A.z+A.d));return{id:_.id,name:_.name,x:E,z:F,w:K-E,d:z-F,floor:_.floor,level:_.level,hidden:_.hidden,active:_.active,showHuman:_.showHuman}}),f=new Set(d.map(_=>_.id)),g=new Map(c.map(_=>[_.id,_.partOf||_.id])),v=new Map(d.map(_=>[_.id,_.level])),p=(n.openings||[]).map((_,y)=>(an(vr(_.from)&&vr(_.to),`Opening #${y+1} needs "from" and "to" points`),an(_.from[0]===_.to[0]||_.from[1]===_.to[1],`Opening #${y+1} must be axis-aligned`),{type:_.type||"door",from:_.from,to:_.to,sill:_.sill??.85,head:_.head??2.1,level:a(_,`Opening #${y+1}`)})),m=(n.lights||[]).map(_=>{const y={..._,room:g.get(_.room)??_.room};return t(y.id,"A light"),an(f.has(y.room),`Light "${y.id}" refers to unknown room "${y.room}"`),an(Zl.includes(y.type),`Light "${y.id}" has unknown type "${y.type}" (use ${Zl.join(", ")})`),an(vr(y.pos),`Light "${y.id}" needs "pos": [x, z]`),{...y,name:y.name||y.id,rot:y.rot||0,capabilities:y.capabilities||[],level:v.get(y.room),...x(y)}}),w=new Set(m.map(_=>_.id));for(const _ of m)an(!_.poweredBy||w.has(_.poweredBy),`"${_.id}" is powered by unknown "${_.poweredBy}"`),an(_.poweredBy!==_.id,`"${_.id}" cannot power itself`);function x(_){const y=Xp.includes(_.type),E=!!(_.link?.id||_.tuya?.deviceId),F={plate:y,dumb:!y&&!E&&(!!_.poweredBy||oh.includes(_.type)),device:oh.includes(_.type),poweredBy:_.poweredBy||null};if(y){F.capabilities=[];const K=em(_.pos,h.filter(z=>z.id===_.room),p);K&&K.d<.6&&(F.pos=K.pos,F.rot=K.rot),F.y=_.y??Zp[_.type]}if((F.dumb||F.device)&&(F.capabilities=[]),_.type==="tv"&&(F.color=_.color||"#7fb0ff"),_.type==="washer"&&(F.color=_.color||"#9cc8ff"),_.type==="dryer"&&(F.color=_.color||"#ffb27a"),_.type==="bike"&&(F.color=_.color||"#5dff9a"),rh[_.type]&&_.ySnap!==!1){const K=Qp(_.pos,n.furniture||[],_.level);K&&(F.surface=K,F.y=Math.round((K.top+rh[_.type](_))*1e3)/1e3)}return F}const C=(n.acs||[]).map(_=>{const y={..._,room:g.get(_.room)??_.room};return t(y.id,"An AC"),an(f.has(y.room),`AC "${y.id}" refers to unknown room "${y.room}"`),an(vr(y.pos),`AC "${y.id}" needs "pos": [x, z]`),an(ah.includes(y.wall),`AC "${y.id}" needs "wall": one of ${ah.join(", ")}`),{...y,name:y.name||y.id,type:y.type==="thermostat"?"thermostat":"ac",y:y.y??(y.type==="thermostat"?1.5:2.2),min:y.min??16,max:y.max??30,level:v.get(y.room)}}),I=(n.scenes||[]).map(_=>(an(typeof _.id=="string"&&_.id,'A scene is missing an "id"'),{id:_.id,name:_.name||_.id,icon:_.icon||"sun",lights:_.lights||{},acs:_.acs||{},toggle:_.toggle===!0})),D=(n.furniture||[]).map((_,y)=>{const E=a(_,`Furniture #${y+1}`),F=l.find(K=>K.id===E).wallHeight;return _.type==="stairs"&&_.height==null?{..._,level:E,height:F+ha}:{..._,level:E}}),O=_=>({minX:Math.min(..._.map(y=>y.x)),minZ:Math.min(..._.map(y=>y.z)),maxX:Math.max(..._.map(y=>y.x+y.w)),maxZ:Math.max(..._.map(y=>y.z+y.d))}),Q=O(d);for(const _ of l){const y=d.filter(E=>E.level===_.id);_.bounds=y.length?O(y):Q}return{name:n.name||"Home",wallHeight:i,interiorWallHeight:n.interiorWallHeight??1.25,camera:{azimuth:n.camera?.azimuth??34,elevation:n.camera?.elevation??47},outdoorTemp:n.outdoorTemp??27,north:Number.isFinite(n.north)?n.north:0,levels:l,rooms:d,roomParts:h,openings:p,furniture:D,lights:m,acs:C,scenes:I,bounds:Q}}const yb=!1,lh=new URLSearchParams(location.search),nm=lh.get("platform")||(lh.get("mode")==="editor"&&innerWidth>=900?"web":"ios"),Wn=nm==="ios",qd=()=>!!An();function Mb(){}function wb(){}const ni=window.house=window.house||{};async function im(n,e={}){if(n==="command")return Op(e);if(n==="services.info")return{homeassistant:{connected:qd(),name:"This Home Assistant"}};if(n==="devices.all")return{devices:zp(),errors:{}};if(n==="savePlan")return await Hp(e.config),{ok:!0};throw new Error("Not available in Home Assistant")}const ch="house-control:state:v1",jd=["cool","heat","dry","fan","auto"],Yd=["auto","low","medium","high","turbo"],sm=["swing","l1","l2","l3","l4","l5","off"],za=(n,e,t)=>Math.min(t,Math.max(e,n));function om(n){return{on:!1,brightness:.8,temp:3e3,color:n.color||null}}const Zd=n=>!n.plate&&!n.dumb&&!n.device,Ba=n=>Zd(n)&&!n.critical;function rm(n,e){return{on:!1,target:24,mode:"cool",fan:"auto",swing:"swing",sleep:!1,eco:!1,roomTemp:Math.min(e-2,27),idle:!1}}function am(n){const e=new Set,t=new Map(n.lights.map(A=>[A.id,A])),i=new Map(n.acs.map(A=>[A.id,A])),s={lights:{},acs:{},scene:null};for(const A of n.lights)s.lights[A.id]=om(A);for(const A of n.acs)s.acs[A.id]=rm(A,n.outdoorTemp);const o={};let l=!1;try{const A=JSON.parse(localStorage.getItem(ch)||"null");if(A&&A.home===n.name){for(const[S,M]of Object.entries(A.lights||{}))s.lights[S]&&Object.assign(s.lights[S],M);for(const[S,M]of Object.entries(A.acs||{}))s.acs[S]&&Object.assign(s.acs[S],M);for(const[S,M]of Object.entries(A.features||{}))s.acs[S]&&(o[S]=M);s.scene=A.scene||null,l=!0}}catch{}for(const A of n.lights)jp(A)&&Object.assign(s.lights[A.id],Yp(A));let r=0;function a(){clearTimeout(r),r=setTimeout(()=>{try{localStorage.setItem(ch,JSON.stringify({home:n.name,...s,features:o}))}catch{}},200)}const h=n.lights.filter(A=>A.dumb&&A.poweredBy);function c(){for(const A of h)s.lights[A.id].on=!!s.lights[A.poweredBy]?.on}function u(A){c();for(const S of e)S(A);A.type!=="tick"&&(a(),K(),A.adopted||(s.lights,s.acs,s.scene,A.source??z.source,void 0))}const d={light:300,ac:900},f=new Map,g={light:2500,ac:6e3},v=new Map,p=A=>typeof A=="string"&&/^#[0-9a-f]{6}$/i.test(A)?[1,3,5].map(S=>parseInt(A.slice(S,S+2),16)):null,m=(A,S,M)=>{if(A===S)return!0;if(typeof A=="number"&&typeof S=="number")return Math.abs(A-S)<(M==="temp"?60:M==="target"?.5:.015);const L=p(A),U=p(S);return!!(L&&U&&L.every(($,N)=>Math.abs($-U[N])<=8))};function w(A,S){const M=v.get(A)||{want:{},timer:0};Object.assign(M.want,S),clearTimeout(M.timer),M.timer=0,v.set(A,M)}function x(A,S){const M=v.get(S);M&&(clearTimeout(M.timer),M.timer=setTimeout(()=>{v.get(S)===M&&v.delete(S),z.onSettled?.(S)},g[A]))}function C(A,S){const M=v.get(A);if(!M)return S;const L={};for(const[U,$]of Object.entries(S))U in M.want?m($,M.want[U],U)&&(delete M.want[U],L[U]=$):L[U]=$;return L}function I(A,S,M){if(!qd())return Promise.resolve();const L=A==="light"?s.lights[S]:s.acs[S],U=im("command",{id:S,patch:M,state:{...L}});return Promise.race([U,new Promise($=>setTimeout($,2e4))])}function D(A,S,M,L){const U=f.get(S);if(U){U.pending={...U.pending,...M},U.before={...L,...U.before};return}const $={pending:null,before:null};f.set(S,$),O(A,S,M,L,$)}function O(A,S,M,L,U){const $=performance.now();I(A,S,M).catch(N=>Q(A,S,M,L,U,N)).then(()=>setTimeout(()=>{if(!U.pending){f.delete(S),x(A,S);return}const[N,te]=[U.pending,U.before];U.pending=U.before=null,O(A,S,N,te,U)},Math.max(0,d[A]-(performance.now()-$))))}function Q(A,S,M,L,U,$){const N=A==="light"?s.lights[S]:s.acs[S];let te=!1;for(const q of $.detail?.failed||Object.keys(M))if(q in M){if(U.pending&&q in U.pending){U.before[q]=L[q];continue}N[q]===M[q]&&(N[q]=L[q],te=!0)}te&&u({type:A,id:S,reverted:!0}),z.onDeviceError?.(S,$.message)}function _(A,S){const M=t.get(A).capabilities,L={};return"on"in S&&(L.on=!!S.on),"brightness"in S&&M.includes("brightness")&&(L.brightness=za(S.brightness,.05,1)),"temp"in S&&M.includes("temp")&&(L.temp=za(S.temp,2200,6500),L.color=null),"color"in S&&M.includes("color")&&(L.color=S.color),L}function y(A,S,{remote:M=!1}={}){const L=s.lights[A];if(!L)return!1;const U=_(A,S),$=Object.fromEntries(Object.entries(U).filter(([te,q])=>L[te]!==q));if(!M&&t.get(A).tuya?.sceneSwitch&&"on"in U&&($.on=U.on),!Object.keys($).length)return!1;const N=Object.fromEntries(Object.keys($).map(te=>[te,L[te]]));return Object.assign(L,U),M||(w(A,$),D("light",A,$,N)),!0}function E(A,S,{remote:M=!1}={}){const L=s.acs[A],U=i.get(A);if(!L)return!1;const $={...S};"target"in $&&($.target=za(Math.round($.target),U.min,U.max)),!M&&$.on===!0&&!L.on&&($.idle=!1);const N=Object.fromEntries(Object.entries($).filter(([we,se])=>L[we]!==se));if(!Object.keys(N).length)return!1;const te=Object.fromEntries(Object.keys(N).map(we=>[we,L[we]]));Object.assign(L,$);const{roomTemp:q,idle:ie,...de}=N;return!M&&Object.keys(de).length&&(w(A,de),D("ac",A,de,te)),!0}function F(A,S="lights"){const M=A[S]||{},L=Object.keys(S==="lights"?s.lights:s.acs),U=$=>S==="lights"?Ba(t.get($))?M["*"]?.on:void 0:i.get($)?.critical?void 0:M["*"]?.on;return L.filter($=>(M[$]?.on??U($))===!0)}function K(){const A=Object.entries(s.lights).filter(([M])=>Zd(t.get(M))).map(([,M])=>M),S=Object.entries(s.acs).filter(([,M])=>M.on);return{lightsOn:A.filter(M=>M.on).length,lightsTotal:A.length,acOn:S.length,acTarget:S.length?S[0][1].target:null,acMode:S.length?S[0][1].mode:null}}const z={state:s,config:n,restored:l,lightCfg:t,acCfg:i,summary:K,onDeviceError:null,source:null,acFeatures(A){return o[A]||{modes:jd,fans:Yd,sleep:!0,eco:!0,swing:!0}},on(A){return e.add(A),()=>e.delete(A)},setLight(A,S){const M=t.get(A);if(M?.dumb){M.poweredBy&&"on"in S&&z.setLight(M.poweredBy,{on:S.on});return}y(A,S)&&(s.scene=null,u({type:"light",id:A}))},toggleLight(A){z.setLight(A,{on:!s.lights[A].on})},setAllLights(A){let S=!1;for(const M of Object.keys(s.lights))Ba(t.get(M))&&(S=y(M,{on:A})||S);S&&(s.scene=null,u({type:"bulk"}))},setAC(A,S){E(A,S)&&u({type:"ac",id:A})},sceneActive(A){const S=n.scenes.find(M=>M.id===A);return S?.toggle?F(S).some(M=>s.lights[M]?.on):s.scene===A},applyScene(A){const S=n.scenes.find(M=>M.id===A);if(S){if(S.toggle&&z.sceneActive(A)){for(const M of F(S))y(M,{on:!1});for(const M of F(S,"acs"))E(M,{on:!1});s.scene===A&&(s.scene=null),u({type:"bulk"});return}for(const M of Object.keys(s.lights)){if(t.get(M).dumb)continue;const L={...Ba(t.get(M))?S.lights["*"]||{}:{},...S.lights[M]||{}};!("color"in L)&&"temp"in L&&(L.color=null),y(M,L)}for(const M of Object.keys(s.acs)){const L={...i.get(M).critical?{}:S.acs["*"]||{},...S.acs[M]||{}};Object.keys(L).length&&E(M,L)}s.scene=A,u({type:"bulk",scene:A})}},share(){s.lights,s.acs,s.scene},adopt(A){let S=!1;for(const[L,U]of Object.entries(A.lights||{}))S=y(L,U,{remote:!0})||S;for(const[L,U]of Object.entries(A.acs||{}))S=E(L,U,{remote:!0})||S;const M=A.scene??null;M!==s.scene&&(s.scene=M,S=!0),S&&u({type:"bulk",remote:!0,adopted:!0,source:A.source||null})},applyRemote(A){let S=!1;for(const[M,L]of Object.entries(A.lights||{}))S=y(M,C(M,L),{remote:!0})||S;for(const[M,L]of Object.entries(A.acs||{}))S=E(M,C(M,L),{remote:!0})||S;for(const[M,L]of Object.entries(A.features||{}))!s.acs[M]||JSON.stringify(o[M])===JSON.stringify(L)||(o[M]=L,S=!0);S&&u({type:"bulk",remote:!0})}};return setInterval(()=>{let A=!1;for(const[S,M]of Object.entries(s.acs)){const L=i.get(S);if(L.tuya?.sensorId||L.sensor?.id||L.link?.id)continue;const U=Math.min(n.outdoorTemp-2,27),$=M.on&&M.mode!=="fan"?M.target:U,N=M.on?.2:.1,te=Math.abs($-M.roomTemp)<=N?$:M.roomTemp+Math.sign($-M.roomTemp)*N;te!==M.roomTemp&&(M.roomTemp=Math.round(te*10)/10,A=!0)}if(A){for(const S of e)S({type:"tick"});a()}},3e3),z}/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Cc="160",lm=0,hh=1,cm=2,Rc=1,hm=2,Gi=3,us=0,jn=1,Jt=2,Xi=0,co=1,ua=2,uh=3,dh=4,um=5,Ss=100,dm=101,fm=102,fh=103,ph=104,pm=200,mm=201,gm=202,vm=203,Ql=204,ec=205,_m=206,xm=207,ym=208,Mm=209,wm=210,bm=211,Sm=212,Em=213,Tm=214,Am=0,Cm=1,Rm=2,da=3,Lm=4,Pm=5,Dm=6,Im=7,Kd=0,Um=1,Nm=2,cs=0,Jd=1,Qd=2,ef=3,Lc=4,Om=5,tf=6,nf=300,uo=301,fo=302,tc=303,nc=304,Ta=306,fa=1e3,pi=1001,ic=1002,zn=1003,mh=1004,Ha=1005,$n=1006,Fm=1007,er=1008,hs=1009,km=1010,zm=1011,Pc=1012,sf=1013,as=1014,ls=1015,vi=1016,of=1017,rf=1018,Ts=1020,Bm=1021,mi=1023,Hm=1024,Gm=1025,As=1026,po=1027,Vm=1028,af=1029,Wm=1030,lf=1031,cf=1033,Ga=33776,Va=33777,Wa=33778,$a=33779,gh=35840,vh=35841,_h=35842,xh=35843,hf=36196,yh=37492,Mh=37496,wh=37808,bh=37809,Sh=37810,Eh=37811,Th=37812,Ah=37813,Ch=37814,Rh=37815,Lh=37816,Ph=37817,Dh=37818,Ih=37819,Uh=37820,Nh=37821,Xa=36492,Oh=36494,Fh=36495,$m=36283,kh=36284,zh=36285,Bh=36286,uf=3e3,Cs=3001,Xm=3200,qm=3201,df=0,jm=1,ri="",nn="srgb",qi="srgb-linear",Dc="display-p3",Aa="display-p3-linear",pa="linear",qt="srgb",ma="rec709",ga="p3",Fs=7680,Hh=519,Ym=512,Zm=513,Km=514,ff=515,Jm=516,Qm=517,e0=518,t0=519,sc=35044,Gh=35048,Vh="300 es",oc=1035,$i=2e3,va=2001;class _o{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const o=s.indexOf(t);o!==-1&&s.splice(o,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const i=this._listeners[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let o=0,l=s.length;o<l;o++)s[o].call(this,e);e.target=null}}}const Cn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Wh=1234567;const Wo=Math.PI/180,mo=180/Math.PI;function Li(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Cn[n&255]+Cn[n>>8&255]+Cn[n>>16&255]+Cn[n>>24&255]+"-"+Cn[e&255]+Cn[e>>8&255]+"-"+Cn[e>>16&15|64]+Cn[e>>24&255]+"-"+Cn[t&63|128]+Cn[t>>8&255]+"-"+Cn[t>>16&255]+Cn[t>>24&255]+Cn[i&255]+Cn[i>>8&255]+Cn[i>>16&255]+Cn[i>>24&255]).toLowerCase()}function cn(n,e,t){return Math.max(e,Math.min(t,n))}function Ic(n,e){return(n%e+e)%e}function n0(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function i0(n,e,t){return n!==e?(t-n)/(e-n):0}function $o(n,e,t){return(1-t)*n+t*e}function s0(n,e,t,i){return $o(n,e,1-Math.exp(-t*i))}function o0(n,e=1){return e-Math.abs(Ic(n,e*2)-e)}function r0(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function a0(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function l0(n,e){return n+Math.floor(Math.random()*(e-n+1))}function c0(n,e){return n+Math.random()*(e-n)}function h0(n){return n*(.5-Math.random())}function u0(n){n!==void 0&&(Wh=n);let e=Wh+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function d0(n){return n*Wo}function f0(n){return n*mo}function rc(n){return(n&n-1)===0&&n!==0}function p0(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function _a(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function m0(n,e,t,i,s){const o=Math.cos,l=Math.sin,r=o(t/2),a=l(t/2),h=o((e+i)/2),c=l((e+i)/2),u=o((e-i)/2),d=l((e-i)/2),f=o((i-e)/2),g=l((i-e)/2);switch(s){case"XYX":n.set(r*c,a*u,a*d,r*h);break;case"YZY":n.set(a*d,r*c,a*u,r*h);break;case"ZXZ":n.set(a*u,a*d,r*c,r*h);break;case"XZX":n.set(r*c,a*g,a*f,r*h);break;case"YXY":n.set(a*f,r*c,a*g,r*h);break;case"ZYZ":n.set(a*g,a*f,r*c,r*h);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Ti(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Wt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const ji={DEG2RAD:Wo,RAD2DEG:mo,generateUUID:Li,clamp:cn,euclideanModulo:Ic,mapLinear:n0,inverseLerp:i0,lerp:$o,damp:s0,pingpong:o0,smoothstep:r0,smootherstep:a0,randInt:l0,randFloat:c0,randFloatSpread:h0,seededRandom:u0,degToRad:d0,radToDeg:f0,isPowerOfTwo:rc,ceilPowerOfTwo:p0,floorPowerOfTwo:_a,setQuaternionFromProperEuler:m0,normalize:Wt,denormalize:Ti};class xe{constructor(e=0,t=0){xe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(cn(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),o=this.x-e.x,l=this.y-e.y;return this.x=o*i-l*s+e.x,this.y=o*s+l*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Tt{constructor(e,t,i,s,o,l,r,a,h){Tt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,o,l,r,a,h)}set(e,t,i,s,o,l,r,a,h){const c=this.elements;return c[0]=e,c[1]=s,c[2]=r,c[3]=t,c[4]=o,c[5]=a,c[6]=i,c[7]=l,c[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,o=this.elements,l=i[0],r=i[3],a=i[6],h=i[1],c=i[4],u=i[7],d=i[2],f=i[5],g=i[8],v=s[0],p=s[3],m=s[6],w=s[1],x=s[4],C=s[7],I=s[2],D=s[5],O=s[8];return o[0]=l*v+r*w+a*I,o[3]=l*p+r*x+a*D,o[6]=l*m+r*C+a*O,o[1]=h*v+c*w+u*I,o[4]=h*p+c*x+u*D,o[7]=h*m+c*C+u*O,o[2]=d*v+f*w+g*I,o[5]=d*p+f*x+g*D,o[8]=d*m+f*C+g*O,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],o=e[3],l=e[4],r=e[5],a=e[6],h=e[7],c=e[8];return t*l*c-t*r*h-i*o*c+i*r*a+s*o*h-s*l*a}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],o=e[3],l=e[4],r=e[5],a=e[6],h=e[7],c=e[8],u=c*l-r*h,d=r*a-c*o,f=h*o-l*a,g=t*u+i*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=u*v,e[1]=(s*h-c*i)*v,e[2]=(r*i-s*l)*v,e[3]=d*v,e[4]=(c*t-s*a)*v,e[5]=(s*o-r*t)*v,e[6]=f*v,e[7]=(i*a-h*t)*v,e[8]=(l*t-i*o)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,o,l,r){const a=Math.cos(o),h=Math.sin(o);return this.set(i*a,i*h,-i*(a*l+h*r)+l+e,-s*h,s*a,-s*(-h*l+a*r)+r+t,0,0,1),this}scale(e,t){return this.premultiply(qa.makeScale(e,t)),this}rotate(e){return this.premultiply(qa.makeRotation(-e)),this}translate(e,t){return this.premultiply(qa.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const qa=new Tt;function pf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function xa(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function g0(){const n=xa("canvas");return n.style.display="block",n}const $h={};function Xo(n){n in $h||($h[n]=!0,console.warn(n))}const Xh=new Tt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),qh=new Tt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),_r={[qi]:{transfer:pa,primaries:ma,toReference:n=>n,fromReference:n=>n},[nn]:{transfer:qt,primaries:ma,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[Aa]:{transfer:pa,primaries:ga,toReference:n=>n.applyMatrix3(qh),fromReference:n=>n.applyMatrix3(Xh)},[Dc]:{transfer:qt,primaries:ga,toReference:n=>n.convertSRGBToLinear().applyMatrix3(qh),fromReference:n=>n.applyMatrix3(Xh).convertLinearToSRGB()}},v0=new Set([qi,Aa]),Vt={enabled:!0,_workingColorSpace:qi,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!v0.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;const i=_r[e].toReference,s=_r[t].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return _r[n].primaries},getTransfer:function(n){return n===ri?pa:_r[n].transfer}};function ho(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ja(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let ks;class mf{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{ks===void 0&&(ks=xa("canvas")),ks.width=e.width,ks.height=e.height;const i=ks.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=ks}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=xa("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),o=s.data;for(let l=0;l<o.length;l++)o[l]=ho(o[l]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(ho(t[i]/255)*255):t[i]=ho(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let _0=0;class gf{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:_0++}),this.uuid=Li(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let o;if(Array.isArray(s)){o=[];for(let l=0,r=s.length;l<r;l++)s[l].isDataTexture?o.push(Ya(s[l].image)):o.push(Ya(s[l]))}else o=Ya(s);i.url=o}return t||(e.images[this.uuid]=i),i}}function Ya(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?mf.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let x0=0;class Yn extends _o{constructor(e=Yn.DEFAULT_IMAGE,t=Yn.DEFAULT_MAPPING,i=pi,s=pi,o=$n,l=er,r=mi,a=hs,h=Yn.DEFAULT_ANISOTROPY,c=ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:x0++}),this.uuid=Li(),this.name="",this.source=new gf(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=o,this.minFilter=l,this.anisotropy=h,this.format=r,this.internalFormat=null,this.type=a,this.offset=new xe(0,0),this.repeat=new xe(1,1),this.center=new xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof c=="string"?this.colorSpace=c:(Xo("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=c===Cs?nn:ri),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==nf)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case fa:e.x=e.x-Math.floor(e.x);break;case pi:e.x=e.x<0?0:1;break;case ic:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case fa:e.y=e.y-Math.floor(e.y);break;case pi:e.y=e.y<0?0:1;break;case ic:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Xo("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===nn?Cs:uf}set encoding(e){Xo("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===Cs?nn:ri}}Yn.DEFAULT_IMAGE=null;Yn.DEFAULT_MAPPING=nf;Yn.DEFAULT_ANISOTROPY=1;class $t{constructor(e=0,t=0,i=0,s=1){$t.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,o=this.w,l=e.elements;return this.x=l[0]*t+l[4]*i+l[8]*s+l[12]*o,this.y=l[1]*t+l[5]*i+l[9]*s+l[13]*o,this.z=l[2]*t+l[6]*i+l[10]*s+l[14]*o,this.w=l[3]*t+l[7]*i+l[11]*s+l[15]*o,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,o;const a=e.elements,h=a[0],c=a[4],u=a[8],d=a[1],f=a[5],g=a[9],v=a[2],p=a[6],m=a[10];if(Math.abs(c-d)<.01&&Math.abs(u-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(c+d)<.1&&Math.abs(u+v)<.1&&Math.abs(g+p)<.1&&Math.abs(h+f+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(h+1)/2,C=(f+1)/2,I=(m+1)/2,D=(c+d)/4,O=(u+v)/4,Q=(g+p)/4;return x>C&&x>I?x<.01?(i=0,s=.707106781,o=.707106781):(i=Math.sqrt(x),s=D/i,o=O/i):C>I?C<.01?(i=.707106781,s=0,o=.707106781):(s=Math.sqrt(C),i=D/s,o=Q/s):I<.01?(i=.707106781,s=.707106781,o=0):(o=Math.sqrt(I),i=O/o,s=Q/o),this.set(i,s,o,t),this}let w=Math.sqrt((p-g)*(p-g)+(u-v)*(u-v)+(d-c)*(d-c));return Math.abs(w)<.001&&(w=1),this.x=(p-g)/w,this.y=(u-v)/w,this.z=(d-c)/w,this.w=Math.acos((h+f+m-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class y0 extends _o{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new $t(0,0,e,t),this.scissorTest=!1,this.viewport=new $t(0,0,e,t);const s={width:e,height:t,depth:1};i.encoding!==void 0&&(Xo("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===Cs?nn:ri),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:$n,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new Yn(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(e,t,i=1){(this.width!==e||this.height!==t||this.depth!==i)&&(this.width=e,this.height=t,this.depth=i,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new gf(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ei extends y0{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class vf extends Yn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=zn,this.minFilter=zn,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class M0 extends Yn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=zn,this.minFilter=zn,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class rr{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,o,l,r){let a=i[s+0],h=i[s+1],c=i[s+2],u=i[s+3];const d=o[l+0],f=o[l+1],g=o[l+2],v=o[l+3];if(r===0){e[t+0]=a,e[t+1]=h,e[t+2]=c,e[t+3]=u;return}if(r===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=v;return}if(u!==v||a!==d||h!==f||c!==g){let p=1-r;const m=a*d+h*f+c*g+u*v,w=m>=0?1:-1,x=1-m*m;if(x>Number.EPSILON){const I=Math.sqrt(x),D=Math.atan2(I,m*w);p=Math.sin(p*D)/I,r=Math.sin(r*D)/I}const C=r*w;if(a=a*p+d*C,h=h*p+f*C,c=c*p+g*C,u=u*p+v*C,p===1-r){const I=1/Math.sqrt(a*a+h*h+c*c+u*u);a*=I,h*=I,c*=I,u*=I}}e[t]=a,e[t+1]=h,e[t+2]=c,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,o,l){const r=i[s],a=i[s+1],h=i[s+2],c=i[s+3],u=o[l],d=o[l+1],f=o[l+2],g=o[l+3];return e[t]=r*g+c*u+a*f-h*d,e[t+1]=a*g+c*d+h*u-r*f,e[t+2]=h*g+c*f+r*d-a*u,e[t+3]=c*g-r*u-a*d-h*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,o=e._z,l=e._order,r=Math.cos,a=Math.sin,h=r(i/2),c=r(s/2),u=r(o/2),d=a(i/2),f=a(s/2),g=a(o/2);switch(l){case"XYZ":this._x=d*c*u+h*f*g,this._y=h*f*u-d*c*g,this._z=h*c*g+d*f*u,this._w=h*c*u-d*f*g;break;case"YXZ":this._x=d*c*u+h*f*g,this._y=h*f*u-d*c*g,this._z=h*c*g-d*f*u,this._w=h*c*u+d*f*g;break;case"ZXY":this._x=d*c*u-h*f*g,this._y=h*f*u+d*c*g,this._z=h*c*g+d*f*u,this._w=h*c*u-d*f*g;break;case"ZYX":this._x=d*c*u-h*f*g,this._y=h*f*u+d*c*g,this._z=h*c*g-d*f*u,this._w=h*c*u+d*f*g;break;case"YZX":this._x=d*c*u+h*f*g,this._y=h*f*u+d*c*g,this._z=h*c*g-d*f*u,this._w=h*c*u-d*f*g;break;case"XZY":this._x=d*c*u-h*f*g,this._y=h*f*u-d*c*g,this._z=h*c*g+d*f*u,this._w=h*c*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+l)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],o=t[8],l=t[1],r=t[5],a=t[9],h=t[2],c=t[6],u=t[10],d=i+r+u;if(d>0){const f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(c-a)*f,this._y=(o-h)*f,this._z=(l-s)*f}else if(i>r&&i>u){const f=2*Math.sqrt(1+i-r-u);this._w=(c-a)/f,this._x=.25*f,this._y=(s+l)/f,this._z=(o+h)/f}else if(r>u){const f=2*Math.sqrt(1+r-i-u);this._w=(o-h)/f,this._x=(s+l)/f,this._y=.25*f,this._z=(a+c)/f}else{const f=2*Math.sqrt(1+u-i-r);this._w=(l-s)/f,this._x=(o+h)/f,this._y=(a+c)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(cn(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,o=e._z,l=e._w,r=t._x,a=t._y,h=t._z,c=t._w;return this._x=i*c+l*r+s*h-o*a,this._y=s*c+l*a+o*r-i*h,this._z=o*c+l*h+i*a-s*r,this._w=l*c-i*r-s*a-o*h,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,s=this._y,o=this._z,l=this._w;let r=l*e._w+i*e._x+s*e._y+o*e._z;if(r<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,r=-r):this.copy(e),r>=1)return this._w=l,this._x=i,this._y=s,this._z=o,this;const a=1-r*r;if(a<=Number.EPSILON){const f=1-t;return this._w=f*l+t*this._w,this._x=f*i+t*this._x,this._y=f*s+t*this._y,this._z=f*o+t*this._z,this.normalize(),this}const h=Math.sqrt(a),c=Math.atan2(h,r),u=Math.sin((1-t)*c)/h,d=Math.sin(t*c)/h;return this._w=l*u+this._w*d,this._x=i*u+this._x*d,this._y=s*u+this._y*d,this._z=o*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=Math.random(),t=Math.sqrt(1-e),i=Math.sqrt(e),s=2*Math.PI*Math.random(),o=2*Math.PI*Math.random();return this.set(t*Math.cos(s),i*Math.sin(o),i*Math.cos(o),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class V{constructor(e=0,t=0,i=0){V.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(jh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(jh.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,o=e.elements;return this.x=o[0]*t+o[3]*i+o[6]*s,this.y=o[1]*t+o[4]*i+o[7]*s,this.z=o[2]*t+o[5]*i+o[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,o=e.elements,l=1/(o[3]*t+o[7]*i+o[11]*s+o[15]);return this.x=(o[0]*t+o[4]*i+o[8]*s+o[12])*l,this.y=(o[1]*t+o[5]*i+o[9]*s+o[13])*l,this.z=(o[2]*t+o[6]*i+o[10]*s+o[14])*l,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,o=e.x,l=e.y,r=e.z,a=e.w,h=2*(l*s-r*i),c=2*(r*t-o*s),u=2*(o*i-l*t);return this.x=t+a*h+l*u-r*c,this.y=i+a*c+r*h-o*u,this.z=s+a*u+o*c-l*h,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s,this.y=o[1]*t+o[5]*i+o[9]*s,this.z=o[2]*t+o[6]*i+o[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,o=e.z,l=t.x,r=t.y,a=t.z;return this.x=s*a-o*r,this.y=o*l-i*a,this.z=i*r-s*l,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Za.copy(this).projectOnVector(e),this.sub(Za)}reflect(e){return this.sub(Za.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(cn(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,i=Math.sqrt(1-e**2);return this.x=i*Math.cos(t),this.y=i*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Za=new V,jh=new rr;class _i{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ui.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ui.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=ui.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const o=i.getAttribute("position");if(t===!0&&o!==void 0&&e.isInstancedMesh!==!0)for(let l=0,r=o.count;l<r;l++)e.isMesh===!0?e.getVertexPosition(l,ui):ui.fromBufferAttribute(o,l),ui.applyMatrix4(e.matrixWorld),this.expandByPoint(ui);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),xr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),xr.copy(i.boundingBox)),xr.applyMatrix4(e.matrixWorld),this.union(xr)}const s=e.children;for(let o=0,l=s.length;o<l;o++)this.expandByObject(s[o],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ui),ui.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(To),yr.subVectors(this.max,To),zs.subVectors(e.a,To),Bs.subVectors(e.b,To),Hs.subVectors(e.c,To),Qi.subVectors(Bs,zs),es.subVectors(Hs,Bs),ms.subVectors(zs,Hs);let t=[0,-Qi.z,Qi.y,0,-es.z,es.y,0,-ms.z,ms.y,Qi.z,0,-Qi.x,es.z,0,-es.x,ms.z,0,-ms.x,-Qi.y,Qi.x,0,-es.y,es.x,0,-ms.y,ms.x,0];return!Ka(t,zs,Bs,Hs,yr)||(t=[1,0,0,0,1,0,0,0,1],!Ka(t,zs,Bs,Hs,yr))?!1:(Mr.crossVectors(Qi,es),t=[Mr.x,Mr.y,Mr.z],Ka(t,zs,Bs,Hs,yr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ui).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ui).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ni[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ni[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ni[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ni[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ni[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ni[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ni[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ni[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ni),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Ni=[new V,new V,new V,new V,new V,new V,new V,new V],ui=new V,xr=new _i,zs=new V,Bs=new V,Hs=new V,Qi=new V,es=new V,ms=new V,To=new V,yr=new V,Mr=new V,gs=new V;function Ka(n,e,t,i,s){for(let o=0,l=n.length-3;o<=l;o+=3){gs.fromArray(n,o);const r=s.x*Math.abs(gs.x)+s.y*Math.abs(gs.y)+s.z*Math.abs(gs.z),a=e.dot(gs),h=t.dot(gs),c=i.dot(gs);if(Math.max(-Math.max(a,h,c),Math.min(a,h,c))>r)return!1}return!0}const w0=new _i,Ao=new V,Ja=new V;class ar{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):w0.setFromPoints(e).getCenter(i);let s=0;for(let o=0,l=e.length;o<l;o++)s=Math.max(s,i.distanceToSquared(e[o]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ao.subVectors(e,this.center);const t=Ao.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Ao,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ja.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ao.copy(e.center).add(Ja)),this.expandByPoint(Ao.copy(e.center).sub(Ja))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Oi=new V,Qa=new V,wr=new V,ts=new V,el=new V,br=new V,tl=new V;class _f{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Oi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Oi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Oi.copy(this.origin).addScaledVector(this.direction,t),Oi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Qa.copy(e).add(t).multiplyScalar(.5),wr.copy(t).sub(e).normalize(),ts.copy(this.origin).sub(Qa);const o=e.distanceTo(t)*.5,l=-this.direction.dot(wr),r=ts.dot(this.direction),a=-ts.dot(wr),h=ts.lengthSq(),c=Math.abs(1-l*l);let u,d,f,g;if(c>0)if(u=l*a-r,d=l*r-a,g=o*c,u>=0)if(d>=-g)if(d<=g){const v=1/c;u*=v,d*=v,f=u*(u+l*d+2*r)+d*(l*u+d+2*a)+h}else d=o,u=Math.max(0,-(l*d+r)),f=-u*u+d*(d+2*a)+h;else d=-o,u=Math.max(0,-(l*d+r)),f=-u*u+d*(d+2*a)+h;else d<=-g?(u=Math.max(0,-(-l*o+r)),d=u>0?-o:Math.min(Math.max(-o,-a),o),f=-u*u+d*(d+2*a)+h):d<=g?(u=0,d=Math.min(Math.max(-o,-a),o),f=d*(d+2*a)+h):(u=Math.max(0,-(l*o+r)),d=u>0?o:Math.min(Math.max(-o,-a),o),f=-u*u+d*(d+2*a)+h);else d=l>0?-o:o,u=Math.max(0,-(l*d+r)),f=-u*u+d*(d+2*a)+h;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Qa).addScaledVector(wr,d),f}intersectSphere(e,t){Oi.subVectors(e.center,this.origin);const i=Oi.dot(this.direction),s=Oi.dot(Oi)-i*i,o=e.radius*e.radius;if(s>o)return null;const l=Math.sqrt(o-s),r=i-l,a=i+l;return a<0?null:r<0?this.at(a,t):this.at(r,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,o,l,r,a;const h=1/this.direction.x,c=1/this.direction.y,u=1/this.direction.z,d=this.origin;return h>=0?(i=(e.min.x-d.x)*h,s=(e.max.x-d.x)*h):(i=(e.max.x-d.x)*h,s=(e.min.x-d.x)*h),c>=0?(o=(e.min.y-d.y)*c,l=(e.max.y-d.y)*c):(o=(e.max.y-d.y)*c,l=(e.min.y-d.y)*c),i>l||o>s||((o>i||isNaN(i))&&(i=o),(l<s||isNaN(s))&&(s=l),u>=0?(r=(e.min.z-d.z)*u,a=(e.max.z-d.z)*u):(r=(e.max.z-d.z)*u,a=(e.min.z-d.z)*u),i>a||r>s)||((r>i||i!==i)&&(i=r),(a<s||s!==s)&&(s=a),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Oi)!==null}intersectTriangle(e,t,i,s,o){el.subVectors(t,e),br.subVectors(i,e),tl.crossVectors(el,br);let l=this.direction.dot(tl),r;if(l>0){if(s)return null;r=1}else if(l<0)r=-1,l=-l;else return null;ts.subVectors(this.origin,e);const a=r*this.direction.dot(br.crossVectors(ts,br));if(a<0)return null;const h=r*this.direction.dot(el.cross(ts));if(h<0||a+h>l)return null;const c=-r*ts.dot(tl);return c<0?null:this.at(c/l,o)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Zt{constructor(e,t,i,s,o,l,r,a,h,c,u,d,f,g,v,p){Zt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,o,l,r,a,h,c,u,d,f,g,v,p)}set(e,t,i,s,o,l,r,a,h,c,u,d,f,g,v,p){const m=this.elements;return m[0]=e,m[4]=t,m[8]=i,m[12]=s,m[1]=o,m[5]=l,m[9]=r,m[13]=a,m[2]=h,m[6]=c,m[10]=u,m[14]=d,m[3]=f,m[7]=g,m[11]=v,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Zt().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,s=1/Gs.setFromMatrixColumn(e,0).length(),o=1/Gs.setFromMatrixColumn(e,1).length(),l=1/Gs.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*o,t[5]=i[5]*o,t[6]=i[6]*o,t[7]=0,t[8]=i[8]*l,t[9]=i[9]*l,t[10]=i[10]*l,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,o=e.z,l=Math.cos(i),r=Math.sin(i),a=Math.cos(s),h=Math.sin(s),c=Math.cos(o),u=Math.sin(o);if(e.order==="XYZ"){const d=l*c,f=l*u,g=r*c,v=r*u;t[0]=a*c,t[4]=-a*u,t[8]=h,t[1]=f+g*h,t[5]=d-v*h,t[9]=-r*a,t[2]=v-d*h,t[6]=g+f*h,t[10]=l*a}else if(e.order==="YXZ"){const d=a*c,f=a*u,g=h*c,v=h*u;t[0]=d+v*r,t[4]=g*r-f,t[8]=l*h,t[1]=l*u,t[5]=l*c,t[9]=-r,t[2]=f*r-g,t[6]=v+d*r,t[10]=l*a}else if(e.order==="ZXY"){const d=a*c,f=a*u,g=h*c,v=h*u;t[0]=d-v*r,t[4]=-l*u,t[8]=g+f*r,t[1]=f+g*r,t[5]=l*c,t[9]=v-d*r,t[2]=-l*h,t[6]=r,t[10]=l*a}else if(e.order==="ZYX"){const d=l*c,f=l*u,g=r*c,v=r*u;t[0]=a*c,t[4]=g*h-f,t[8]=d*h+v,t[1]=a*u,t[5]=v*h+d,t[9]=f*h-g,t[2]=-h,t[6]=r*a,t[10]=l*a}else if(e.order==="YZX"){const d=l*a,f=l*h,g=r*a,v=r*h;t[0]=a*c,t[4]=v-d*u,t[8]=g*u+f,t[1]=u,t[5]=l*c,t[9]=-r*c,t[2]=-h*c,t[6]=f*u+g,t[10]=d-v*u}else if(e.order==="XZY"){const d=l*a,f=l*h,g=r*a,v=r*h;t[0]=a*c,t[4]=-u,t[8]=h*c,t[1]=d*u+v,t[5]=l*c,t[9]=f*u-g,t[2]=g*u-f,t[6]=r*c,t[10]=v*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(b0,e,S0)}lookAt(e,t,i){const s=this.elements;return Zn.subVectors(e,t),Zn.lengthSq()===0&&(Zn.z=1),Zn.normalize(),ns.crossVectors(i,Zn),ns.lengthSq()===0&&(Math.abs(i.z)===1?Zn.x+=1e-4:Zn.z+=1e-4,Zn.normalize(),ns.crossVectors(i,Zn)),ns.normalize(),Sr.crossVectors(Zn,ns),s[0]=ns.x,s[4]=Sr.x,s[8]=Zn.x,s[1]=ns.y,s[5]=Sr.y,s[9]=Zn.y,s[2]=ns.z,s[6]=Sr.z,s[10]=Zn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,o=this.elements,l=i[0],r=i[4],a=i[8],h=i[12],c=i[1],u=i[5],d=i[9],f=i[13],g=i[2],v=i[6],p=i[10],m=i[14],w=i[3],x=i[7],C=i[11],I=i[15],D=s[0],O=s[4],Q=s[8],_=s[12],y=s[1],E=s[5],F=s[9],K=s[13],z=s[2],A=s[6],S=s[10],M=s[14],L=s[3],U=s[7],$=s[11],N=s[15];return o[0]=l*D+r*y+a*z+h*L,o[4]=l*O+r*E+a*A+h*U,o[8]=l*Q+r*F+a*S+h*$,o[12]=l*_+r*K+a*M+h*N,o[1]=c*D+u*y+d*z+f*L,o[5]=c*O+u*E+d*A+f*U,o[9]=c*Q+u*F+d*S+f*$,o[13]=c*_+u*K+d*M+f*N,o[2]=g*D+v*y+p*z+m*L,o[6]=g*O+v*E+p*A+m*U,o[10]=g*Q+v*F+p*S+m*$,o[14]=g*_+v*K+p*M+m*N,o[3]=w*D+x*y+C*z+I*L,o[7]=w*O+x*E+C*A+I*U,o[11]=w*Q+x*F+C*S+I*$,o[15]=w*_+x*K+C*M+I*N,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],o=e[12],l=e[1],r=e[5],a=e[9],h=e[13],c=e[2],u=e[6],d=e[10],f=e[14],g=e[3],v=e[7],p=e[11],m=e[15];return g*(+o*a*u-s*h*u-o*r*d+i*h*d+s*r*f-i*a*f)+v*(+t*a*f-t*h*d+o*l*d-s*l*f+s*h*c-o*a*c)+p*(+t*h*u-t*r*f-o*l*u+i*l*f+o*r*c-i*h*c)+m*(-s*r*c-t*a*u+t*r*d+s*l*u-i*l*d+i*a*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],o=e[3],l=e[4],r=e[5],a=e[6],h=e[7],c=e[8],u=e[9],d=e[10],f=e[11],g=e[12],v=e[13],p=e[14],m=e[15],w=u*p*h-v*d*h+v*a*f-r*p*f-u*a*m+r*d*m,x=g*d*h-c*p*h-g*a*f+l*p*f+c*a*m-l*d*m,C=c*v*h-g*u*h+g*r*f-l*v*f-c*r*m+l*u*m,I=g*u*a-c*v*a-g*r*d+l*v*d+c*r*p-l*u*p,D=t*w+i*x+s*C+o*I;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const O=1/D;return e[0]=w*O,e[1]=(v*d*o-u*p*o-v*s*f+i*p*f+u*s*m-i*d*m)*O,e[2]=(r*p*o-v*a*o+v*s*h-i*p*h-r*s*m+i*a*m)*O,e[3]=(u*a*o-r*d*o-u*s*h+i*d*h+r*s*f-i*a*f)*O,e[4]=x*O,e[5]=(c*p*o-g*d*o+g*s*f-t*p*f-c*s*m+t*d*m)*O,e[6]=(g*a*o-l*p*o-g*s*h+t*p*h+l*s*m-t*a*m)*O,e[7]=(l*d*o-c*a*o+c*s*h-t*d*h-l*s*f+t*a*f)*O,e[8]=C*O,e[9]=(g*u*o-c*v*o-g*i*f+t*v*f+c*i*m-t*u*m)*O,e[10]=(l*v*o-g*r*o+g*i*h-t*v*h-l*i*m+t*r*m)*O,e[11]=(c*r*o-l*u*o-c*i*h+t*u*h+l*i*f-t*r*f)*O,e[12]=I*O,e[13]=(c*v*s-g*u*s+g*i*d-t*v*d-c*i*p+t*u*p)*O,e[14]=(g*r*s-l*v*s-g*i*a+t*v*a+l*i*p-t*r*p)*O,e[15]=(l*u*s-c*r*s+c*i*a-t*u*a-l*i*d+t*r*d)*O,this}scale(e){const t=this.elements,i=e.x,s=e.y,o=e.z;return t[0]*=i,t[4]*=s,t[8]*=o,t[1]*=i,t[5]*=s,t[9]*=o,t[2]*=i,t[6]*=s,t[10]*=o,t[3]*=i,t[7]*=s,t[11]*=o,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),o=1-i,l=e.x,r=e.y,a=e.z,h=o*l,c=o*r;return this.set(h*l+i,h*r-s*a,h*a+s*r,0,h*r+s*a,c*r+i,c*a-s*l,0,h*a-s*r,c*a+s*l,o*a*a+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,o,l){return this.set(1,i,o,0,e,1,l,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,o=t._x,l=t._y,r=t._z,a=t._w,h=o+o,c=l+l,u=r+r,d=o*h,f=o*c,g=o*u,v=l*c,p=l*u,m=r*u,w=a*h,x=a*c,C=a*u,I=i.x,D=i.y,O=i.z;return s[0]=(1-(v+m))*I,s[1]=(f+C)*I,s[2]=(g-x)*I,s[3]=0,s[4]=(f-C)*D,s[5]=(1-(d+m))*D,s[6]=(p+w)*D,s[7]=0,s[8]=(g+x)*O,s[9]=(p-w)*O,s[10]=(1-(d+v))*O,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;let o=Gs.set(s[0],s[1],s[2]).length();const l=Gs.set(s[4],s[5],s[6]).length(),r=Gs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(o=-o),e.x=s[12],e.y=s[13],e.z=s[14],di.copy(this);const h=1/o,c=1/l,u=1/r;return di.elements[0]*=h,di.elements[1]*=h,di.elements[2]*=h,di.elements[4]*=c,di.elements[5]*=c,di.elements[6]*=c,di.elements[8]*=u,di.elements[9]*=u,di.elements[10]*=u,t.setFromRotationMatrix(di),i.x=o,i.y=l,i.z=r,this}makePerspective(e,t,i,s,o,l,r=$i){const a=this.elements,h=2*o/(t-e),c=2*o/(i-s),u=(t+e)/(t-e),d=(i+s)/(i-s);let f,g;if(r===$i)f=-(l+o)/(l-o),g=-2*l*o/(l-o);else if(r===va)f=-l/(l-o),g=-l*o/(l-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+r);return a[0]=h,a[4]=0,a[8]=u,a[12]=0,a[1]=0,a[5]=c,a[9]=d,a[13]=0,a[2]=0,a[6]=0,a[10]=f,a[14]=g,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(e,t,i,s,o,l,r=$i){const a=this.elements,h=1/(t-e),c=1/(i-s),u=1/(l-o),d=(t+e)*h,f=(i+s)*c;let g,v;if(r===$i)g=(l+o)*u,v=-2*u;else if(r===va)g=o*u,v=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+r);return a[0]=2*h,a[4]=0,a[8]=0,a[12]=-d,a[1]=0,a[5]=2*c,a[9]=0,a[13]=-f,a[2]=0,a[6]=0,a[10]=v,a[14]=-g,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const Gs=new V,di=new Zt,b0=new V(0,0,0),S0=new V(1,1,1),ns=new V,Sr=new V,Zn=new V,Yh=new Zt,Zh=new rr;class Ca{constructor(e=0,t=0,i=0,s=Ca.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,o=s[0],l=s[4],r=s[8],a=s[1],h=s[5],c=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(cn(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(-c,f),this._z=Math.atan2(-l,o)):(this._x=Math.atan2(d,h),this._z=0);break;case"YXZ":this._x=Math.asin(-cn(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(r,f),this._z=Math.atan2(a,h)):(this._y=Math.atan2(-u,o),this._z=0);break;case"ZXY":this._x=Math.asin(cn(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-l,h)):(this._y=0,this._z=Math.atan2(a,o));break;case"ZYX":this._y=Math.asin(-cn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(a,o)):(this._x=0,this._z=Math.atan2(-l,h));break;case"YZX":this._z=Math.asin(cn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-c,h),this._y=Math.atan2(-u,o)):(this._x=0,this._y=Math.atan2(r,f));break;case"XZY":this._z=Math.asin(-cn(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(d,h),this._y=Math.atan2(r,o)):(this._x=Math.atan2(-c,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Yh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yh,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Zh.setFromEuler(this),this.setFromQuaternion(Zh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ca.DEFAULT_ORDER="XYZ";let Uc=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},E0=0;const Kh=new V,Vs=new rr,Fi=new Zt,Er=new V,Co=new V,T0=new V,A0=new rr,Jh=new V(1,0,0),Qh=new V(0,1,0),eu=new V(0,0,1),C0={type:"added"},R0={type:"removed"};class un extends _o{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:E0++}),this.uuid=Li(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=un.DEFAULT_UP.clone();const e=new V,t=new Ca,i=new rr,s=new V(1,1,1);function o(){i.setFromEuler(t,!1)}function l(){t.setFromQuaternion(i,void 0,!1)}t._onChange(o),i._onChange(l),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Zt},normalMatrix:{value:new Tt}}),this.matrix=new Zt,this.matrixWorld=new Zt,this.matrixAutoUpdate=un.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=un.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Uc,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Vs.setFromAxisAngle(e,t),this.quaternion.multiply(Vs),this}rotateOnWorldAxis(e,t){return Vs.setFromAxisAngle(e,t),this.quaternion.premultiply(Vs),this}rotateX(e){return this.rotateOnAxis(Jh,e)}rotateY(e){return this.rotateOnAxis(Qh,e)}rotateZ(e){return this.rotateOnAxis(eu,e)}translateOnAxis(e,t){return Kh.copy(e).applyQuaternion(this.quaternion),this.position.add(Kh.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Jh,e)}translateY(e){return this.translateOnAxis(Qh,e)}translateZ(e){return this.translateOnAxis(eu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Fi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Er.copy(e):Er.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Co.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Fi.lookAt(Co,Er,this.up):Fi.lookAt(Er,Co,this.up),this.quaternion.setFromRotationMatrix(Fi),s&&(Fi.extractRotation(s.matrixWorld),Vs.setFromRotationMatrix(Fi),this.quaternion.premultiply(Vs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(C0)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(R0)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Fi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Fi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Fi),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const l=this.children[i].getObjectByProperty(e,t);if(l!==void 0)return l}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let o=0,l=s.length;o<l;o++)s[o].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Co,e,T0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Co,A0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++){const o=t[i];(o.matrixWorldAutoUpdate===!0||e===!0)&&o.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const s=this.children;for(let o=0,l=s.length;o<l;o++){const r=s[o];r.matrixWorldAutoUpdate===!0&&r.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(r=>({boxInitialized:r.boxInitialized,boxMin:r.box.min.toArray(),boxMax:r.box.max.toArray(),sphereInitialized:r.sphereInitialized,sphereRadius:r.sphere.radius,sphereCenter:r.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function o(r,a){return r[a.uuid]===void 0&&(r[a.uuid]=a.toJSON(e)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=o(e.geometries,this.geometry);const r=this.geometry.parameters;if(r!==void 0&&r.shapes!==void 0){const a=r.shapes;if(Array.isArray(a))for(let h=0,c=a.length;h<c;h++){const u=a[h];o(e.shapes,u)}else o(e.shapes,a)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const r=[];for(let a=0,h=this.material.length;a<h;a++)r.push(o(e.materials,this.material[a]));s.material=r}else s.material=o(e.materials,this.material);if(this.children.length>0){s.children=[];for(let r=0;r<this.children.length;r++)s.children.push(this.children[r].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let r=0;r<this.animations.length;r++){const a=this.animations[r];s.animations.push(o(e.animations,a))}}if(t){const r=l(e.geometries),a=l(e.materials),h=l(e.textures),c=l(e.images),u=l(e.shapes),d=l(e.skeletons),f=l(e.animations),g=l(e.nodes);r.length>0&&(i.geometries=r),a.length>0&&(i.materials=a),h.length>0&&(i.textures=h),c.length>0&&(i.images=c),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=s,i;function l(r){const a=[];for(const h in r){const c=r[h];delete c.metadata,a.push(c)}return a}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}}un.DEFAULT_UP=new V(0,1,0);un.DEFAULT_MATRIX_AUTO_UPDATE=!0;un.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const fi=new V,ki=new V,nl=new V,zi=new V,Ws=new V,$s=new V,tu=new V,il=new V,sl=new V,ol=new V;let Tr=!1;class oi{constructor(e=new V,t=new V,i=new V){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),fi.subVectors(e,t),s.cross(fi);const o=s.lengthSq();return o>0?s.multiplyScalar(1/Math.sqrt(o)):s.set(0,0,0)}static getBarycoord(e,t,i,s,o){fi.subVectors(s,t),ki.subVectors(i,t),nl.subVectors(e,t);const l=fi.dot(fi),r=fi.dot(ki),a=fi.dot(nl),h=ki.dot(ki),c=ki.dot(nl),u=l*h-r*r;if(u===0)return o.set(0,0,0),null;const d=1/u,f=(h*a-r*c)*d,g=(l*c-r*a)*d;return o.set(1-f-g,g,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,zi)===null?!1:zi.x>=0&&zi.y>=0&&zi.x+zi.y<=1}static getUV(e,t,i,s,o,l,r,a){return Tr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Tr=!0),this.getInterpolation(e,t,i,s,o,l,r,a)}static getInterpolation(e,t,i,s,o,l,r,a){return this.getBarycoord(e,t,i,s,zi)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(o,zi.x),a.addScaledVector(l,zi.y),a.addScaledVector(r,zi.z),a)}static isFrontFacing(e,t,i,s){return fi.subVectors(i,t),ki.subVectors(e,t),fi.cross(ki).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return fi.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),fi.cross(ki).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return oi.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return oi.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,i,s,o){return Tr===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Tr=!0),oi.getInterpolation(e,this.a,this.b,this.c,t,i,s,o)}getInterpolation(e,t,i,s,o){return oi.getInterpolation(e,this.a,this.b,this.c,t,i,s,o)}containsPoint(e){return oi.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return oi.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,o=this.c;let l,r;Ws.subVectors(s,i),$s.subVectors(o,i),il.subVectors(e,i);const a=Ws.dot(il),h=$s.dot(il);if(a<=0&&h<=0)return t.copy(i);sl.subVectors(e,s);const c=Ws.dot(sl),u=$s.dot(sl);if(c>=0&&u<=c)return t.copy(s);const d=a*u-c*h;if(d<=0&&a>=0&&c<=0)return l=a/(a-c),t.copy(i).addScaledVector(Ws,l);ol.subVectors(e,o);const f=Ws.dot(ol),g=$s.dot(ol);if(g>=0&&f<=g)return t.copy(o);const v=f*h-a*g;if(v<=0&&h>=0&&g<=0)return r=h/(h-g),t.copy(i).addScaledVector($s,r);const p=c*g-f*u;if(p<=0&&u-c>=0&&f-g>=0)return tu.subVectors(o,s),r=(u-c)/(u-c+(f-g)),t.copy(s).addScaledVector(tu,r);const m=1/(p+v+d);return l=v*m,r=d*m,t.copy(i).addScaledVector(Ws,l).addScaledVector($s,r)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const xf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},is={h:0,s:0,l:0},Ar={h:0,s:0,l:0};function rl(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Xe{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=nn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Vt.toWorkingColorSpace(this,t),this}setRGB(e,t,i,s=Vt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Vt.toWorkingColorSpace(this,s),this}setHSL(e,t,i,s=Vt.workingColorSpace){if(e=Ic(e,1),t=cn(t,0,1),i=cn(i,0,1),t===0)this.r=this.g=this.b=i;else{const o=i<=.5?i*(1+t):i+t-i*t,l=2*i-o;this.r=rl(l,o,e+1/3),this.g=rl(l,o,e),this.b=rl(l,o,e-1/3)}return Vt.toWorkingColorSpace(this,s),this}setStyle(e,t=nn){function i(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let o;const l=s[1],r=s[2];switch(l){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r))return i(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,t);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r))return i(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,t);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(r))return i(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const o=s[1],l=o.length;if(l===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,t);if(l===6)return this.setHex(parseInt(o,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=nn){const i=xf[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ho(e.r),this.g=ho(e.g),this.b=ho(e.b),this}copyLinearToSRGB(e){return this.r=ja(e.r),this.g=ja(e.g),this.b=ja(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=nn){return Vt.fromWorkingColorSpace(Rn.copy(this),e),Math.round(cn(Rn.r*255,0,255))*65536+Math.round(cn(Rn.g*255,0,255))*256+Math.round(cn(Rn.b*255,0,255))}getHexString(e=nn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Vt.workingColorSpace){Vt.fromWorkingColorSpace(Rn.copy(this),t);const i=Rn.r,s=Rn.g,o=Rn.b,l=Math.max(i,s,o),r=Math.min(i,s,o);let a,h;const c=(r+l)/2;if(r===l)a=0,h=0;else{const u=l-r;switch(h=c<=.5?u/(l+r):u/(2-l-r),l){case i:a=(s-o)/u+(s<o?6:0);break;case s:a=(o-i)/u+2;break;case o:a=(i-s)/u+4;break}a/=6}return e.h=a,e.s=h,e.l=c,e}getRGB(e,t=Vt.workingColorSpace){return Vt.fromWorkingColorSpace(Rn.copy(this),t),e.r=Rn.r,e.g=Rn.g,e.b=Rn.b,e}getStyle(e=nn){Vt.fromWorkingColorSpace(Rn.copy(this),e);const t=Rn.r,i=Rn.g,s=Rn.b;return e!==nn?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(is),this.setHSL(is.h+e,is.s+t,is.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(is),e.getHSL(Ar);const i=$o(is.h,Ar.h,t),s=$o(is.s,Ar.s,t),o=$o(is.l,Ar.l,t);return this.setHSL(i,s,o),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,o=e.elements;return this.r=o[0]*t+o[3]*i+o[6]*s,this.g=o[1]*t+o[4]*i+o[7]*s,this.b=o[2]*t+o[5]*i+o[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Rn=new Xe;Xe.NAMES=xf;let L0=0;class xo extends _o{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:L0++}),this.uuid=Li(),this.name="",this.type="Material",this.blending=co,this.side=us,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ql,this.blendDst=ec,this.blendEquation=Ss,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xe(0,0,0),this.blendAlpha=0,this.depthFunc=da,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Hh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fs,this.stencilZFail=Fs,this.stencilZPass=Fs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==co&&(i.blending=this.blending),this.side!==us&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Ql&&(i.blendSrc=this.blendSrc),this.blendDst!==ec&&(i.blendDst=this.blendDst),this.blendEquation!==Ss&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==da&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Hh&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Fs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Fs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Fs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(o){const l=[];for(const r in o){const a=o[r];delete a.metadata,l.push(a)}return l}if(t){const o=s(e.textures),l=s(e.images);o.length>0&&(i.textures=o),l.length>0&&(i.images=l)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let o=0;o!==s;++o)i[o]=t[o].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class xi extends xo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Kd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ln=new V,Cr=new xe;class Hn{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=sc,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=ls,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,o=this.itemSize;s<o;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Cr.fromBufferAttribute(this,t),Cr.applyMatrix3(e),this.setXY(t,Cr.x,Cr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.applyMatrix3(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.applyMatrix4(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.applyNormalMatrix(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)ln.fromBufferAttribute(this,t),ln.transformDirection(e),this.setXYZ(t,ln.x,ln.y,ln.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Ti(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Wt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ti(t,this.array)),t}setX(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ti(t,this.array)),t}setY(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ti(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ti(t,this.array)),t}setW(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,o){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array),o=Wt(o,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=o,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==sc&&(e.usage=this.usage),e}}class yf extends Hn{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Mf extends Hn{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class Lt extends Hn{constructor(e,t,i){super(new Float32Array(e),t,i)}}let P0=0;const ii=new Zt,al=new un,Xs=new V,Kn=new _i,Ro=new _i,gn=new V;class dn extends _o{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:P0++}),this.uuid=Li(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(pf(e)?Mf:yf)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const o=new Tt().getNormalMatrix(e);i.applyNormalMatrix(o),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ii.makeRotationFromQuaternion(e),this.applyMatrix4(ii),this}rotateX(e){return ii.makeRotationX(e),this.applyMatrix4(ii),this}rotateY(e){return ii.makeRotationY(e),this.applyMatrix4(ii),this}rotateZ(e){return ii.makeRotationZ(e),this.applyMatrix4(ii),this}translate(e,t,i){return ii.makeTranslation(e,t,i),this.applyMatrix4(ii),this}scale(e,t,i){return ii.makeScale(e,t,i),this.applyMatrix4(ii),this}lookAt(e){return al.lookAt(e),al.updateMatrix(),this.applyMatrix4(al.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xs).negate(),this.translate(Xs.x,Xs.y,Xs.z),this}setFromPoints(e){const t=[];for(let i=0,s=e.length;i<s;i++){const o=e[i];t.push(o.x,o.y,o.z||0)}return this.setAttribute("position",new Lt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _i);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const o=t[i];Kn.setFromBufferAttribute(o),this.morphTargetsRelative?(gn.addVectors(this.boundingBox.min,Kn.min),this.boundingBox.expandByPoint(gn),gn.addVectors(this.boundingBox.max,Kn.max),this.boundingBox.expandByPoint(gn)):(this.boundingBox.expandByPoint(Kn.min),this.boundingBox.expandByPoint(Kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ar);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new V,1/0);return}if(e){const i=this.boundingSphere.center;if(Kn.setFromBufferAttribute(e),t)for(let o=0,l=t.length;o<l;o++){const r=t[o];Ro.setFromBufferAttribute(r),this.morphTargetsRelative?(gn.addVectors(Kn.min,Ro.min),Kn.expandByPoint(gn),gn.addVectors(Kn.max,Ro.max),Kn.expandByPoint(gn)):(Kn.expandByPoint(Ro.min),Kn.expandByPoint(Ro.max))}Kn.getCenter(i);let s=0;for(let o=0,l=e.count;o<l;o++)gn.fromBufferAttribute(e,o),s=Math.max(s,i.distanceToSquared(gn));if(t)for(let o=0,l=t.length;o<l;o++){const r=t[o],a=this.morphTargetsRelative;for(let h=0,c=r.count;h<c;h++)gn.fromBufferAttribute(r,h),a&&(Xs.fromBufferAttribute(e,h),gn.add(Xs)),s=Math.max(s,i.distanceToSquared(gn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.array,s=t.position.array,o=t.normal.array,l=t.uv.array,r=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Hn(new Float32Array(4*r),4));const a=this.getAttribute("tangent").array,h=[],c=[];for(let y=0;y<r;y++)h[y]=new V,c[y]=new V;const u=new V,d=new V,f=new V,g=new xe,v=new xe,p=new xe,m=new V,w=new V;function x(y,E,F){u.fromArray(s,y*3),d.fromArray(s,E*3),f.fromArray(s,F*3),g.fromArray(l,y*2),v.fromArray(l,E*2),p.fromArray(l,F*2),d.sub(u),f.sub(u),v.sub(g),p.sub(g);const K=1/(v.x*p.y-p.x*v.y);isFinite(K)&&(m.copy(d).multiplyScalar(p.y).addScaledVector(f,-v.y).multiplyScalar(K),w.copy(f).multiplyScalar(v.x).addScaledVector(d,-p.x).multiplyScalar(K),h[y].add(m),h[E].add(m),h[F].add(m),c[y].add(w),c[E].add(w),c[F].add(w))}let C=this.groups;C.length===0&&(C=[{start:0,count:i.length}]);for(let y=0,E=C.length;y<E;++y){const F=C[y],K=F.start,z=F.count;for(let A=K,S=K+z;A<S;A+=3)x(i[A+0],i[A+1],i[A+2])}const I=new V,D=new V,O=new V,Q=new V;function _(y){O.fromArray(o,y*3),Q.copy(O);const E=h[y];I.copy(E),I.sub(O.multiplyScalar(O.dot(E))).normalize(),D.crossVectors(Q,E);const K=D.dot(c[y])<0?-1:1;a[y*4]=I.x,a[y*4+1]=I.y,a[y*4+2]=I.z,a[y*4+3]=K}for(let y=0,E=C.length;y<E;++y){const F=C[y],K=F.start,z=F.count;for(let A=K,S=K+z;A<S;A+=3)_(i[A+0]),_(i[A+1]),_(i[A+2])}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Hn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);const s=new V,o=new V,l=new V,r=new V,a=new V,h=new V,c=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){const g=e.getX(d+0),v=e.getX(d+1),p=e.getX(d+2);s.fromBufferAttribute(t,g),o.fromBufferAttribute(t,v),l.fromBufferAttribute(t,p),c.subVectors(l,o),u.subVectors(s,o),c.cross(u),r.fromBufferAttribute(i,g),a.fromBufferAttribute(i,v),h.fromBufferAttribute(i,p),r.add(c),a.add(c),h.add(c),i.setXYZ(g,r.x,r.y,r.z),i.setXYZ(v,a.x,a.y,a.z),i.setXYZ(p,h.x,h.y,h.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),o.fromBufferAttribute(t,d+1),l.fromBufferAttribute(t,d+2),c.subVectors(l,o),u.subVectors(s,o),c.cross(u),i.setXYZ(d+0,c.x,c.y,c.z),i.setXYZ(d+1,c.x,c.y,c.z),i.setXYZ(d+2,c.x,c.y,c.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)gn.fromBufferAttribute(e,t),gn.normalize(),e.setXYZ(t,gn.x,gn.y,gn.z)}toNonIndexed(){function e(r,a){const h=r.array,c=r.itemSize,u=r.normalized,d=new h.constructor(a.length*c);let f=0,g=0;for(let v=0,p=a.length;v<p;v++){r.isInterleavedBufferAttribute?f=a[v]*r.data.stride+r.offset:f=a[v]*c;for(let m=0;m<c;m++)d[g++]=h[f++]}return new Hn(d,c,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new dn,i=this.index.array,s=this.attributes;for(const r in s){const a=s[r],h=e(a,i);t.setAttribute(r,h)}const o=this.morphAttributes;for(const r in o){const a=[],h=o[r];for(let c=0,u=h.length;c<u;c++){const d=h[c],f=e(d,i);a.push(f)}t.morphAttributes[r]=a}t.morphTargetsRelative=this.morphTargetsRelative;const l=this.groups;for(let r=0,a=l.length;r<a;r++){const h=l[r];t.addGroup(h.start,h.count,h.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const a=this.parameters;for(const h in a)a[h]!==void 0&&(e[h]=a[h]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const a in i){const h=i[a];e.data.attributes[a]=h.toJSON(e.data)}const s={};let o=!1;for(const a in this.morphAttributes){const h=this.morphAttributes[a],c=[];for(let u=0,d=h.length;u<d;u++){const f=h[u];c.push(f.toJSON(e.data))}c.length>0&&(s[a]=c,o=!0)}o&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const l=this.groups;l.length>0&&(e.data.groups=JSON.parse(JSON.stringify(l)));const r=this.boundingSphere;return r!==null&&(e.data.boundingSphere={center:r.center.toArray(),radius:r.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const s=e.attributes;for(const h in s){const c=s[h];this.setAttribute(h,c.clone(t))}const o=e.morphAttributes;for(const h in o){const c=[],u=o[h];for(let d=0,f=u.length;d<f;d++)c.push(u[d].clone(t));this.morphAttributes[h]=c}this.morphTargetsRelative=e.morphTargetsRelative;const l=e.groups;for(let h=0,c=l.length;h<c;h++){const u=l[h];this.addGroup(u.start,u.count,u.materialIndex)}const r=e.boundingBox;r!==null&&(this.boundingBox=r.clone());const a=e.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const nu=new Zt,vs=new _f,Rr=new ar,iu=new V,qs=new V,js=new V,Ys=new V,ll=new V,Lr=new V,Pr=new xe,Dr=new xe,Ir=new xe,su=new V,ou=new V,ru=new V,Ur=new V,Nr=new V;class ft extends un{constructor(e=new dn,t=new xi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,l=s.length;o<l;o++){const r=s[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[r]=o}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,o=i.morphAttributes.position,l=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const r=this.morphTargetInfluences;if(o&&r){Lr.set(0,0,0);for(let a=0,h=o.length;a<h;a++){const c=r[a],u=o[a];c!==0&&(ll.fromBufferAttribute(u,e),l?Lr.addScaledVector(ll,c):Lr.addScaledVector(ll.sub(t),c))}t.add(Lr)}return t}raycast(e,t){const i=this.geometry,s=this.material,o=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Rr.copy(i.boundingSphere),Rr.applyMatrix4(o),vs.copy(e.ray).recast(e.near),!(Rr.containsPoint(vs.origin)===!1&&(vs.intersectSphere(Rr,iu)===null||vs.origin.distanceToSquared(iu)>(e.far-e.near)**2))&&(nu.copy(o).invert(),vs.copy(e.ray).applyMatrix4(nu),!(i.boundingBox!==null&&vs.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,vs)))}_computeIntersections(e,t,i){let s;const o=this.geometry,l=this.material,r=o.index,a=o.attributes.position,h=o.attributes.uv,c=o.attributes.uv1,u=o.attributes.normal,d=o.groups,f=o.drawRange;if(r!==null)if(Array.isArray(l))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=l[p.materialIndex],w=Math.max(p.start,f.start),x=Math.min(r.count,Math.min(p.start+p.count,f.start+f.count));for(let C=w,I=x;C<I;C+=3){const D=r.getX(C),O=r.getX(C+1),Q=r.getX(C+2);s=Or(this,m,e,i,h,c,u,D,O,Q),s&&(s.faceIndex=Math.floor(C/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(r.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const w=r.getX(p),x=r.getX(p+1),C=r.getX(p+2);s=Or(this,l,e,i,h,c,u,w,x,C),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(a!==void 0)if(Array.isArray(l))for(let g=0,v=d.length;g<v;g++){const p=d[g],m=l[p.materialIndex],w=Math.max(p.start,f.start),x=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let C=w,I=x;C<I;C+=3){const D=C,O=C+1,Q=C+2;s=Or(this,m,e,i,h,c,u,D,O,Q),s&&(s.faceIndex=Math.floor(C/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),v=Math.min(a.count,f.start+f.count);for(let p=g,m=v;p<m;p+=3){const w=p,x=p+1,C=p+2;s=Or(this,l,e,i,h,c,u,w,x,C),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}}function D0(n,e,t,i,s,o,l,r){let a;if(e.side===jn?a=i.intersectTriangle(l,o,s,!0,r):a=i.intersectTriangle(s,o,l,e.side===us,r),a===null)return null;Nr.copy(r),Nr.applyMatrix4(n.matrixWorld);const h=t.ray.origin.distanceTo(Nr);return h<t.near||h>t.far?null:{distance:h,point:Nr.clone(),object:n}}function Or(n,e,t,i,s,o,l,r,a,h){n.getVertexPosition(r,qs),n.getVertexPosition(a,js),n.getVertexPosition(h,Ys);const c=D0(n,e,t,i,qs,js,Ys,Ur);if(c){s&&(Pr.fromBufferAttribute(s,r),Dr.fromBufferAttribute(s,a),Ir.fromBufferAttribute(s,h),c.uv=oi.getInterpolation(Ur,qs,js,Ys,Pr,Dr,Ir,new xe)),o&&(Pr.fromBufferAttribute(o,r),Dr.fromBufferAttribute(o,a),Ir.fromBufferAttribute(o,h),c.uv1=oi.getInterpolation(Ur,qs,js,Ys,Pr,Dr,Ir,new xe),c.uv2=c.uv1),l&&(su.fromBufferAttribute(l,r),ou.fromBufferAttribute(l,a),ru.fromBufferAttribute(l,h),c.normal=oi.getInterpolation(Ur,qs,js,Ys,su,ou,ru,new V),c.normal.dot(i.direction)>0&&c.normal.multiplyScalar(-1));const u={a:r,b:a,c:h,normal:new V,materialIndex:0};oi.getNormal(qs,js,Ys,u.normal),c.face=u}return c}class Dn extends dn{constructor(e=1,t=1,i=1,s=1,o=1,l=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:o,depthSegments:l};const r=this;s=Math.floor(s),o=Math.floor(o),l=Math.floor(l);const a=[],h=[],c=[],u=[];let d=0,f=0;g("z","y","x",-1,-1,i,t,e,l,o,0),g("z","y","x",1,-1,i,t,-e,l,o,1),g("x","z","y",1,1,e,i,t,s,l,2),g("x","z","y",1,-1,e,i,-t,s,l,3),g("x","y","z",1,-1,e,t,i,s,o,4),g("x","y","z",-1,-1,e,t,-i,s,o,5),this.setIndex(a),this.setAttribute("position",new Lt(h,3)),this.setAttribute("normal",new Lt(c,3)),this.setAttribute("uv",new Lt(u,2));function g(v,p,m,w,x,C,I,D,O,Q,_){const y=C/O,E=I/Q,F=C/2,K=I/2,z=D/2,A=O+1,S=Q+1;let M=0,L=0;const U=new V;for(let $=0;$<S;$++){const N=$*E-K;for(let te=0;te<A;te++){const q=te*y-F;U[v]=q*w,U[p]=N*x,U[m]=z,h.push(U.x,U.y,U.z),U[v]=0,U[p]=0,U[m]=D>0?1:-1,c.push(U.x,U.y,U.z),u.push(te/O),u.push(1-$/Q),M+=1}}for(let $=0;$<Q;$++)for(let N=0;N<O;N++){const te=d+N+A*$,q=d+N+A*($+1),ie=d+(N+1)+A*($+1),de=d+(N+1)+A*$;a.push(te,q,de),a.push(q,ie,de),L+=6}r.addGroup(f,L,_),f+=L,d+=M}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Dn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function go(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function Fn(n){const e={};for(let t=0;t<n.length;t++){const i=go(n[t]);for(const s in i)e[s]=i[s]}return e}function I0(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function wf(n){return n.getRenderTarget()===null?n.outputColorSpace:Vt.workingColorSpace}const Ps={clone:go,merge:Fn};var U0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,N0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Mn extends xo{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=U0,this.fragmentShader=N0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=go(e.uniforms),this.uniformsGroups=I0(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const l=this.uniforms[s].value;l&&l.isTexture?t.uniforms[s]={type:"t",value:l.toJSON(e).uuid}:l&&l.isColor?t.uniforms[s]={type:"c",value:l.getHex()}:l&&l.isVector2?t.uniforms[s]={type:"v2",value:l.toArray()}:l&&l.isVector3?t.uniforms[s]={type:"v3",value:l.toArray()}:l&&l.isVector4?t.uniforms[s]={type:"v4",value:l.toArray()}:l&&l.isMatrix3?t.uniforms[s]={type:"m3",value:l.toArray()}:l&&l.isMatrix4?t.uniforms[s]={type:"m4",value:l.toArray()}:t.uniforms[s]={value:l}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}let bf=class extends un{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Zt,this.projectionMatrix=new Zt,this.projectionMatrixInverse=new Zt,this.coordinateSystem=$i}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}};class Xn extends bf{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=mo*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Wo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return mo*2*Math.atan(Math.tan(Wo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,i,s,o,l){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=o,this.view.height=l,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Wo*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,o=-.5*s;const l=this.view;if(this.view!==null&&this.view.enabled){const a=l.fullWidth,h=l.fullHeight;o+=l.offsetX*s/a,t-=l.offsetY*i/h,s*=l.width/a,i*=l.height/h}const r=this.filmOffset;r!==0&&(o+=e*r/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+s,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Zs=-90,Ks=1;class O0 extends un{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Xn(Zs,Ks,e,t);s.layers=this.layers,this.add(s);const o=new Xn(Zs,Ks,e,t);o.layers=this.layers,this.add(o);const l=new Xn(Zs,Ks,e,t);l.layers=this.layers,this.add(l);const r=new Xn(Zs,Ks,e,t);r.layers=this.layers,this.add(r);const a=new Xn(Zs,Ks,e,t);a.layers=this.layers,this.add(a);const h=new Xn(Zs,Ks,e,t);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,o,l,r,a]=t;for(const h of t)this.remove(h);if(e===$i)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),l.up.set(0,0,1),l.lookAt(0,-1,0),r.up.set(0,1,0),r.lookAt(0,0,1),a.up.set(0,1,0),a.lookAt(0,0,-1);else if(e===va)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),l.up.set(0,0,-1),l.lookAt(0,-1,0),r.up.set(0,-1,0),r.lookAt(0,0,1),a.up.set(0,-1,0),a.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const h of t)this.add(h),h.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[o,l,r,a,h,c]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,o),e.setRenderTarget(i,1,s),e.render(t,l),e.setRenderTarget(i,2,s),e.render(t,r),e.setRenderTarget(i,3,s),e.render(t,a),e.setRenderTarget(i,4,s),e.render(t,h),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,s),e.render(t,c),e.setRenderTarget(u,d,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Sf extends Yn{constructor(e,t,i,s,o,l,r,a,h,c){e=e!==void 0?e:[],t=t!==void 0?t:uo,super(e,t,i,s,o,l,r,a,h,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class F0 extends ei{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];t.encoding!==void 0&&(Xo("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===Cs?nn:ri),this.texture=new Sf(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:$n}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Dn(5,5,5),o=new Mn({name:"CubemapFromEquirect",uniforms:go(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:jn,blending:Xi});o.uniforms.tEquirect.value=t;const l=new ft(s,o),r=t.minFilter;return t.minFilter===er&&(t.minFilter=$n),new O0(1,10,this).update(e,l),t.minFilter=r,l.geometry.dispose(),l.material.dispose(),this}clear(e,t,i,s){const o=e.getRenderTarget();for(let l=0;l<6;l++)e.setRenderTarget(this,l),e.clear(t,i,s);e.setRenderTarget(o)}}const cl=new V,k0=new V,z0=new Tt;class Ms{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=cl.subVectors(i,t).cross(k0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(cl),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const o=-(e.start.dot(this.normal)+this.constant)/s;return o<0||o>1?null:t.copy(e.start).addScaledVector(i,o)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||z0.getNormalMatrix(e),s=this.coplanarPoint(cl).applyMatrix4(e),o=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(o),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const _s=new ar,Fr=new V;class Nc{constructor(e=new Ms,t=new Ms,i=new Ms,s=new Ms,o=new Ms,l=new Ms){this.planes=[e,t,i,s,o,l]}set(e,t,i,s,o,l){const r=this.planes;return r[0].copy(e),r[1].copy(t),r[2].copy(i),r[3].copy(s),r[4].copy(o),r[5].copy(l),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=$i){const i=this.planes,s=e.elements,o=s[0],l=s[1],r=s[2],a=s[3],h=s[4],c=s[5],u=s[6],d=s[7],f=s[8],g=s[9],v=s[10],p=s[11],m=s[12],w=s[13],x=s[14],C=s[15];if(i[0].setComponents(a-o,d-h,p-f,C-m).normalize(),i[1].setComponents(a+o,d+h,p+f,C+m).normalize(),i[2].setComponents(a+l,d+c,p+g,C+w).normalize(),i[3].setComponents(a-l,d-c,p-g,C-w).normalize(),i[4].setComponents(a-r,d-u,p-v,C-x).normalize(),t===$i)i[5].setComponents(a+r,d+u,p+v,C+x).normalize();else if(t===va)i[5].setComponents(r,u,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),_s.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),_s.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(_s)}intersectsSprite(e){return _s.center.set(0,0,0),_s.radius=.7071067811865476,_s.applyMatrix4(e.matrixWorld),this.intersectsSphere(_s)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let o=0;o<6;o++)if(t[o].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(Fr.x=s.normal.x>0?e.max.x:e.min.x,Fr.y=s.normal.y>0?e.max.y:e.min.y,Fr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Fr)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Ef(){let n=null,e=!1,t=null,i=null;function s(o,l){t(o,l),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(o){t=o},setContext:function(o){n=o}}}function B0(n,e){const t=e.isWebGL2,i=new WeakMap;function s(h,c){const u=h.array,d=h.usage,f=u.byteLength,g=n.createBuffer();n.bindBuffer(c,g),n.bufferData(c,u,d),h.onUploadCallback();let v;if(u instanceof Float32Array)v=n.FLOAT;else if(u instanceof Uint16Array)if(h.isFloat16BufferAttribute)if(t)v=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else v=n.UNSIGNED_SHORT;else if(u instanceof Int16Array)v=n.SHORT;else if(u instanceof Uint32Array)v=n.UNSIGNED_INT;else if(u instanceof Int32Array)v=n.INT;else if(u instanceof Int8Array)v=n.BYTE;else if(u instanceof Uint8Array)v=n.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)v=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:g,type:v,bytesPerElement:u.BYTES_PER_ELEMENT,version:h.version,size:f}}function o(h,c,u){const d=c.array,f=c._updateRange,g=c.updateRanges;if(n.bindBuffer(u,h),f.count===-1&&g.length===0&&n.bufferSubData(u,0,d),g.length!==0){for(let v=0,p=g.length;v<p;v++){const m=g[v];t?n.bufferSubData(u,m.start*d.BYTES_PER_ELEMENT,d,m.start,m.count):n.bufferSubData(u,m.start*d.BYTES_PER_ELEMENT,d.subarray(m.start,m.start+m.count))}c.clearUpdateRanges()}f.count!==-1&&(t?n.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d,f.offset,f.count):n.bufferSubData(u,f.offset*d.BYTES_PER_ELEMENT,d.subarray(f.offset,f.offset+f.count)),f.count=-1),c.onUploadCallback()}function l(h){return h.isInterleavedBufferAttribute&&(h=h.data),i.get(h)}function r(h){h.isInterleavedBufferAttribute&&(h=h.data);const c=i.get(h);c&&(n.deleteBuffer(c.buffer),i.delete(h))}function a(h,c){if(h.isGLBufferAttribute){const d=i.get(h);(!d||d.version<h.version)&&i.set(h,{buffer:h.buffer,type:h.type,bytesPerElement:h.elementSize,version:h.version});return}h.isInterleavedBufferAttribute&&(h=h.data);const u=i.get(h);if(u===void 0)i.set(h,s(h,c));else if(u.version<h.version){if(u.size!==h.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");o(u.buffer,h,c),u.version=h.version}}return{get:l,remove:r,update:a}}class ds extends dn{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const o=e/2,l=t/2,r=Math.floor(i),a=Math.floor(s),h=r+1,c=a+1,u=e/r,d=t/a,f=[],g=[],v=[],p=[];for(let m=0;m<c;m++){const w=m*d-l;for(let x=0;x<h;x++){const C=x*u-o;g.push(C,-w,0),v.push(0,0,1),p.push(x/r),p.push(1-m/a)}}for(let m=0;m<a;m++)for(let w=0;w<r;w++){const x=w+h*m,C=w+h*(m+1),I=w+1+h*(m+1),D=w+1+h*m;f.push(x,C,D),f.push(C,I,D)}this.setIndex(f),this.setAttribute("position",new Lt(g,3)),this.setAttribute("normal",new Lt(v,3)),this.setAttribute("uv",new Lt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ds(e.width,e.height,e.widthSegments,e.heightSegments)}}var H0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,G0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,V0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,W0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,$0=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,X0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,q0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,j0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Y0=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Z0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,K0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,J0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Q0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,eg=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,tg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ng=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,ig=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,sg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,og=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,rg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ag=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,lg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,cg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,hg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ug=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,dg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,fg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,pg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,mg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,gg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vg="gl_FragColor = linearToOutputTexel( gl_FragColor );",_g=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,xg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,yg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Mg=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,wg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,bg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Sg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Eg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Tg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ag=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Rg=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Lg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Pg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Dg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ig=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Ug=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ng=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Og=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Fg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,kg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Bg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Hg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Gg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Vg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Wg=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$g=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Xg=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,qg=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,jg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Yg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Zg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Kg=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Qg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,ev=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,tv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,nv=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,iv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,sv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ov=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,rv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,av=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,cv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,hv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,uv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,dv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,fv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,pv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,mv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,gv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,vv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,_v=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,xv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Mv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,wv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,bv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Sv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ev=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Tv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Av=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Cv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Rv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Lv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Pv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Dv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Iv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Uv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Nv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ov=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Fv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,zv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Bv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Hv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vv=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$v=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,qv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,jv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Yv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Zv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Kv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,e1=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,t1=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n1=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,i1=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,s1=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,o1=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,r1=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,a1=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,l1=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,c1=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,h1=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,u1=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,d1=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,f1=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,p1=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,m1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,g1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,v1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,_1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,x1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,wt={alphahash_fragment:H0,alphahash_pars_fragment:G0,alphamap_fragment:V0,alphamap_pars_fragment:W0,alphatest_fragment:$0,alphatest_pars_fragment:X0,aomap_fragment:q0,aomap_pars_fragment:j0,batching_pars_vertex:Y0,batching_vertex:Z0,begin_vertex:K0,beginnormal_vertex:J0,bsdfs:Q0,iridescence_fragment:eg,bumpmap_pars_fragment:tg,clipping_planes_fragment:ng,clipping_planes_pars_fragment:ig,clipping_planes_pars_vertex:sg,clipping_planes_vertex:og,color_fragment:rg,color_pars_fragment:ag,color_pars_vertex:lg,color_vertex:cg,common:hg,cube_uv_reflection_fragment:ug,defaultnormal_vertex:dg,displacementmap_pars_vertex:fg,displacementmap_vertex:pg,emissivemap_fragment:mg,emissivemap_pars_fragment:gg,colorspace_fragment:vg,colorspace_pars_fragment:_g,envmap_fragment:xg,envmap_common_pars_fragment:yg,envmap_pars_fragment:Mg,envmap_pars_vertex:wg,envmap_physical_pars_fragment:Ug,envmap_vertex:bg,fog_vertex:Sg,fog_pars_vertex:Eg,fog_fragment:Tg,fog_pars_fragment:Ag,gradientmap_pars_fragment:Cg,lightmap_fragment:Rg,lightmap_pars_fragment:Lg,lights_lambert_fragment:Pg,lights_lambert_pars_fragment:Dg,lights_pars_begin:Ig,lights_toon_fragment:Ng,lights_toon_pars_fragment:Og,lights_phong_fragment:Fg,lights_phong_pars_fragment:kg,lights_physical_fragment:zg,lights_physical_pars_fragment:Bg,lights_fragment_begin:Hg,lights_fragment_maps:Gg,lights_fragment_end:Vg,logdepthbuf_fragment:Wg,logdepthbuf_pars_fragment:$g,logdepthbuf_pars_vertex:Xg,logdepthbuf_vertex:qg,map_fragment:jg,map_pars_fragment:Yg,map_particle_fragment:Zg,map_particle_pars_fragment:Kg,metalnessmap_fragment:Jg,metalnessmap_pars_fragment:Qg,morphcolor_vertex:ev,morphnormal_vertex:tv,morphtarget_pars_vertex:nv,morphtarget_vertex:iv,normal_fragment_begin:sv,normal_fragment_maps:ov,normal_pars_fragment:rv,normal_pars_vertex:av,normal_vertex:lv,normalmap_pars_fragment:cv,clearcoat_normal_fragment_begin:hv,clearcoat_normal_fragment_maps:uv,clearcoat_pars_fragment:dv,iridescence_pars_fragment:fv,opaque_fragment:pv,packing:mv,premultiplied_alpha_fragment:gv,project_vertex:vv,dithering_fragment:_v,dithering_pars_fragment:xv,roughnessmap_fragment:yv,roughnessmap_pars_fragment:Mv,shadowmap_pars_fragment:wv,shadowmap_pars_vertex:bv,shadowmap_vertex:Sv,shadowmask_pars_fragment:Ev,skinbase_vertex:Tv,skinning_pars_vertex:Av,skinning_vertex:Cv,skinnormal_vertex:Rv,specularmap_fragment:Lv,specularmap_pars_fragment:Pv,tonemapping_fragment:Dv,tonemapping_pars_fragment:Iv,transmission_fragment:Uv,transmission_pars_fragment:Nv,uv_pars_fragment:Ov,uv_pars_vertex:Fv,uv_vertex:kv,worldpos_vertex:zv,background_vert:Bv,background_frag:Hv,backgroundCube_vert:Gv,backgroundCube_frag:Vv,cube_vert:Wv,cube_frag:$v,depth_vert:Xv,depth_frag:qv,distanceRGBA_vert:jv,distanceRGBA_frag:Yv,equirect_vert:Zv,equirect_frag:Kv,linedashed_vert:Jv,linedashed_frag:Qv,meshbasic_vert:e1,meshbasic_frag:t1,meshlambert_vert:n1,meshlambert_frag:i1,meshmatcap_vert:s1,meshmatcap_frag:o1,meshnormal_vert:r1,meshnormal_frag:a1,meshphong_vert:l1,meshphong_frag:c1,meshphysical_vert:h1,meshphysical_frag:u1,meshtoon_vert:d1,meshtoon_frag:f1,points_vert:p1,points_frag:m1,shadow_vert:g1,shadow_frag:v1,sprite_vert:_1,sprite_frag:x1},Pe={common:{diffuse:{value:new Xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Tt},alphaMap:{value:null},alphaMapTransform:{value:new Tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Tt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Tt},normalScale:{value:new xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Tt},alphaTest:{value:0},uvTransform:{value:new Tt}},sprite:{diffuse:{value:new Xe(16777215)},opacity:{value:1},center:{value:new xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Tt},alphaMap:{value:null},alphaMapTransform:{value:new Tt},alphaTest:{value:0}}},qn={basic:{uniforms:Fn([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.fog]),vertexShader:wt.meshbasic_vert,fragmentShader:wt.meshbasic_frag},lambert:{uniforms:Fn([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,Pe.lights,{emissive:{value:new Xe(0)}}]),vertexShader:wt.meshlambert_vert,fragmentShader:wt.meshlambert_frag},phong:{uniforms:Fn([Pe.common,Pe.specularmap,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,Pe.lights,{emissive:{value:new Xe(0)},specular:{value:new Xe(1118481)},shininess:{value:30}}]),vertexShader:wt.meshphong_vert,fragmentShader:wt.meshphong_frag},standard:{uniforms:Fn([Pe.common,Pe.envmap,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.roughnessmap,Pe.metalnessmap,Pe.fog,Pe.lights,{emissive:{value:new Xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:wt.meshphysical_vert,fragmentShader:wt.meshphysical_frag},toon:{uniforms:Fn([Pe.common,Pe.aomap,Pe.lightmap,Pe.emissivemap,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.gradientmap,Pe.fog,Pe.lights,{emissive:{value:new Xe(0)}}]),vertexShader:wt.meshtoon_vert,fragmentShader:wt.meshtoon_frag},matcap:{uniforms:Fn([Pe.common,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,Pe.fog,{matcap:{value:null}}]),vertexShader:wt.meshmatcap_vert,fragmentShader:wt.meshmatcap_frag},points:{uniforms:Fn([Pe.points,Pe.fog]),vertexShader:wt.points_vert,fragmentShader:wt.points_frag},dashed:{uniforms:Fn([Pe.common,Pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:wt.linedashed_vert,fragmentShader:wt.linedashed_frag},depth:{uniforms:Fn([Pe.common,Pe.displacementmap]),vertexShader:wt.depth_vert,fragmentShader:wt.depth_frag},normal:{uniforms:Fn([Pe.common,Pe.bumpmap,Pe.normalmap,Pe.displacementmap,{opacity:{value:1}}]),vertexShader:wt.meshnormal_vert,fragmentShader:wt.meshnormal_frag},sprite:{uniforms:Fn([Pe.sprite,Pe.fog]),vertexShader:wt.sprite_vert,fragmentShader:wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:wt.background_vert,fragmentShader:wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:wt.backgroundCube_vert,fragmentShader:wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:wt.cube_vert,fragmentShader:wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:wt.equirect_vert,fragmentShader:wt.equirect_frag},distanceRGBA:{uniforms:Fn([Pe.common,Pe.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:wt.distanceRGBA_vert,fragmentShader:wt.distanceRGBA_frag},shadow:{uniforms:Fn([Pe.lights,Pe.fog,{color:{value:new Xe(0)},opacity:{value:1}}]),vertexShader:wt.shadow_vert,fragmentShader:wt.shadow_frag}};qn.physical={uniforms:Fn([qn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Tt},clearcoatNormalScale:{value:new xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Tt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Tt},sheen:{value:0},sheenColor:{value:new Xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Tt},transmissionSamplerSize:{value:new xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Tt},attenuationDistance:{value:0},attenuationColor:{value:new Xe(0)},specularColor:{value:new Xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Tt},anisotropyVector:{value:new xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Tt}}]),vertexShader:wt.meshphysical_vert,fragmentShader:wt.meshphysical_frag};const kr={r:0,b:0,g:0};function y1(n,e,t,i,s,o,l){const r=new Xe(0);let a=o===!0?0:1,h,c,u=null,d=0,f=null;function g(p,m){let w=!1,x=m.isScene===!0?m.background:null;x&&x.isTexture&&(x=(m.backgroundBlurriness>0?t:e).get(x)),x===null?v(r,a):x&&x.isColor&&(v(x,1),w=!0);const C=n.xr.getEnvironmentBlendMode();C==="additive"?i.buffers.color.setClear(0,0,0,1,l):C==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,l),(n.autoClear||w)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Ta)?(c===void 0&&(c=new ft(new Dn(1,1,1),new Mn({name:"BackgroundCubeMaterial",uniforms:go(qn.backgroundCube.uniforms),vertexShader:qn.backgroundCube.vertexShader,fragmentShader:qn.backgroundCube.fragmentShader,side:jn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(I,D,O){this.matrixWorld.copyPosition(O.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,c.material.toneMapped=Vt.getTransfer(x.colorSpace)!==qt,(u!==x||d!==x.version||f!==n.toneMapping)&&(c.material.needsUpdate=!0,u=x,d=x.version,f=n.toneMapping),c.layers.enableAll(),p.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(h===void 0&&(h=new ft(new ds(2,2),new Mn({name:"BackgroundMaterial",uniforms:go(qn.background.uniforms),vertexShader:qn.background.vertexShader,fragmentShader:qn.background.fragmentShader,side:us,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(h)),h.material.uniforms.t2D.value=x,h.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,h.material.toneMapped=Vt.getTransfer(x.colorSpace)!==qt,x.matrixAutoUpdate===!0&&x.updateMatrix(),h.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||d!==x.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,u=x,d=x.version,f=n.toneMapping),h.layers.enableAll(),p.unshift(h,h.geometry,h.material,0,0,null))}function v(p,m){p.getRGB(kr,wf(n)),i.buffers.color.setClear(kr.r,kr.g,kr.b,m,l)}return{getClearColor:function(){return r},setClearColor:function(p,m=1){r.set(p),a=m,v(r,a)},getClearAlpha:function(){return a},setClearAlpha:function(p){a=p,v(r,a)},render:g}}function M1(n,e,t,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),o=i.isWebGL2?null:e.get("OES_vertex_array_object"),l=i.isWebGL2||o!==null,r={},a=p(null);let h=a,c=!1;function u(z,A,S,M,L){let U=!1;if(l){const $=v(M,S,A);h!==$&&(h=$,f(h.object)),U=m(z,M,S,L),U&&w(z,M,S,L)}else{const $=A.wireframe===!0;(h.geometry!==M.id||h.program!==S.id||h.wireframe!==$)&&(h.geometry=M.id,h.program=S.id,h.wireframe=$,U=!0)}L!==null&&t.update(L,n.ELEMENT_ARRAY_BUFFER),(U||c)&&(c=!1,Q(z,A,S,M),L!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(L).buffer))}function d(){return i.isWebGL2?n.createVertexArray():o.createVertexArrayOES()}function f(z){return i.isWebGL2?n.bindVertexArray(z):o.bindVertexArrayOES(z)}function g(z){return i.isWebGL2?n.deleteVertexArray(z):o.deleteVertexArrayOES(z)}function v(z,A,S){const M=S.wireframe===!0;let L=r[z.id];L===void 0&&(L={},r[z.id]=L);let U=L[A.id];U===void 0&&(U={},L[A.id]=U);let $=U[M];return $===void 0&&($=p(d()),U[M]=$),$}function p(z){const A=[],S=[],M=[];for(let L=0;L<s;L++)A[L]=0,S[L]=0,M[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:S,attributeDivisors:M,object:z,attributes:{},index:null}}function m(z,A,S,M){const L=h.attributes,U=A.attributes;let $=0;const N=S.getAttributes();for(const te in N)if(N[te].location>=0){const ie=L[te];let de=U[te];if(de===void 0&&(te==="instanceMatrix"&&z.instanceMatrix&&(de=z.instanceMatrix),te==="instanceColor"&&z.instanceColor&&(de=z.instanceColor)),ie===void 0||ie.attribute!==de||de&&ie.data!==de.data)return!0;$++}return h.attributesNum!==$||h.index!==M}function w(z,A,S,M){const L={},U=A.attributes;let $=0;const N=S.getAttributes();for(const te in N)if(N[te].location>=0){let ie=U[te];ie===void 0&&(te==="instanceMatrix"&&z.instanceMatrix&&(ie=z.instanceMatrix),te==="instanceColor"&&z.instanceColor&&(ie=z.instanceColor));const de={};de.attribute=ie,ie&&ie.data&&(de.data=ie.data),L[te]=de,$++}h.attributes=L,h.attributesNum=$,h.index=M}function x(){const z=h.newAttributes;for(let A=0,S=z.length;A<S;A++)z[A]=0}function C(z){I(z,0)}function I(z,A){const S=h.newAttributes,M=h.enabledAttributes,L=h.attributeDivisors;S[z]=1,M[z]===0&&(n.enableVertexAttribArray(z),M[z]=1),L[z]!==A&&((i.isWebGL2?n:e.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](z,A),L[z]=A)}function D(){const z=h.newAttributes,A=h.enabledAttributes;for(let S=0,M=A.length;S<M;S++)A[S]!==z[S]&&(n.disableVertexAttribArray(S),A[S]=0)}function O(z,A,S,M,L,U,$){$===!0?n.vertexAttribIPointer(z,A,S,L,U):n.vertexAttribPointer(z,A,S,M,L,U)}function Q(z,A,S,M){if(i.isWebGL2===!1&&(z.isInstancedMesh||M.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;x();const L=M.attributes,U=S.getAttributes(),$=A.defaultAttributeValues;for(const N in U){const te=U[N];if(te.location>=0){let q=L[N];if(q===void 0&&(N==="instanceMatrix"&&z.instanceMatrix&&(q=z.instanceMatrix),N==="instanceColor"&&z.instanceColor&&(q=z.instanceColor)),q!==void 0){const ie=q.normalized,de=q.itemSize,we=t.get(q);if(we===void 0)continue;const se=we.buffer,oe=we.type,Ge=we.bytesPerElement,De=i.isWebGL2===!0&&(oe===n.INT||oe===n.UNSIGNED_INT||q.gpuType===sf);if(q.isInterleavedBufferAttribute){const Je=q.data,j=Je.stride,Se=q.offset;if(Je.isInstancedInterleavedBuffer){for(let ae=0;ae<te.locationSize;ae++)I(te.location+ae,Je.meshPerAttribute);z.isInstancedMesh!==!0&&M._maxInstanceCount===void 0&&(M._maxInstanceCount=Je.meshPerAttribute*Je.count)}else for(let ae=0;ae<te.locationSize;ae++)C(te.location+ae);n.bindBuffer(n.ARRAY_BUFFER,se);for(let ae=0;ae<te.locationSize;ae++)O(te.location+ae,de/te.locationSize,oe,ie,j*Ge,(Se+de/te.locationSize*ae)*Ge,De)}else{if(q.isInstancedBufferAttribute){for(let Je=0;Je<te.locationSize;Je++)I(te.location+Je,q.meshPerAttribute);z.isInstancedMesh!==!0&&M._maxInstanceCount===void 0&&(M._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let Je=0;Je<te.locationSize;Je++)C(te.location+Je);n.bindBuffer(n.ARRAY_BUFFER,se);for(let Je=0;Je<te.locationSize;Je++)O(te.location+Je,de/te.locationSize,oe,ie,de*Ge,de/te.locationSize*Je*Ge,De)}}else if($!==void 0){const ie=$[N];if(ie!==void 0)switch(ie.length){case 2:n.vertexAttrib2fv(te.location,ie);break;case 3:n.vertexAttrib3fv(te.location,ie);break;case 4:n.vertexAttrib4fv(te.location,ie);break;default:n.vertexAttrib1fv(te.location,ie)}}}}D()}function _(){F();for(const z in r){const A=r[z];for(const S in A){const M=A[S];for(const L in M)g(M[L].object),delete M[L];delete A[S]}delete r[z]}}function y(z){if(r[z.id]===void 0)return;const A=r[z.id];for(const S in A){const M=A[S];for(const L in M)g(M[L].object),delete M[L];delete A[S]}delete r[z.id]}function E(z){for(const A in r){const S=r[A];if(S[z.id]===void 0)continue;const M=S[z.id];for(const L in M)g(M[L].object),delete M[L];delete S[z.id]}}function F(){K(),c=!0,h!==a&&(h=a,f(h.object))}function K(){a.geometry=null,a.program=null,a.wireframe=!1}return{setup:u,reset:F,resetDefaultState:K,dispose:_,releaseStatesOfGeometry:y,releaseStatesOfProgram:E,initAttributes:x,enableAttribute:C,disableUnusedAttributes:D}}function w1(n,e,t,i){const s=i.isWebGL2;let o;function l(c){o=c}function r(c,u){n.drawArrays(o,c,u),t.update(u,o,1)}function a(c,u,d){if(d===0)return;let f,g;if(s)f=n,g="drawArraysInstanced";else if(f=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](o,c,u,d),t.update(u,o,d)}function h(c,u,d){if(d===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<d;g++)this.render(c[g],u[g]);else{f.multiDrawArraysWEBGL(o,c,0,u,0,d);let g=0;for(let v=0;v<d;v++)g+=u[v];t.update(g,o,1)}}this.setMode=l,this.render=r,this.renderInstances=a,this.renderMultiDraw=h}function b1(n,e,t){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const O=e.get("EXT_texture_filter_anisotropic");i=n.getParameter(O.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(O){if(O==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";O="mediump"}return O==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const l=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let r=t.precision!==void 0?t.precision:"highp";const a=o(r);a!==r&&(console.warn("THREE.WebGLRenderer:",r,"not supported, using",a,"instead."),r=a);const h=l||e.has("WEBGL_draw_buffers"),c=t.logarithmicDepthBuffer===!0,u=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),d=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),v=n.getParameter(n.MAX_VERTEX_ATTRIBS),p=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),m=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=d>0,C=l||e.has("OES_texture_float"),I=x&&C,D=l?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:l,drawBuffers:h,getMaxAnisotropy:s,getMaxPrecision:o,precision:r,logarithmicDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:g,maxAttributes:v,maxVertexUniforms:p,maxVaryings:m,maxFragmentUniforms:w,vertexTextures:x,floatFragmentTextures:C,floatVertexTextures:I,maxSamples:D}}function S1(n){const e=this;let t=null,i=0,s=!1,o=!1;const l=new Ms,r=new Tt,a={value:null,needsUpdate:!1};this.uniform=a,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){const f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){o=!0,c(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(u,d){t=c(u,d,0)},this.setState=function(u,d,f){const g=u.clippingPlanes,v=u.clipIntersection,p=u.clipShadows,m=n.get(u);if(!s||g===null||g.length===0||o&&!p)o?c(null):h();else{const w=o?0:i,x=w*4;let C=m.clippingState||null;a.value=C,C=c(g,d,x,f);for(let I=0;I!==x;++I)C[I]=t[I];m.clippingState=C,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=w}};function h(){a.value!==t&&(a.value=t,a.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function c(u,d,f,g){const v=u!==null?u.length:0;let p=null;if(v!==0){if(p=a.value,g!==!0||p===null){const m=f+v*4,w=d.matrixWorldInverse;r.getNormalMatrix(w),(p===null||p.length<m)&&(p=new Float32Array(m));for(let x=0,C=f;x!==v;++x,C+=4)l.copy(u[x]).applyMatrix4(w,r),l.normal.toArray(p,C),p[C+3]=l.constant}a.value=p,a.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}function E1(n){let e=new WeakMap;function t(l,r){return r===tc?l.mapping=uo:r===nc&&(l.mapping=fo),l}function i(l){if(l&&l.isTexture){const r=l.mapping;if(r===tc||r===nc)if(e.has(l)){const a=e.get(l).texture;return t(a,l.mapping)}else{const a=l.image;if(a&&a.height>0){const h=new F0(a.height/2);return h.fromEquirectangularTexture(n,l),e.set(l,h),l.addEventListener("dispose",s),t(h.texture,l.mapping)}else return null}}return l}function s(l){const r=l.target;r.removeEventListener("dispose",s);const a=e.get(r);a!==void 0&&(e.delete(r),a.dispose())}function o(){e=new WeakMap}return{get:i,dispose:o}}class Oc extends bf{constructor(e=-1,t=1,i=1,s=-1,o=.1,l=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=o,this.far=l,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,o,l){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=o,this.view.height=l,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let o=i-e,l=i+e,r=s+t,a=s-t;if(this.view!==null&&this.view.enabled){const h=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=h*this.view.offsetX,l=o+h*this.view.width,r-=c*this.view.offsetY,a=r-c*this.view.height}this.projectionMatrix.makeOrthographic(o,l,r,a,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const oo=4,au=[.125,.215,.35,.446,.526,.582],Es=20,hl=new Oc,lu=new Xe;let ul=null,dl=0,fl=0;const ws=(1+Math.sqrt(5))/2,Js=1/ws,cu=[new V(1,1,1),new V(-1,1,1),new V(1,1,-1),new V(-1,1,-1),new V(0,ws,Js),new V(0,ws,-Js),new V(Js,0,ws),new V(-Js,0,ws),new V(ws,Js,0),new V(-ws,Js,0)];class hu{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100){ul=this._renderer.getRenderTarget(),dl=this._renderer.getActiveCubeFace(),fl=this._renderer.getActiveMipmapLevel(),this._setSize(256);const o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(e,i,s,o),t>0&&this._blur(o,0,0,t),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=du(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(ul,dl,fl),e.scissorTest=!1,zr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===uo||e.mapping===fo?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),ul=this._renderer.getRenderTarget(),dl=this._renderer.getActiveCubeFace(),fl=this._renderer.getActiveMipmapLevel();const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:$n,minFilter:$n,generateMipmaps:!1,type:vi,format:mi,colorSpace:qi,depthBuffer:!1},s=uu(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=uu(e,t,i);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=T1(o)),this._blurMaterial=A1(o,e,t)}return s}_compileMaterial(e){const t=new ft(this._lodPlanes[0],e);this._renderer.compile(t,hl)}_sceneToCubeUV(e,t,i,s){const r=new Xn(90,1,t,i),a=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],c=this._renderer,u=c.autoClear,d=c.toneMapping;c.getClearColor(lu),c.toneMapping=cs,c.autoClear=!1;const f=new xi({name:"PMREM.Background",side:jn,depthWrite:!1,depthTest:!1}),g=new ft(new Dn,f);let v=!1;const p=e.background;p?p.isColor&&(f.color.copy(p),e.background=null,v=!0):(f.color.copy(lu),v=!0);for(let m=0;m<6;m++){const w=m%3;w===0?(r.up.set(0,a[m],0),r.lookAt(h[m],0,0)):w===1?(r.up.set(0,0,a[m]),r.lookAt(0,h[m],0)):(r.up.set(0,a[m],0),r.lookAt(0,0,h[m]));const x=this._cubeSize;zr(s,w*x,m>2?x:0,x,x),c.setRenderTarget(s),v&&c.render(g,r),c.render(e,r)}g.geometry.dispose(),g.material.dispose(),c.toneMapping=d,c.autoClear=u,e.background=p}_textureToCubeUV(e,t){const i=this._renderer,s=e.mapping===uo||e.mapping===fo;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=fu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=du());const o=s?this._cubemapMaterial:this._equirectMaterial,l=new ft(this._lodPlanes[0],o),r=o.uniforms;r.envMap.value=e;const a=this._cubeSize;zr(t,0,0,3*a,2*a),i.setRenderTarget(t),i.render(l,hl)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const o=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),l=cu[(s-1)%cu.length];this._blur(e,s-1,s,o,l)}t.autoClear=i}_blur(e,t,i,s,o){const l=this._pingPongRenderTarget;this._halfBlur(e,l,t,i,s,"latitudinal",o),this._halfBlur(l,e,i,i,s,"longitudinal",o)}_halfBlur(e,t,i,s,o,l,r){const a=this._renderer,h=this._blurMaterial;l!=="latitudinal"&&l!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const c=3,u=new ft(this._lodPlanes[s],h),d=h.uniforms,f=this._sizeLods[i]-1,g=isFinite(o)?Math.PI/(2*f):2*Math.PI/(2*Es-1),v=o/g,p=isFinite(o)?1+Math.floor(c*v):Es;p>Es&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Es}`);const m=[];let w=0;for(let O=0;O<Es;++O){const Q=O/v,_=Math.exp(-Q*Q/2);m.push(_),O===0?w+=_:O<p&&(w+=2*_)}for(let O=0;O<m.length;O++)m[O]=m[O]/w;d.envMap.value=e.texture,d.samples.value=p,d.weights.value=m,d.latitudinal.value=l==="latitudinal",r&&(d.poleAxis.value=r);const{_lodMax:x}=this;d.dTheta.value=g,d.mipInt.value=x-i;const C=this._sizeLods[s],I=3*C*(s>x-oo?s-x+oo:0),D=4*(this._cubeSize-C);zr(t,I,D,3*C,2*C),a.setRenderTarget(t),a.render(u,hl)}}function T1(n){const e=[],t=[],i=[];let s=n;const o=n-oo+1+au.length;for(let l=0;l<o;l++){const r=Math.pow(2,s);t.push(r);let a=1/r;l>n-oo?a=au[l-n+oo-1]:l===0&&(a=0),i.push(a);const h=1/(r-2),c=-h,u=1+h,d=[c,c,u,c,u,u,c,c,u,u,c,u],f=6,g=6,v=3,p=2,m=1,w=new Float32Array(v*g*f),x=new Float32Array(p*g*f),C=new Float32Array(m*g*f);for(let D=0;D<f;D++){const O=D%3*2/3-1,Q=D>2?0:-1,_=[O,Q,0,O+2/3,Q,0,O+2/3,Q+1,0,O,Q,0,O+2/3,Q+1,0,O,Q+1,0];w.set(_,v*g*D),x.set(d,p*g*D);const y=[D,D,D,D,D,D];C.set(y,m*g*D)}const I=new dn;I.setAttribute("position",new Hn(w,v)),I.setAttribute("uv",new Hn(x,p)),I.setAttribute("faceIndex",new Hn(C,m)),e.push(I),s>oo&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function uu(n,e,t){const i=new ei(n,e,t);return i.texture.mapping=Ta,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function zr(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function A1(n,e,t){const i=new Float32Array(Es),s=new V(0,1,0);return new Mn({name:"SphericalGaussianBlur",defines:{n:Es,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Xi,depthTest:!1,depthWrite:!1})}function du(){return new Mn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Xi,depthTest:!1,depthWrite:!1})}function fu(){return new Mn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Fc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Xi,depthTest:!1,depthWrite:!1})}function Fc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function C1(n){let e=new WeakMap,t=null;function i(r){if(r&&r.isTexture){const a=r.mapping,h=a===tc||a===nc,c=a===uo||a===fo;if(h||c)if(r.isRenderTargetTexture&&r.needsPMREMUpdate===!0){r.needsPMREMUpdate=!1;let u=e.get(r);return t===null&&(t=new hu(n)),u=h?t.fromEquirectangular(r,u):t.fromCubemap(r,u),e.set(r,u),u.texture}else{if(e.has(r))return e.get(r).texture;{const u=r.image;if(h&&u&&u.height>0||c&&u&&s(u)){t===null&&(t=new hu(n));const d=h?t.fromEquirectangular(r):t.fromCubemap(r);return e.set(r,d),r.addEventListener("dispose",o),d.texture}else return null}}}return r}function s(r){let a=0;const h=6;for(let c=0;c<h;c++)r[c]!==void 0&&a++;return a===h}function o(r){const a=r.target;a.removeEventListener("dispose",o);const h=e.get(a);h!==void 0&&(e.delete(a),h.dispose())}function l(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:l}}function R1(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(i){i.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(i){const s=t(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function L1(n,e,t,i){const s={},o=new WeakMap;function l(u){const d=u.target;d.index!==null&&e.remove(d.index);for(const g in d.attributes)e.remove(d.attributes[g]);for(const g in d.morphAttributes){const v=d.morphAttributes[g];for(let p=0,m=v.length;p<m;p++)e.remove(v[p])}d.removeEventListener("dispose",l),delete s[d.id];const f=o.get(d);f&&(e.remove(f),o.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function r(u,d){return s[d.id]===!0||(d.addEventListener("dispose",l),s[d.id]=!0,t.memory.geometries++),d}function a(u){const d=u.attributes;for(const g in d)e.update(d[g],n.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const v=f[g];for(let p=0,m=v.length;p<m;p++)e.update(v[p],n.ARRAY_BUFFER)}}function h(u){const d=[],f=u.index,g=u.attributes.position;let v=0;if(f!==null){const w=f.array;v=f.version;for(let x=0,C=w.length;x<C;x+=3){const I=w[x+0],D=w[x+1],O=w[x+2];d.push(I,D,D,O,O,I)}}else if(g!==void 0){const w=g.array;v=g.version;for(let x=0,C=w.length/3-1;x<C;x+=3){const I=x+0,D=x+1,O=x+2;d.push(I,D,D,O,O,I)}}else return;const p=new(pf(d)?Mf:yf)(d,1);p.version=v;const m=o.get(u);m&&e.remove(m),o.set(u,p)}function c(u){const d=o.get(u);if(d){const f=u.index;f!==null&&d.version<f.version&&h(u)}else h(u);return o.get(u)}return{get:r,update:a,getWireframeAttribute:c}}function P1(n,e,t,i){const s=i.isWebGL2;let o;function l(f){o=f}let r,a;function h(f){r=f.type,a=f.bytesPerElement}function c(f,g){n.drawElements(o,g,r,f*a),t.update(g,o,1)}function u(f,g,v){if(v===0)return;let p,m;if(s)p=n,m="drawElementsInstanced";else if(p=e.get("ANGLE_instanced_arrays"),m="drawElementsInstancedANGLE",p===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[m](o,g,r,f*a,v),t.update(g,o,v)}function d(f,g,v){if(v===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<v;m++)this.render(f[m]/a,g[m]);else{p.multiDrawElementsWEBGL(o,g,0,r,f,0,v);let m=0;for(let w=0;w<v;w++)m+=g[w];t.update(m,o,1)}}this.setMode=l,this.setIndex=h,this.render=c,this.renderInstances=u,this.renderMultiDraw=d}function D1(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(o,l,r){switch(t.calls++,l){case n.TRIANGLES:t.triangles+=r*(o/3);break;case n.LINES:t.lines+=r*(o/2);break;case n.LINE_STRIP:t.lines+=r*(o-1);break;case n.LINE_LOOP:t.lines+=r*o;break;case n.POINTS:t.points+=r*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",l);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function I1(n,e){return n[0]-e[0]}function U1(n,e){return Math.abs(e[1])-Math.abs(n[1])}function N1(n,e,t){const i={},s=new Float32Array(8),o=new WeakMap,l=new $t,r=[];for(let h=0;h<8;h++)r[h]=[h,0];function a(h,c,u){const d=h.morphTargetInfluences;if(e.isWebGL2===!0){const f=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,g=f!==void 0?f.length:0;let v=o.get(c);if(v===void 0||v.count!==g){let z=function(){F.dispose(),o.delete(c),c.removeEventListener("dispose",z)};v!==void 0&&v.texture.dispose();const w=c.morphAttributes.position!==void 0,x=c.morphAttributes.normal!==void 0,C=c.morphAttributes.color!==void 0,I=c.morphAttributes.position||[],D=c.morphAttributes.normal||[],O=c.morphAttributes.color||[];let Q=0;w===!0&&(Q=1),x===!0&&(Q=2),C===!0&&(Q=3);let _=c.attributes.position.count*Q,y=1;_>e.maxTextureSize&&(y=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);const E=new Float32Array(_*y*4*g),F=new vf(E,_,y,g);F.type=ls,F.needsUpdate=!0;const K=Q*4;for(let A=0;A<g;A++){const S=I[A],M=D[A],L=O[A],U=_*y*4*A;for(let $=0;$<S.count;$++){const N=$*K;w===!0&&(l.fromBufferAttribute(S,$),E[U+N+0]=l.x,E[U+N+1]=l.y,E[U+N+2]=l.z,E[U+N+3]=0),x===!0&&(l.fromBufferAttribute(M,$),E[U+N+4]=l.x,E[U+N+5]=l.y,E[U+N+6]=l.z,E[U+N+7]=0),C===!0&&(l.fromBufferAttribute(L,$),E[U+N+8]=l.x,E[U+N+9]=l.y,E[U+N+10]=l.z,E[U+N+11]=L.itemSize===4?l.w:1)}}v={count:g,texture:F,size:new xe(_,y)},o.set(c,v),c.addEventListener("dispose",z)}let p=0;for(let w=0;w<d.length;w++)p+=d[w];const m=c.morphTargetsRelative?1:1-p;u.getUniforms().setValue(n,"morphTargetBaseInfluence",m),u.getUniforms().setValue(n,"morphTargetInfluences",d),u.getUniforms().setValue(n,"morphTargetsTexture",v.texture,t),u.getUniforms().setValue(n,"morphTargetsTextureSize",v.size)}else{const f=d===void 0?0:d.length;let g=i[c.id];if(g===void 0||g.length!==f){g=[];for(let x=0;x<f;x++)g[x]=[x,0];i[c.id]=g}for(let x=0;x<f;x++){const C=g[x];C[0]=x,C[1]=d[x]}g.sort(U1);for(let x=0;x<8;x++)x<f&&g[x][1]?(r[x][0]=g[x][0],r[x][1]=g[x][1]):(r[x][0]=Number.MAX_SAFE_INTEGER,r[x][1]=0);r.sort(I1);const v=c.morphAttributes.position,p=c.morphAttributes.normal;let m=0;for(let x=0;x<8;x++){const C=r[x],I=C[0],D=C[1];I!==Number.MAX_SAFE_INTEGER&&D?(v&&c.getAttribute("morphTarget"+x)!==v[I]&&c.setAttribute("morphTarget"+x,v[I]),p&&c.getAttribute("morphNormal"+x)!==p[I]&&c.setAttribute("morphNormal"+x,p[I]),s[x]=D,m+=D):(v&&c.hasAttribute("morphTarget"+x)===!0&&c.deleteAttribute("morphTarget"+x),p&&c.hasAttribute("morphNormal"+x)===!0&&c.deleteAttribute("morphNormal"+x),s[x]=0)}const w=c.morphTargetsRelative?1:1-m;u.getUniforms().setValue(n,"morphTargetBaseInfluence",w),u.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:a}}function O1(n,e,t,i){let s=new WeakMap;function o(a){const h=i.render.frame,c=a.geometry,u=e.get(a,c);if(s.get(u)!==h&&(e.update(u),s.set(u,h)),a.isInstancedMesh&&(a.hasEventListener("dispose",r)===!1&&a.addEventListener("dispose",r),s.get(a)!==h&&(t.update(a.instanceMatrix,n.ARRAY_BUFFER),a.instanceColor!==null&&t.update(a.instanceColor,n.ARRAY_BUFFER),s.set(a,h))),a.isSkinnedMesh){const d=a.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return u}function l(){s=new WeakMap}function r(a){const h=a.target;h.removeEventListener("dispose",r),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:l}}class Tf extends Yn{constructor(e,t,i,s,o,l,r,a,h,c){if(c=c!==void 0?c:As,c!==As&&c!==po)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&c===As&&(i=as),i===void 0&&c===po&&(i=Ts),super(null,s,o,l,r,a,c,i,h),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=r!==void 0?r:zn,this.minFilter=a!==void 0?a:zn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const Af=new Yn,Cf=new Tf(1,1);Cf.compareFunction=ff;const Rf=new vf,Lf=new M0,Pf=new Sf,pu=[],mu=[],gu=new Float32Array(16),vu=new Float32Array(9),_u=new Float32Array(4);function yo(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let o=pu[s];if(o===void 0&&(o=new Float32Array(s),pu[s]=o),e!==0){i.toArray(o,0);for(let l=1,r=0;l!==e;++l)r+=t,n[l].toArray(o,r)}return o}function fn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function pn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Ra(n,e){let t=mu[e];t===void 0&&(t=new Int32Array(e),mu[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function F1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function k1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2fv(this.addr,e),pn(t,e)}}function z1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(fn(t,e))return;n.uniform3fv(this.addr,e),pn(t,e)}}function B1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4fv(this.addr,e),pn(t,e)}}function H1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,i))return;_u.set(i),n.uniformMatrix2fv(this.addr,!1,_u),pn(t,i)}}function G1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,i))return;vu.set(i),n.uniformMatrix3fv(this.addr,!1,vu),pn(t,i)}}function V1(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(fn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),pn(t,e)}else{if(fn(t,i))return;gu.set(i),n.uniformMatrix4fv(this.addr,!1,gu),pn(t,i)}}function W1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function $1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2iv(this.addr,e),pn(t,e)}}function X1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;n.uniform3iv(this.addr,e),pn(t,e)}}function q1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4iv(this.addr,e),pn(t,e)}}function j1(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Y1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(fn(t,e))return;n.uniform2uiv(this.addr,e),pn(t,e)}}function Z1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(fn(t,e))return;n.uniform3uiv(this.addr,e),pn(t,e)}}function K1(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(fn(t,e))return;n.uniform4uiv(this.addr,e),pn(t,e)}}function J1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const o=this.type===n.SAMPLER_2D_SHADOW?Cf:Af;t.setTexture2D(e||o,s)}function Q1(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Lf,s)}function e_(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Pf,s)}function t_(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Rf,s)}function n_(n){switch(n){case 5126:return F1;case 35664:return k1;case 35665:return z1;case 35666:return B1;case 35674:return H1;case 35675:return G1;case 35676:return V1;case 5124:case 35670:return W1;case 35667:case 35671:return $1;case 35668:case 35672:return X1;case 35669:case 35673:return q1;case 5125:return j1;case 36294:return Y1;case 36295:return Z1;case 36296:return K1;case 35678:case 36198:case 36298:case 36306:case 35682:return J1;case 35679:case 36299:case 36307:return Q1;case 35680:case 36300:case 36308:case 36293:return e_;case 36289:case 36303:case 36311:case 36292:return t_}}function i_(n,e){n.uniform1fv(this.addr,e)}function s_(n,e){const t=yo(e,this.size,2);n.uniform2fv(this.addr,t)}function o_(n,e){const t=yo(e,this.size,3);n.uniform3fv(this.addr,t)}function r_(n,e){const t=yo(e,this.size,4);n.uniform4fv(this.addr,t)}function a_(n,e){const t=yo(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function l_(n,e){const t=yo(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function c_(n,e){const t=yo(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function h_(n,e){n.uniform1iv(this.addr,e)}function u_(n,e){n.uniform2iv(this.addr,e)}function d_(n,e){n.uniform3iv(this.addr,e)}function f_(n,e){n.uniform4iv(this.addr,e)}function p_(n,e){n.uniform1uiv(this.addr,e)}function m_(n,e){n.uniform2uiv(this.addr,e)}function g_(n,e){n.uniform3uiv(this.addr,e)}function v_(n,e){n.uniform4uiv(this.addr,e)}function __(n,e,t){const i=this.cache,s=e.length,o=Ra(t,s);fn(i,o)||(n.uniform1iv(this.addr,o),pn(i,o));for(let l=0;l!==s;++l)t.setTexture2D(e[l]||Af,o[l])}function x_(n,e,t){const i=this.cache,s=e.length,o=Ra(t,s);fn(i,o)||(n.uniform1iv(this.addr,o),pn(i,o));for(let l=0;l!==s;++l)t.setTexture3D(e[l]||Lf,o[l])}function y_(n,e,t){const i=this.cache,s=e.length,o=Ra(t,s);fn(i,o)||(n.uniform1iv(this.addr,o),pn(i,o));for(let l=0;l!==s;++l)t.setTextureCube(e[l]||Pf,o[l])}function M_(n,e,t){const i=this.cache,s=e.length,o=Ra(t,s);fn(i,o)||(n.uniform1iv(this.addr,o),pn(i,o));for(let l=0;l!==s;++l)t.setTexture2DArray(e[l]||Rf,o[l])}function w_(n){switch(n){case 5126:return i_;case 35664:return s_;case 35665:return o_;case 35666:return r_;case 35674:return a_;case 35675:return l_;case 35676:return c_;case 5124:case 35670:return h_;case 35667:case 35671:return u_;case 35668:case 35672:return d_;case 35669:case 35673:return f_;case 5125:return p_;case 36294:return m_;case 36295:return g_;case 36296:return v_;case 35678:case 36198:case 36298:case 36306:case 35682:return __;case 35679:case 36299:case 36307:return x_;case 35680:case 36300:case 36308:case 36293:return y_;case 36289:case 36303:case 36311:case 36292:return M_}}class b_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=n_(t.type)}}class S_{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=w_(t.type)}}class E_{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let o=0,l=s.length;o!==l;++o){const r=s[o];r.setValue(e,t[r.id],i)}}}const pl=/(\w+)(\])?(\[|\.)?/g;function xu(n,e){n.seq.push(e),n.map[e.id]=e}function T_(n,e,t){const i=n.name,s=i.length;for(pl.lastIndex=0;;){const o=pl.exec(i),l=pl.lastIndex;let r=o[1];const a=o[2]==="]",h=o[3];if(a&&(r=r|0),h===void 0||h==="["&&l+2===s){xu(t,h===void 0?new b_(r,n,e):new S_(r,n,e));break}else{let u=t.map[r];u===void 0&&(u=new E_(r),xu(t,u)),t=u}}}class aa{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const o=e.getActiveUniform(t,s),l=e.getUniformLocation(t,o.name);T_(o,l,this)}}setValue(e,t,i,s){const o=this.map[t];o!==void 0&&o.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let o=0,l=t.length;o!==l;++o){const r=t[o],a=i[r.id];a.needsUpdate!==!1&&r.setValue(e,a.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,o=e.length;s!==o;++s){const l=e[s];l.id in t&&i.push(l)}return i}}function yu(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const A_=37297;let C_=0;function R_(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),o=Math.min(e+6,t.length);for(let l=s;l<o;l++){const r=l+1;i.push(`${r===e?">":" "} ${r}: ${t[l]}`)}return i.join(`
`)}function L_(n){const e=Vt.getPrimaries(Vt.workingColorSpace),t=Vt.getPrimaries(n);let i;switch(e===t?i="":e===ga&&t===ma?i="LinearDisplayP3ToLinearSRGB":e===ma&&t===ga&&(i="LinearSRGBToLinearDisplayP3"),n){case qi:case Aa:return[i,"LinearTransferOETF"];case nn:case Dc:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Mu(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=n.getShaderInfoLog(e).trim();if(i&&s==="")return"";const o=/ERROR: 0:(\d+)/.exec(s);if(o){const l=parseInt(o[1]);return t.toUpperCase()+`

`+s+`

`+R_(n.getShaderSource(e),l)}else return s}function P_(n,e){const t=L_(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function D_(n,e){let t;switch(e){case Jd:t="Linear";break;case Qd:t="Reinhard";break;case ef:t="OptimizedCineon";break;case Lc:t="ACESFilmic";break;case tf:t="AgX";break;case Om:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function I_(n){return[n.extensionDerivatives||n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(ro).join(`
`)}function U_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(ro).join(`
`)}function N_(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function O_(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const o=n.getActiveAttrib(e,s),l=o.name;let r=1;o.type===n.FLOAT_MAT2&&(r=2),o.type===n.FLOAT_MAT3&&(r=3),o.type===n.FLOAT_MAT4&&(r=4),t[l]={type:o.type,location:n.getAttribLocation(e,l),locationSize:r}}return t}function ro(n){return n!==""}function wu(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function bu(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const F_=/^[ \t]*#include +<([\w\d./]+)>/gm;function ac(n){return n.replace(F_,z_)}const k_=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function z_(n,e){let t=wt[e];if(t===void 0){const i=k_.get(e);if(i!==void 0)t=wt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return ac(t)}const B_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Su(n){return n.replace(B_,H_)}function H_(n,e,t,i){let s="";for(let o=parseInt(e);o<parseInt(t);o++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return s}function Eu(n){let e="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function G_(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Rc?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===hm?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Gi&&(e="SHADOWMAP_TYPE_VSM"),e}function V_(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case uo:case fo:e="ENVMAP_TYPE_CUBE";break;case Ta:e="ENVMAP_TYPE_CUBE_UV";break}return e}function W_(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case fo:e="ENVMAP_MODE_REFRACTION";break}return e}function $_(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Kd:e="ENVMAP_BLENDING_MULTIPLY";break;case Um:e="ENVMAP_BLENDING_MIX";break;case Nm:e="ENVMAP_BLENDING_ADD";break}return e}function X_(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function q_(n,e,t,i){const s=n.getContext(),o=t.defines;let l=t.vertexShader,r=t.fragmentShader;const a=G_(t),h=V_(t),c=W_(t),u=$_(t),d=X_(t),f=t.isWebGL2?"":I_(t),g=U_(t),v=N_(o),p=s.createProgram();let m,w,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ro).join(`
`),m.length>0&&(m+=`
`),w=[f,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v].filter(ro).join(`
`),w.length>0&&(w+=`
`)):(m=[Eu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+a:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ro).join(`
`),w=[f,Eu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,v,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+a:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==cs?"#define TONE_MAPPING":"",t.toneMapping!==cs?wt.tonemapping_pars_fragment:"",t.toneMapping!==cs?D_("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",wt.colorspace_pars_fragment,P_("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ro).join(`
`)),l=ac(l),l=wu(l,t),l=bu(l,t),r=ac(r),r=wu(r,t),r=bu(r,t),l=Su(l),r=Su(r),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,w=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===Vh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Vh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+w);const C=x+m+l,I=x+w+r,D=yu(s,s.VERTEX_SHADER,C),O=yu(s,s.FRAGMENT_SHADER,I);s.attachShader(p,D),s.attachShader(p,O),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function Q(F){if(n.debug.checkShaderErrors){const K=s.getProgramInfoLog(p).trim(),z=s.getShaderInfoLog(D).trim(),A=s.getShaderInfoLog(O).trim();let S=!0,M=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(S=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,p,D,O);else{const L=Mu(s,D,"vertex"),U=Mu(s,O,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Program Info Log: `+K+`
`+L+`
`+U)}else K!==""?console.warn("THREE.WebGLProgram: Program Info Log:",K):(z===""||A==="")&&(M=!1);M&&(F.diagnostics={runnable:S,programLog:K,vertexShader:{log:z,prefix:m},fragmentShader:{log:A,prefix:w}})}s.deleteShader(D),s.deleteShader(O),_=new aa(s,p),y=O_(s,p)}let _;this.getUniforms=function(){return _===void 0&&Q(this),_};let y;this.getAttributes=function(){return y===void 0&&Q(this),y};let E=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=s.getProgramParameter(p,A_)),E},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=C_++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=D,this.fragmentShader=O,this}let j_=0;class Y_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),o=this._getShaderStage(i),l=this._getShaderCacheForMaterial(e);return l.has(s)===!1&&(l.add(s),s.usedTimes++),l.has(o)===!1&&(l.add(o),o.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new Z_(e),t.set(e,i)),i}}class Z_{constructor(e){this.id=j_++,this.code=e,this.usedTimes=0}}function K_(n,e,t,i,s,o,l){const r=new Uc,a=new Y_,h=[],c=s.isWebGL2,u=s.logarithmicDepthBuffer,d=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(_){return _===0?"uv":`uv${_}`}function p(_,y,E,F,K){const z=F.fog,A=K.geometry,S=_.isMeshStandardMaterial?F.environment:null,M=(_.isMeshStandardMaterial?t:e).get(_.envMap||S),L=M&&M.mapping===Ta?M.image.height:null,U=g[_.type];_.precision!==null&&(f=s.getMaxPrecision(_.precision),f!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",f,"instead."));const $=A.morphAttributes.position||A.morphAttributes.normal||A.morphAttributes.color,N=$!==void 0?$.length:0;let te=0;A.morphAttributes.position!==void 0&&(te=1),A.morphAttributes.normal!==void 0&&(te=2),A.morphAttributes.color!==void 0&&(te=3);let q,ie,de,we;if(U){const sn=qn[U];q=sn.vertexShader,ie=sn.fragmentShader}else q=_.vertexShader,ie=_.fragmentShader,a.update(_),de=a.getVertexShaderID(_),we=a.getFragmentShaderID(_);const se=n.getRenderTarget(),oe=K.isInstancedMesh===!0,Ge=K.isBatchedMesh===!0,De=!!_.map,Je=!!_.matcap,j=!!M,Se=!!_.aoMap,ae=!!_.lightMap,be=!!_.bumpMap,ue=!!_.normalMap,Qe=!!_.displacementMap,ze=!!_.emissiveMap,P=!!_.metalnessMap,R=!!_.roughnessMap,ne=_.anisotropy>0,ve=_.clearcoat>0,Me=_.iridescence>0,fe=_.sheen>0,je=_.transmission>0,Le=ne&&!!_.anisotropyMap,Ve=ve&&!!_.clearcoatMap,st=ve&&!!_.clearcoatNormalMap,ct=ve&&!!_.clearcoatRoughnessMap,ye=Me&&!!_.iridescenceMap,Mt=Me&&!!_.iridescenceThicknessMap,mt=fe&&!!_.sheenColorMap,ht=fe&&!!_.sheenRoughnessMap,We=!!_.specularMap,$e=!!_.specularColorMap,pt=!!_.specularIntensityMap,ut=je&&!!_.transmissionMap,Ct=je&&!!_.thicknessMap,_t=!!_.gradientMap,Re=!!_.alphaMap,J=_.alphaTest>0,ke=!!_.alphaHash,Ie=!!_.extensions,lt=!!A.attributes.uv1,et=!!A.attributes.uv2,Ot=!!A.attributes.uv3;let kt=cs;return _.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(kt=n.toneMapping),{isWebGL2:c,shaderID:U,shaderType:_.type,shaderName:_.name,vertexShader:q,fragmentShader:ie,defines:_.defines,customVertexShaderID:de,customFragmentShaderID:we,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:f,batching:Ge,instancing:oe,instancingColor:oe&&K.instanceColor!==null,supportsVertexTextures:d,outputColorSpace:se===null?n.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:qi,map:De,matcap:Je,envMap:j,envMapMode:j&&M.mapping,envMapCubeUVHeight:L,aoMap:Se,lightMap:ae,bumpMap:be,normalMap:ue,displacementMap:d&&Qe,emissiveMap:ze,normalMapObjectSpace:ue&&_.normalMapType===jm,normalMapTangentSpace:ue&&_.normalMapType===df,metalnessMap:P,roughnessMap:R,anisotropy:ne,anisotropyMap:Le,clearcoat:ve,clearcoatMap:Ve,clearcoatNormalMap:st,clearcoatRoughnessMap:ct,iridescence:Me,iridescenceMap:ye,iridescenceThicknessMap:Mt,sheen:fe,sheenColorMap:mt,sheenRoughnessMap:ht,specularMap:We,specularColorMap:$e,specularIntensityMap:pt,transmission:je,transmissionMap:ut,thicknessMap:Ct,gradientMap:_t,opaque:_.transparent===!1&&_.blending===co,alphaMap:Re,alphaTest:J,alphaHash:ke,combine:_.combine,mapUv:De&&v(_.map.channel),aoMapUv:Se&&v(_.aoMap.channel),lightMapUv:ae&&v(_.lightMap.channel),bumpMapUv:be&&v(_.bumpMap.channel),normalMapUv:ue&&v(_.normalMap.channel),displacementMapUv:Qe&&v(_.displacementMap.channel),emissiveMapUv:ze&&v(_.emissiveMap.channel),metalnessMapUv:P&&v(_.metalnessMap.channel),roughnessMapUv:R&&v(_.roughnessMap.channel),anisotropyMapUv:Le&&v(_.anisotropyMap.channel),clearcoatMapUv:Ve&&v(_.clearcoatMap.channel),clearcoatNormalMapUv:st&&v(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ct&&v(_.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&v(_.iridescenceMap.channel),iridescenceThicknessMapUv:Mt&&v(_.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&v(_.sheenColorMap.channel),sheenRoughnessMapUv:ht&&v(_.sheenRoughnessMap.channel),specularMapUv:We&&v(_.specularMap.channel),specularColorMapUv:$e&&v(_.specularColorMap.channel),specularIntensityMapUv:pt&&v(_.specularIntensityMap.channel),transmissionMapUv:ut&&v(_.transmissionMap.channel),thicknessMapUv:Ct&&v(_.thicknessMap.channel),alphaMapUv:Re&&v(_.alphaMap.channel),vertexTangents:!!A.attributes.tangent&&(ue||ne),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!A.attributes.color&&A.attributes.color.itemSize===4,vertexUv1s:lt,vertexUv2s:et,vertexUv3s:Ot,pointsUvs:K.isPoints===!0&&!!A.attributes.uv&&(De||Re),fog:!!z,useFog:_.fog===!0,fogExp2:z&&z.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:K.isSkinnedMesh===!0,morphTargets:A.morphAttributes.position!==void 0,morphNormals:A.morphAttributes.normal!==void 0,morphColors:A.morphAttributes.color!==void 0,morphTargetsCount:N,morphTextureStride:te,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:l.numPlanes,numClipIntersection:l.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&E.length>0,shadowMapType:n.shadowMap.type,toneMapping:kt,useLegacyLights:n._useLegacyLights,decodeVideoTexture:De&&_.map.isVideoTexture===!0&&Vt.getTransfer(_.map.colorSpace)===qt,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Jt,flipSided:_.side===jn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionDerivatives:Ie&&_.extensions.derivatives===!0,extensionFragDepth:Ie&&_.extensions.fragDepth===!0,extensionDrawBuffers:Ie&&_.extensions.drawBuffers===!0,extensionShaderTextureLOD:Ie&&_.extensions.shaderTextureLOD===!0,extensionClipCullDistance:Ie&&_.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:c||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:c||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:c||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()}}function m(_){const y=[];if(_.shaderID?y.push(_.shaderID):(y.push(_.customVertexShaderID),y.push(_.customFragmentShaderID)),_.defines!==void 0)for(const E in _.defines)y.push(E),y.push(_.defines[E]);return _.isRawShaderMaterial===!1&&(w(y,_),x(y,_),y.push(n.outputColorSpace)),y.push(_.customProgramCacheKey),y.join()}function w(_,y){_.push(y.precision),_.push(y.outputColorSpace),_.push(y.envMapMode),_.push(y.envMapCubeUVHeight),_.push(y.mapUv),_.push(y.alphaMapUv),_.push(y.lightMapUv),_.push(y.aoMapUv),_.push(y.bumpMapUv),_.push(y.normalMapUv),_.push(y.displacementMapUv),_.push(y.emissiveMapUv),_.push(y.metalnessMapUv),_.push(y.roughnessMapUv),_.push(y.anisotropyMapUv),_.push(y.clearcoatMapUv),_.push(y.clearcoatNormalMapUv),_.push(y.clearcoatRoughnessMapUv),_.push(y.iridescenceMapUv),_.push(y.iridescenceThicknessMapUv),_.push(y.sheenColorMapUv),_.push(y.sheenRoughnessMapUv),_.push(y.specularMapUv),_.push(y.specularColorMapUv),_.push(y.specularIntensityMapUv),_.push(y.transmissionMapUv),_.push(y.thicknessMapUv),_.push(y.combine),_.push(y.fogExp2),_.push(y.sizeAttenuation),_.push(y.morphTargetsCount),_.push(y.morphAttributeCount),_.push(y.numDirLights),_.push(y.numPointLights),_.push(y.numSpotLights),_.push(y.numSpotLightMaps),_.push(y.numHemiLights),_.push(y.numRectAreaLights),_.push(y.numDirLightShadows),_.push(y.numPointLightShadows),_.push(y.numSpotLightShadows),_.push(y.numSpotLightShadowsWithMaps),_.push(y.numLightProbes),_.push(y.shadowMapType),_.push(y.toneMapping),_.push(y.numClippingPlanes),_.push(y.numClipIntersection),_.push(y.depthPacking)}function x(_,y){r.disableAll(),y.isWebGL2&&r.enable(0),y.supportsVertexTextures&&r.enable(1),y.instancing&&r.enable(2),y.instancingColor&&r.enable(3),y.matcap&&r.enable(4),y.envMap&&r.enable(5),y.normalMapObjectSpace&&r.enable(6),y.normalMapTangentSpace&&r.enable(7),y.clearcoat&&r.enable(8),y.iridescence&&r.enable(9),y.alphaTest&&r.enable(10),y.vertexColors&&r.enable(11),y.vertexAlphas&&r.enable(12),y.vertexUv1s&&r.enable(13),y.vertexUv2s&&r.enable(14),y.vertexUv3s&&r.enable(15),y.vertexTangents&&r.enable(16),y.anisotropy&&r.enable(17),y.alphaHash&&r.enable(18),y.batching&&r.enable(19),_.push(r.mask),r.disableAll(),y.fog&&r.enable(0),y.useFog&&r.enable(1),y.flatShading&&r.enable(2),y.logarithmicDepthBuffer&&r.enable(3),y.skinning&&r.enable(4),y.morphTargets&&r.enable(5),y.morphNormals&&r.enable(6),y.morphColors&&r.enable(7),y.premultipliedAlpha&&r.enable(8),y.shadowMapEnabled&&r.enable(9),y.useLegacyLights&&r.enable(10),y.doubleSided&&r.enable(11),y.flipSided&&r.enable(12),y.useDepthPacking&&r.enable(13),y.dithering&&r.enable(14),y.transmission&&r.enable(15),y.sheen&&r.enable(16),y.opaque&&r.enable(17),y.pointsUvs&&r.enable(18),y.decodeVideoTexture&&r.enable(19),_.push(r.mask)}function C(_){const y=g[_.type];let E;if(y){const F=qn[y];E=Ps.clone(F.uniforms)}else E=_.uniforms;return E}function I(_,y){let E;for(let F=0,K=h.length;F<K;F++){const z=h[F];if(z.cacheKey===y){E=z,++E.usedTimes;break}}return E===void 0&&(E=new q_(n,y,_,o),h.push(E)),E}function D(_){if(--_.usedTimes===0){const y=h.indexOf(_);h[y]=h[h.length-1],h.pop(),_.destroy()}}function O(_){a.remove(_)}function Q(){a.dispose()}return{getParameters:p,getProgramCacheKey:m,getUniforms:C,acquireProgram:I,releaseProgram:D,releaseShaderCache:O,programs:h,dispose:Q}}function J_(){let n=new WeakMap;function e(o){let l=n.get(o);return l===void 0&&(l={},n.set(o,l)),l}function t(o){n.delete(o)}function i(o,l,r){n.get(o)[l]=r}function s(){n=new WeakMap}return{get:e,remove:t,update:i,dispose:s}}function Q_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Tu(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Au(){const n=[];let e=0;const t=[],i=[],s=[];function o(){e=0,t.length=0,i.length=0,s.length=0}function l(u,d,f,g,v,p){let m=n[e];return m===void 0?(m={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:p},n[e]=m):(m.id=u.id,m.object=u,m.geometry=d,m.material=f,m.groupOrder=g,m.renderOrder=u.renderOrder,m.z=v,m.group=p),e++,m}function r(u,d,f,g,v,p){const m=l(u,d,f,g,v,p);f.transmission>0?i.push(m):f.transparent===!0?s.push(m):t.push(m)}function a(u,d,f,g,v,p){const m=l(u,d,f,g,v,p);f.transmission>0?i.unshift(m):f.transparent===!0?s.unshift(m):t.unshift(m)}function h(u,d){t.length>1&&t.sort(u||Q_),i.length>1&&i.sort(d||Tu),s.length>1&&s.sort(d||Tu)}function c(){for(let u=e,d=n.length;u<d;u++){const f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:s,init:o,push:r,unshift:a,finish:c,sort:h}}function ex(){let n=new WeakMap;function e(i,s){const o=n.get(i);let l;return o===void 0?(l=new Au,n.set(i,[l])):s>=o.length?(l=new Au,o.push(l)):l=o[s],l}function t(){n=new WeakMap}return{get:e,dispose:t}}function tx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new V,color:new Xe};break;case"SpotLight":t={position:new V,direction:new V,color:new Xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new V,color:new Xe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new V,skyColor:new Xe,groundColor:new Xe};break;case"RectAreaLight":t={color:new Xe,position:new V,halfWidth:new V,halfHeight:new V};break}return n[e.id]=t,t}}}function nx(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let ix=0;function sx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function ox(n,e){const t=new tx,i=nx(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)s.probe.push(new V);const o=new V,l=new Zt,r=new Zt;function a(c,u){let d=0,f=0,g=0;for(let F=0;F<9;F++)s.probe[F].set(0,0,0);let v=0,p=0,m=0,w=0,x=0,C=0,I=0,D=0,O=0,Q=0,_=0;c.sort(sx);const y=u===!0?Math.PI:1;for(let F=0,K=c.length;F<K;F++){const z=c[F],A=z.color,S=z.intensity,M=z.distance,L=z.shadow&&z.shadow.map?z.shadow.map.texture:null;if(z.isAmbientLight)d+=A.r*S*y,f+=A.g*S*y,g+=A.b*S*y;else if(z.isLightProbe){for(let U=0;U<9;U++)s.probe[U].addScaledVector(z.sh.coefficients[U],S);_++}else if(z.isDirectionalLight){const U=t.get(z);if(U.color.copy(z.color).multiplyScalar(z.intensity*y),z.castShadow){const $=z.shadow,N=i.get(z);N.shadowBias=$.bias,N.shadowNormalBias=$.normalBias,N.shadowRadius=$.radius,N.shadowMapSize=$.mapSize,s.directionalShadow[v]=N,s.directionalShadowMap[v]=L,s.directionalShadowMatrix[v]=z.shadow.matrix,C++}s.directional[v]=U,v++}else if(z.isSpotLight){const U=t.get(z);U.position.setFromMatrixPosition(z.matrixWorld),U.color.copy(A).multiplyScalar(S*y),U.distance=M,U.coneCos=Math.cos(z.angle),U.penumbraCos=Math.cos(z.angle*(1-z.penumbra)),U.decay=z.decay,s.spot[m]=U;const $=z.shadow;if(z.map&&(s.spotLightMap[O]=z.map,O++,$.updateMatrices(z),z.castShadow&&Q++),s.spotLightMatrix[m]=$.matrix,z.castShadow){const N=i.get(z);N.shadowBias=$.bias,N.shadowNormalBias=$.normalBias,N.shadowRadius=$.radius,N.shadowMapSize=$.mapSize,s.spotShadow[m]=N,s.spotShadowMap[m]=L,D++}m++}else if(z.isRectAreaLight){const U=t.get(z);U.color.copy(A).multiplyScalar(S),U.halfWidth.set(z.width*.5,0,0),U.halfHeight.set(0,z.height*.5,0),s.rectArea[w]=U,w++}else if(z.isPointLight){const U=t.get(z);if(U.color.copy(z.color).multiplyScalar(z.intensity*y),U.distance=z.distance,U.decay=z.decay,z.castShadow){const $=z.shadow,N=i.get(z);N.shadowBias=$.bias,N.shadowNormalBias=$.normalBias,N.shadowRadius=$.radius,N.shadowMapSize=$.mapSize,N.shadowCameraNear=$.camera.near,N.shadowCameraFar=$.camera.far,s.pointShadow[p]=N,s.pointShadowMap[p]=L,s.pointShadowMatrix[p]=z.shadow.matrix,I++}s.point[p]=U,p++}else if(z.isHemisphereLight){const U=t.get(z);U.skyColor.copy(z.color).multiplyScalar(S*y),U.groundColor.copy(z.groundColor).multiplyScalar(S*y),s.hemi[x]=U,x++}}w>0&&(e.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Pe.LTC_FLOAT_1,s.rectAreaLTC2=Pe.LTC_FLOAT_2):(s.rectAreaLTC1=Pe.LTC_HALF_1,s.rectAreaLTC2=Pe.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=Pe.LTC_FLOAT_1,s.rectAreaLTC2=Pe.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=Pe.LTC_HALF_1,s.rectAreaLTC2=Pe.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=d,s.ambient[1]=f,s.ambient[2]=g;const E=s.hash;(E.directionalLength!==v||E.pointLength!==p||E.spotLength!==m||E.rectAreaLength!==w||E.hemiLength!==x||E.numDirectionalShadows!==C||E.numPointShadows!==I||E.numSpotShadows!==D||E.numSpotMaps!==O||E.numLightProbes!==_)&&(s.directional.length=v,s.spot.length=m,s.rectArea.length=w,s.point.length=p,s.hemi.length=x,s.directionalShadow.length=C,s.directionalShadowMap.length=C,s.pointShadow.length=I,s.pointShadowMap.length=I,s.spotShadow.length=D,s.spotShadowMap.length=D,s.directionalShadowMatrix.length=C,s.pointShadowMatrix.length=I,s.spotLightMatrix.length=D+O-Q,s.spotLightMap.length=O,s.numSpotLightShadowsWithMaps=Q,s.numLightProbes=_,E.directionalLength=v,E.pointLength=p,E.spotLength=m,E.rectAreaLength=w,E.hemiLength=x,E.numDirectionalShadows=C,E.numPointShadows=I,E.numSpotShadows=D,E.numSpotMaps=O,E.numLightProbes=_,s.version=ix++)}function h(c,u){let d=0,f=0,g=0,v=0,p=0;const m=u.matrixWorldInverse;for(let w=0,x=c.length;w<x;w++){const C=c[w];if(C.isDirectionalLight){const I=s.directional[d];I.direction.setFromMatrixPosition(C.matrixWorld),o.setFromMatrixPosition(C.target.matrixWorld),I.direction.sub(o),I.direction.transformDirection(m),d++}else if(C.isSpotLight){const I=s.spot[g];I.position.setFromMatrixPosition(C.matrixWorld),I.position.applyMatrix4(m),I.direction.setFromMatrixPosition(C.matrixWorld),o.setFromMatrixPosition(C.target.matrixWorld),I.direction.sub(o),I.direction.transformDirection(m),g++}else if(C.isRectAreaLight){const I=s.rectArea[v];I.position.setFromMatrixPosition(C.matrixWorld),I.position.applyMatrix4(m),r.identity(),l.copy(C.matrixWorld),l.premultiply(m),r.extractRotation(l),I.halfWidth.set(C.width*.5,0,0),I.halfHeight.set(0,C.height*.5,0),I.halfWidth.applyMatrix4(r),I.halfHeight.applyMatrix4(r),v++}else if(C.isPointLight){const I=s.point[f];I.position.setFromMatrixPosition(C.matrixWorld),I.position.applyMatrix4(m),f++}else if(C.isHemisphereLight){const I=s.hemi[p];I.direction.setFromMatrixPosition(C.matrixWorld),I.direction.transformDirection(m),p++}}}return{setup:a,setupView:h,state:s}}function Cu(n,e){const t=new ox(n,e),i=[],s=[];function o(){i.length=0,s.length=0}function l(u){i.push(u)}function r(u){s.push(u)}function a(u){t.setup(i,u)}function h(u){t.setupView(i,u)}return{init:o,state:{lightsArray:i,shadowsArray:s,lights:t},setupLights:a,setupLightsView:h,pushLight:l,pushShadow:r}}function rx(n,e){let t=new WeakMap;function i(o,l=0){const r=t.get(o);let a;return r===void 0?(a=new Cu(n,e),t.set(o,[a])):l>=r.length?(a=new Cu(n,e),r.push(a)):a=r[l],a}function s(){t=new WeakMap}return{get:i,dispose:s}}class ax extends xo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Xm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class lx extends xo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const cx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,hx=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function ux(n,e,t){let i=new Nc;const s=new xe,o=new xe,l=new $t,r=new ax({depthPacking:qm}),a=new lx,h={},c=t.maxTextureSize,u={[us]:jn,[jn]:us,[Jt]:Jt},d=new Mn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new xe},radius:{value:4}},vertexShader:cx,fragmentShader:hx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;const g=new dn;g.setAttribute("position",new Hn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new ft(g,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Rc;let m=this.type;this.render=function(D,O,Q){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||D.length===0)return;const _=n.getRenderTarget(),y=n.getActiveCubeFace(),E=n.getActiveMipmapLevel(),F=n.state;F.setBlending(Xi),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const K=m!==Gi&&this.type===Gi,z=m===Gi&&this.type!==Gi;for(let A=0,S=D.length;A<S;A++){const M=D[A],L=M.shadow;if(L===void 0){console.warn("THREE.WebGLShadowMap:",M,"has no shadow.");continue}if(L.autoUpdate===!1&&L.needsUpdate===!1)continue;s.copy(L.mapSize);const U=L.getFrameExtents();if(s.multiply(U),o.copy(L.mapSize),(s.x>c||s.y>c)&&(s.x>c&&(o.x=Math.floor(c/U.x),s.x=o.x*U.x,L.mapSize.x=o.x),s.y>c&&(o.y=Math.floor(c/U.y),s.y=o.y*U.y,L.mapSize.y=o.y)),L.map===null||K===!0||z===!0){const N=this.type!==Gi?{minFilter:zn,magFilter:zn}:{};L.map!==null&&L.map.dispose(),L.map=new ei(s.x,s.y,N),L.map.texture.name=M.name+".shadowMap",L.camera.updateProjectionMatrix()}n.setRenderTarget(L.map),n.clear();const $=L.getViewportCount();for(let N=0;N<$;N++){const te=L.getViewport(N);l.set(o.x*te.x,o.y*te.y,o.x*te.z,o.y*te.w),F.viewport(l),L.updateMatrices(M,N),i=L.getFrustum(),C(O,Q,L.camera,M,this.type)}L.isPointLightShadow!==!0&&this.type===Gi&&w(L,Q),L.needsUpdate=!1}m=this.type,p.needsUpdate=!1,n.setRenderTarget(_,y,E)};function w(D,O){const Q=e.update(v);d.defines.VSM_SAMPLES!==D.blurSamples&&(d.defines.VSM_SAMPLES=D.blurSamples,f.defines.VSM_SAMPLES=D.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),D.mapPass===null&&(D.mapPass=new ei(s.x,s.y)),d.uniforms.shadow_pass.value=D.map.texture,d.uniforms.resolution.value=D.mapSize,d.uniforms.radius.value=D.radius,n.setRenderTarget(D.mapPass),n.clear(),n.renderBufferDirect(O,null,Q,d,v,null),f.uniforms.shadow_pass.value=D.mapPass.texture,f.uniforms.resolution.value=D.mapSize,f.uniforms.radius.value=D.radius,n.setRenderTarget(D.map),n.clear(),n.renderBufferDirect(O,null,Q,f,v,null)}function x(D,O,Q,_){let y=null;const E=Q.isPointLight===!0?D.customDistanceMaterial:D.customDepthMaterial;if(E!==void 0)y=E;else if(y=Q.isPointLight===!0?a:r,n.localClippingEnabled&&O.clipShadows===!0&&Array.isArray(O.clippingPlanes)&&O.clippingPlanes.length!==0||O.displacementMap&&O.displacementScale!==0||O.alphaMap&&O.alphaTest>0||O.map&&O.alphaTest>0){const F=y.uuid,K=O.uuid;let z=h[F];z===void 0&&(z={},h[F]=z);let A=z[K];A===void 0&&(A=y.clone(),z[K]=A,O.addEventListener("dispose",I)),y=A}if(y.visible=O.visible,y.wireframe=O.wireframe,_===Gi?y.side=O.shadowSide!==null?O.shadowSide:O.side:y.side=O.shadowSide!==null?O.shadowSide:u[O.side],y.alphaMap=O.alphaMap,y.alphaTest=O.alphaTest,y.map=O.map,y.clipShadows=O.clipShadows,y.clippingPlanes=O.clippingPlanes,y.clipIntersection=O.clipIntersection,y.displacementMap=O.displacementMap,y.displacementScale=O.displacementScale,y.displacementBias=O.displacementBias,y.wireframeLinewidth=O.wireframeLinewidth,y.linewidth=O.linewidth,Q.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const F=n.properties.get(y);F.light=Q}return y}function C(D,O,Q,_,y){if(D.visible===!1)return;if(D.layers.test(O.layers)&&(D.isMesh||D.isLine||D.isPoints)&&(D.castShadow||D.receiveShadow&&y===Gi)&&(!D.frustumCulled||i.intersectsObject(D))){D.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,D.matrixWorld);const K=e.update(D),z=D.material;if(Array.isArray(z)){const A=K.groups;for(let S=0,M=A.length;S<M;S++){const L=A[S],U=z[L.materialIndex];if(U&&U.visible){const $=x(D,U,_,y);D.onBeforeShadow(n,D,O,Q,K,$,L),n.renderBufferDirect(Q,null,K,$,D,L),D.onAfterShadow(n,D,O,Q,K,$,L)}}}else if(z.visible){const A=x(D,z,_,y);D.onBeforeShadow(n,D,O,Q,K,A,null),n.renderBufferDirect(Q,null,K,A,D,null),D.onAfterShadow(n,D,O,Q,K,A,null)}}const F=D.children;for(let K=0,z=F.length;K<z;K++)C(F[K],O,Q,_,y)}function I(D){D.target.removeEventListener("dispose",I);for(const Q in h){const _=h[Q],y=D.target.uuid;y in _&&(_[y].dispose(),delete _[y])}}}function dx(n,e,t){const i=t.isWebGL2;function s(){let J=!1;const ke=new $t;let Ie=null;const lt=new $t(0,0,0,0);return{setMask:function(et){Ie!==et&&!J&&(n.colorMask(et,et,et,et),Ie=et)},setLocked:function(et){J=et},setClear:function(et,Ot,kt,zt,sn){sn===!0&&(et*=zt,Ot*=zt,kt*=zt),ke.set(et,Ot,kt,zt),lt.equals(ke)===!1&&(n.clearColor(et,Ot,kt,zt),lt.copy(ke))},reset:function(){J=!1,Ie=null,lt.set(-1,0,0,0)}}}function o(){let J=!1,ke=null,Ie=null,lt=null;return{setTest:function(et){et?Ge(n.DEPTH_TEST):De(n.DEPTH_TEST)},setMask:function(et){ke!==et&&!J&&(n.depthMask(et),ke=et)},setFunc:function(et){if(Ie!==et){switch(et){case Am:n.depthFunc(n.NEVER);break;case Cm:n.depthFunc(n.ALWAYS);break;case Rm:n.depthFunc(n.LESS);break;case da:n.depthFunc(n.LEQUAL);break;case Lm:n.depthFunc(n.EQUAL);break;case Pm:n.depthFunc(n.GEQUAL);break;case Dm:n.depthFunc(n.GREATER);break;case Im:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Ie=et}},setLocked:function(et){J=et},setClear:function(et){lt!==et&&(n.clearDepth(et),lt=et)},reset:function(){J=!1,ke=null,Ie=null,lt=null}}}function l(){let J=!1,ke=null,Ie=null,lt=null,et=null,Ot=null,kt=null,zt=null,sn=null;return{setTest:function(Dt){J||(Dt?Ge(n.STENCIL_TEST):De(n.STENCIL_TEST))},setMask:function(Dt){ke!==Dt&&!J&&(n.stencilMask(Dt),ke=Dt)},setFunc:function(Dt,Kt,In){(Ie!==Dt||lt!==Kt||et!==In)&&(n.stencilFunc(Dt,Kt,In),Ie=Dt,lt=Kt,et=In)},setOp:function(Dt,Kt,In){(Ot!==Dt||kt!==Kt||zt!==In)&&(n.stencilOp(Dt,Kt,In),Ot=Dt,kt=Kt,zt=In)},setLocked:function(Dt){J=Dt},setClear:function(Dt){sn!==Dt&&(n.clearStencil(Dt),sn=Dt)},reset:function(){J=!1,ke=null,Ie=null,lt=null,et=null,Ot=null,kt=null,zt=null,sn=null}}}const r=new s,a=new o,h=new l,c=new WeakMap,u=new WeakMap;let d={},f={},g=new WeakMap,v=[],p=null,m=!1,w=null,x=null,C=null,I=null,D=null,O=null,Q=null,_=new Xe(0,0,0),y=0,E=!1,F=null,K=null,z=null,A=null,S=null;const M=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let L=!1,U=0;const $=n.getParameter(n.VERSION);$.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec($)[1]),L=U>=1):$.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec($)[1]),L=U>=2);let N=null,te={};const q=n.getParameter(n.SCISSOR_BOX),ie=n.getParameter(n.VIEWPORT),de=new $t().fromArray(q),we=new $t().fromArray(ie);function se(J,ke,Ie,lt){const et=new Uint8Array(4),Ot=n.createTexture();n.bindTexture(J,Ot),n.texParameteri(J,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(J,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let kt=0;kt<Ie;kt++)i&&(J===n.TEXTURE_3D||J===n.TEXTURE_2D_ARRAY)?n.texImage3D(ke,0,n.RGBA,1,1,lt,0,n.RGBA,n.UNSIGNED_BYTE,et):n.texImage2D(ke+kt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,et);return Ot}const oe={};oe[n.TEXTURE_2D]=se(n.TEXTURE_2D,n.TEXTURE_2D,1),oe[n.TEXTURE_CUBE_MAP]=se(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(oe[n.TEXTURE_2D_ARRAY]=se(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),oe[n.TEXTURE_3D]=se(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),r.setClear(0,0,0,1),a.setClear(1),h.setClear(0),Ge(n.DEPTH_TEST),a.setFunc(da),ze(!1),P(hh),Ge(n.CULL_FACE),ue(Xi);function Ge(J){d[J]!==!0&&(n.enable(J),d[J]=!0)}function De(J){d[J]!==!1&&(n.disable(J),d[J]=!1)}function Je(J,ke){return f[J]!==ke?(n.bindFramebuffer(J,ke),f[J]=ke,i&&(J===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=ke),J===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=ke)),!0):!1}function j(J,ke){let Ie=v,lt=!1;if(J)if(Ie=g.get(ke),Ie===void 0&&(Ie=[],g.set(ke,Ie)),J.isWebGLMultipleRenderTargets){const et=J.texture;if(Ie.length!==et.length||Ie[0]!==n.COLOR_ATTACHMENT0){for(let Ot=0,kt=et.length;Ot<kt;Ot++)Ie[Ot]=n.COLOR_ATTACHMENT0+Ot;Ie.length=et.length,lt=!0}}else Ie[0]!==n.COLOR_ATTACHMENT0&&(Ie[0]=n.COLOR_ATTACHMENT0,lt=!0);else Ie[0]!==n.BACK&&(Ie[0]=n.BACK,lt=!0);lt&&(t.isWebGL2?n.drawBuffers(Ie):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(Ie))}function Se(J){return p!==J?(n.useProgram(J),p=J,!0):!1}const ae={[Ss]:n.FUNC_ADD,[dm]:n.FUNC_SUBTRACT,[fm]:n.FUNC_REVERSE_SUBTRACT};if(i)ae[fh]=n.MIN,ae[ph]=n.MAX;else{const J=e.get("EXT_blend_minmax");J!==null&&(ae[fh]=J.MIN_EXT,ae[ph]=J.MAX_EXT)}const be={[pm]:n.ZERO,[mm]:n.ONE,[gm]:n.SRC_COLOR,[Ql]:n.SRC_ALPHA,[wm]:n.SRC_ALPHA_SATURATE,[ym]:n.DST_COLOR,[_m]:n.DST_ALPHA,[vm]:n.ONE_MINUS_SRC_COLOR,[ec]:n.ONE_MINUS_SRC_ALPHA,[Mm]:n.ONE_MINUS_DST_COLOR,[xm]:n.ONE_MINUS_DST_ALPHA,[bm]:n.CONSTANT_COLOR,[Sm]:n.ONE_MINUS_CONSTANT_COLOR,[Em]:n.CONSTANT_ALPHA,[Tm]:n.ONE_MINUS_CONSTANT_ALPHA};function ue(J,ke,Ie,lt,et,Ot,kt,zt,sn,Dt){if(J===Xi){m===!0&&(De(n.BLEND),m=!1);return}if(m===!1&&(Ge(n.BLEND),m=!0),J!==um){if(J!==w||Dt!==E){if((x!==Ss||D!==Ss)&&(n.blendEquation(n.FUNC_ADD),x=Ss,D=Ss),Dt)switch(J){case co:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ua:n.blendFunc(n.ONE,n.ONE);break;case uh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case dh:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",J);break}else switch(J){case co:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ua:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case uh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case dh:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",J);break}C=null,I=null,O=null,Q=null,_.set(0,0,0),y=0,w=J,E=Dt}return}et=et||ke,Ot=Ot||Ie,kt=kt||lt,(ke!==x||et!==D)&&(n.blendEquationSeparate(ae[ke],ae[et]),x=ke,D=et),(Ie!==C||lt!==I||Ot!==O||kt!==Q)&&(n.blendFuncSeparate(be[Ie],be[lt],be[Ot],be[kt]),C=Ie,I=lt,O=Ot,Q=kt),(zt.equals(_)===!1||sn!==y)&&(n.blendColor(zt.r,zt.g,zt.b,sn),_.copy(zt),y=sn),w=J,E=!1}function Qe(J,ke){J.side===Jt?De(n.CULL_FACE):Ge(n.CULL_FACE);let Ie=J.side===jn;ke&&(Ie=!Ie),ze(Ie),J.blending===co&&J.transparent===!1?ue(Xi):ue(J.blending,J.blendEquation,J.blendSrc,J.blendDst,J.blendEquationAlpha,J.blendSrcAlpha,J.blendDstAlpha,J.blendColor,J.blendAlpha,J.premultipliedAlpha),a.setFunc(J.depthFunc),a.setTest(J.depthTest),a.setMask(J.depthWrite),r.setMask(J.colorWrite);const lt=J.stencilWrite;h.setTest(lt),lt&&(h.setMask(J.stencilWriteMask),h.setFunc(J.stencilFunc,J.stencilRef,J.stencilFuncMask),h.setOp(J.stencilFail,J.stencilZFail,J.stencilZPass)),ne(J.polygonOffset,J.polygonOffsetFactor,J.polygonOffsetUnits),J.alphaToCoverage===!0?Ge(n.SAMPLE_ALPHA_TO_COVERAGE):De(n.SAMPLE_ALPHA_TO_COVERAGE)}function ze(J){F!==J&&(J?n.frontFace(n.CW):n.frontFace(n.CCW),F=J)}function P(J){J!==lm?(Ge(n.CULL_FACE),J!==K&&(J===hh?n.cullFace(n.BACK):J===cm?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):De(n.CULL_FACE),K=J}function R(J){J!==z&&(L&&n.lineWidth(J),z=J)}function ne(J,ke,Ie){J?(Ge(n.POLYGON_OFFSET_FILL),(A!==ke||S!==Ie)&&(n.polygonOffset(ke,Ie),A=ke,S=Ie)):De(n.POLYGON_OFFSET_FILL)}function ve(J){J?Ge(n.SCISSOR_TEST):De(n.SCISSOR_TEST)}function Me(J){J===void 0&&(J=n.TEXTURE0+M-1),N!==J&&(n.activeTexture(J),N=J)}function fe(J,ke,Ie){Ie===void 0&&(N===null?Ie=n.TEXTURE0+M-1:Ie=N);let lt=te[Ie];lt===void 0&&(lt={type:void 0,texture:void 0},te[Ie]=lt),(lt.type!==J||lt.texture!==ke)&&(N!==Ie&&(n.activeTexture(Ie),N=Ie),n.bindTexture(J,ke||oe[J]),lt.type=J,lt.texture=ke)}function je(){const J=te[N];J!==void 0&&J.type!==void 0&&(n.bindTexture(J.type,null),J.type=void 0,J.texture=void 0)}function Le(){try{n.compressedTexImage2D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function Ve(){try{n.compressedTexImage3D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function st(){try{n.texSubImage2D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function ct(){try{n.texSubImage3D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function ye(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function Mt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function mt(){try{n.texStorage2D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function ht(){try{n.texStorage3D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function We(){try{n.texImage2D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function $e(){try{n.texImage3D.apply(n,arguments)}catch(J){console.error("THREE.WebGLState:",J)}}function pt(J){de.equals(J)===!1&&(n.scissor(J.x,J.y,J.z,J.w),de.copy(J))}function ut(J){we.equals(J)===!1&&(n.viewport(J.x,J.y,J.z,J.w),we.copy(J))}function Ct(J,ke){let Ie=u.get(ke);Ie===void 0&&(Ie=new WeakMap,u.set(ke,Ie));let lt=Ie.get(J);lt===void 0&&(lt=n.getUniformBlockIndex(ke,J.name),Ie.set(J,lt))}function _t(J,ke){const lt=u.get(ke).get(J);c.get(ke)!==lt&&(n.uniformBlockBinding(ke,lt,J.__bindingPointIndex),c.set(ke,lt))}function Re(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},N=null,te={},f={},g=new WeakMap,v=[],p=null,m=!1,w=null,x=null,C=null,I=null,D=null,O=null,Q=null,_=new Xe(0,0,0),y=0,E=!1,F=null,K=null,z=null,A=null,S=null,de.set(0,0,n.canvas.width,n.canvas.height),we.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),h.reset()}return{buffers:{color:r,depth:a,stencil:h},enable:Ge,disable:De,bindFramebuffer:Je,drawBuffers:j,useProgram:Se,setBlending:ue,setMaterial:Qe,setFlipSided:ze,setCullFace:P,setLineWidth:R,setPolygonOffset:ne,setScissorTest:ve,activeTexture:Me,bindTexture:fe,unbindTexture:je,compressedTexImage2D:Le,compressedTexImage3D:Ve,texImage2D:We,texImage3D:$e,updateUBOMapping:Ct,uniformBlockBinding:_t,texStorage2D:mt,texStorage3D:ht,texSubImage2D:st,texSubImage3D:ct,compressedTexSubImage2D:ye,compressedTexSubImage3D:Mt,scissor:pt,viewport:ut,reset:Re}}function fx(n,e,t,i,s,o,l){const r=s.isWebGL2,a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,h=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new WeakMap;let u;const d=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,R){return f?new OffscreenCanvas(P,R):xa("canvas")}function v(P,R,ne,ve){let Me=1;if((P.width>ve||P.height>ve)&&(Me=ve/Math.max(P.width,P.height)),Me<1||R===!0)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap){const fe=R?_a:Math.floor,je=fe(Me*P.width),Le=fe(Me*P.height);u===void 0&&(u=g(je,Le));const Ve=ne?g(je,Le):u;return Ve.width=je,Ve.height=Le,Ve.getContext("2d").drawImage(P,0,0,je,Le),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+P.width+"x"+P.height+") to ("+je+"x"+Le+")."),Ve}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+P.width+"x"+P.height+")."),P;return P}function p(P){return rc(P.width)&&rc(P.height)}function m(P){return r?!1:P.wrapS!==pi||P.wrapT!==pi||P.minFilter!==zn&&P.minFilter!==$n}function w(P,R){return P.generateMipmaps&&R&&P.minFilter!==zn&&P.minFilter!==$n}function x(P){n.generateMipmap(P)}function C(P,R,ne,ve,Me=!1){if(r===!1)return R;if(P!==null){if(n[P]!==void 0)return n[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let fe=R;if(R===n.RED&&(ne===n.FLOAT&&(fe=n.R32F),ne===n.HALF_FLOAT&&(fe=n.R16F),ne===n.UNSIGNED_BYTE&&(fe=n.R8)),R===n.RED_INTEGER&&(ne===n.UNSIGNED_BYTE&&(fe=n.R8UI),ne===n.UNSIGNED_SHORT&&(fe=n.R16UI),ne===n.UNSIGNED_INT&&(fe=n.R32UI),ne===n.BYTE&&(fe=n.R8I),ne===n.SHORT&&(fe=n.R16I),ne===n.INT&&(fe=n.R32I)),R===n.RG&&(ne===n.FLOAT&&(fe=n.RG32F),ne===n.HALF_FLOAT&&(fe=n.RG16F),ne===n.UNSIGNED_BYTE&&(fe=n.RG8)),R===n.RGBA){const je=Me?pa:Vt.getTransfer(ve);ne===n.FLOAT&&(fe=n.RGBA32F),ne===n.HALF_FLOAT&&(fe=n.RGBA16F),ne===n.UNSIGNED_BYTE&&(fe=je===qt?n.SRGB8_ALPHA8:n.RGBA8),ne===n.UNSIGNED_SHORT_4_4_4_4&&(fe=n.RGBA4),ne===n.UNSIGNED_SHORT_5_5_5_1&&(fe=n.RGB5_A1)}return(fe===n.R16F||fe===n.R32F||fe===n.RG16F||fe===n.RG32F||fe===n.RGBA16F||fe===n.RGBA32F)&&e.get("EXT_color_buffer_float"),fe}function I(P,R,ne){return w(P,ne)===!0||P.isFramebufferTexture&&P.minFilter!==zn&&P.minFilter!==$n?Math.log2(Math.max(R.width,R.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?R.mipmaps.length:1}function D(P){return P===zn||P===mh||P===Ha?n.NEAREST:n.LINEAR}function O(P){const R=P.target;R.removeEventListener("dispose",O),_(R),R.isVideoTexture&&c.delete(R)}function Q(P){const R=P.target;R.removeEventListener("dispose",Q),E(R)}function _(P){const R=i.get(P);if(R.__webglInit===void 0)return;const ne=P.source,ve=d.get(ne);if(ve){const Me=ve[R.__cacheKey];Me.usedTimes--,Me.usedTimes===0&&y(P),Object.keys(ve).length===0&&d.delete(ne)}i.remove(P)}function y(P){const R=i.get(P);n.deleteTexture(R.__webglTexture);const ne=P.source,ve=d.get(ne);delete ve[R.__cacheKey],l.memory.textures--}function E(P){const R=P.texture,ne=i.get(P),ve=i.get(R);if(ve.__webglTexture!==void 0&&(n.deleteTexture(ve.__webglTexture),l.memory.textures--),P.depthTexture&&P.depthTexture.dispose(),P.isWebGLCubeRenderTarget)for(let Me=0;Me<6;Me++){if(Array.isArray(ne.__webglFramebuffer[Me]))for(let fe=0;fe<ne.__webglFramebuffer[Me].length;fe++)n.deleteFramebuffer(ne.__webglFramebuffer[Me][fe]);else n.deleteFramebuffer(ne.__webglFramebuffer[Me]);ne.__webglDepthbuffer&&n.deleteRenderbuffer(ne.__webglDepthbuffer[Me])}else{if(Array.isArray(ne.__webglFramebuffer))for(let Me=0;Me<ne.__webglFramebuffer.length;Me++)n.deleteFramebuffer(ne.__webglFramebuffer[Me]);else n.deleteFramebuffer(ne.__webglFramebuffer);if(ne.__webglDepthbuffer&&n.deleteRenderbuffer(ne.__webglDepthbuffer),ne.__webglMultisampledFramebuffer&&n.deleteFramebuffer(ne.__webglMultisampledFramebuffer),ne.__webglColorRenderbuffer)for(let Me=0;Me<ne.__webglColorRenderbuffer.length;Me++)ne.__webglColorRenderbuffer[Me]&&n.deleteRenderbuffer(ne.__webglColorRenderbuffer[Me]);ne.__webglDepthRenderbuffer&&n.deleteRenderbuffer(ne.__webglDepthRenderbuffer)}if(P.isWebGLMultipleRenderTargets)for(let Me=0,fe=R.length;Me<fe;Me++){const je=i.get(R[Me]);je.__webglTexture&&(n.deleteTexture(je.__webglTexture),l.memory.textures--),i.remove(R[Me])}i.remove(R),i.remove(P)}let F=0;function K(){F=0}function z(){const P=F;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),F+=1,P}function A(P){const R=[];return R.push(P.wrapS),R.push(P.wrapT),R.push(P.wrapR||0),R.push(P.magFilter),R.push(P.minFilter),R.push(P.anisotropy),R.push(P.internalFormat),R.push(P.format),R.push(P.type),R.push(P.generateMipmaps),R.push(P.premultiplyAlpha),R.push(P.flipY),R.push(P.unpackAlignment),R.push(P.colorSpace),R.join()}function S(P,R){const ne=i.get(P);if(P.isVideoTexture&&Qe(P),P.isRenderTargetTexture===!1&&P.version>0&&ne.__version!==P.version){const ve=P.image;if(ve===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ve.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{de(ne,P,R);return}}t.bindTexture(n.TEXTURE_2D,ne.__webglTexture,n.TEXTURE0+R)}function M(P,R){const ne=i.get(P);if(P.version>0&&ne.__version!==P.version){de(ne,P,R);return}t.bindTexture(n.TEXTURE_2D_ARRAY,ne.__webglTexture,n.TEXTURE0+R)}function L(P,R){const ne=i.get(P);if(P.version>0&&ne.__version!==P.version){de(ne,P,R);return}t.bindTexture(n.TEXTURE_3D,ne.__webglTexture,n.TEXTURE0+R)}function U(P,R){const ne=i.get(P);if(P.version>0&&ne.__version!==P.version){we(ne,P,R);return}t.bindTexture(n.TEXTURE_CUBE_MAP,ne.__webglTexture,n.TEXTURE0+R)}const $={[fa]:n.REPEAT,[pi]:n.CLAMP_TO_EDGE,[ic]:n.MIRRORED_REPEAT},N={[zn]:n.NEAREST,[mh]:n.NEAREST_MIPMAP_NEAREST,[Ha]:n.NEAREST_MIPMAP_LINEAR,[$n]:n.LINEAR,[Fm]:n.LINEAR_MIPMAP_NEAREST,[er]:n.LINEAR_MIPMAP_LINEAR},te={[Ym]:n.NEVER,[t0]:n.ALWAYS,[Zm]:n.LESS,[ff]:n.LEQUAL,[Km]:n.EQUAL,[e0]:n.GEQUAL,[Jm]:n.GREATER,[Qm]:n.NOTEQUAL};function q(P,R,ne){if(ne?(n.texParameteri(P,n.TEXTURE_WRAP_S,$[R.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,$[R.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,$[R.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,N[R.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,N[R.minFilter])):(n.texParameteri(P,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(P,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(R.wrapS!==pi||R.wrapT!==pi)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(P,n.TEXTURE_MAG_FILTER,D(R.magFilter)),n.texParameteri(P,n.TEXTURE_MIN_FILTER,D(R.minFilter)),R.minFilter!==zn&&R.minFilter!==$n&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),R.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,te[R.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const ve=e.get("EXT_texture_filter_anisotropic");if(R.magFilter===zn||R.minFilter!==Ha&&R.minFilter!==er||R.type===ls&&e.has("OES_texture_float_linear")===!1||r===!1&&R.type===vi&&e.has("OES_texture_half_float_linear")===!1)return;(R.anisotropy>1||i.get(R).__currentAnisotropy)&&(n.texParameterf(P,ve.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,s.getMaxAnisotropy())),i.get(R).__currentAnisotropy=R.anisotropy)}}function ie(P,R){let ne=!1;P.__webglInit===void 0&&(P.__webglInit=!0,R.addEventListener("dispose",O));const ve=R.source;let Me=d.get(ve);Me===void 0&&(Me={},d.set(ve,Me));const fe=A(R);if(fe!==P.__cacheKey){Me[fe]===void 0&&(Me[fe]={texture:n.createTexture(),usedTimes:0},l.memory.textures++,ne=!0),Me[fe].usedTimes++;const je=Me[P.__cacheKey];je!==void 0&&(Me[P.__cacheKey].usedTimes--,je.usedTimes===0&&y(R)),P.__cacheKey=fe,P.__webglTexture=Me[fe].texture}return ne}function de(P,R,ne){let ve=n.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(ve=n.TEXTURE_2D_ARRAY),R.isData3DTexture&&(ve=n.TEXTURE_3D);const Me=ie(P,R),fe=R.source;t.bindTexture(ve,P.__webglTexture,n.TEXTURE0+ne);const je=i.get(fe);if(fe.version!==je.__version||Me===!0){t.activeTexture(n.TEXTURE0+ne);const Le=Vt.getPrimaries(Vt.workingColorSpace),Ve=R.colorSpace===ri?null:Vt.getPrimaries(R.colorSpace),st=R.colorSpace===ri||Le===Ve?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,R.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,R.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);const ct=m(R)&&p(R.image)===!1;let ye=v(R.image,ct,!1,s.maxTextureSize);ye=ze(R,ye);const Mt=p(ye)||r,mt=o.convert(R.format,R.colorSpace);let ht=o.convert(R.type),We=C(R.internalFormat,mt,ht,R.colorSpace,R.isVideoTexture);q(ve,R,Mt);let $e;const pt=R.mipmaps,ut=r&&R.isVideoTexture!==!0&&We!==hf,Ct=je.__version===void 0||Me===!0,_t=I(R,ye,Mt);if(R.isDepthTexture)We=n.DEPTH_COMPONENT,r?R.type===ls?We=n.DEPTH_COMPONENT32F:R.type===as?We=n.DEPTH_COMPONENT24:R.type===Ts?We=n.DEPTH24_STENCIL8:We=n.DEPTH_COMPONENT16:R.type===ls&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),R.format===As&&We===n.DEPTH_COMPONENT&&R.type!==Pc&&R.type!==as&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),R.type=as,ht=o.convert(R.type)),R.format===po&&We===n.DEPTH_COMPONENT&&(We=n.DEPTH_STENCIL,R.type!==Ts&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),R.type=Ts,ht=o.convert(R.type))),Ct&&(ut?t.texStorage2D(n.TEXTURE_2D,1,We,ye.width,ye.height):t.texImage2D(n.TEXTURE_2D,0,We,ye.width,ye.height,0,mt,ht,null));else if(R.isDataTexture)if(pt.length>0&&Mt){ut&&Ct&&t.texStorage2D(n.TEXTURE_2D,_t,We,pt[0].width,pt[0].height);for(let Re=0,J=pt.length;Re<J;Re++)$e=pt[Re],ut?t.texSubImage2D(n.TEXTURE_2D,Re,0,0,$e.width,$e.height,mt,ht,$e.data):t.texImage2D(n.TEXTURE_2D,Re,We,$e.width,$e.height,0,mt,ht,$e.data);R.generateMipmaps=!1}else ut?(Ct&&t.texStorage2D(n.TEXTURE_2D,_t,We,ye.width,ye.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,ye.width,ye.height,mt,ht,ye.data)):t.texImage2D(n.TEXTURE_2D,0,We,ye.width,ye.height,0,mt,ht,ye.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){ut&&Ct&&t.texStorage3D(n.TEXTURE_2D_ARRAY,_t,We,pt[0].width,pt[0].height,ye.depth);for(let Re=0,J=pt.length;Re<J;Re++)$e=pt[Re],R.format!==mi?mt!==null?ut?t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Re,0,0,0,$e.width,$e.height,ye.depth,mt,$e.data,0,0):t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Re,We,$e.width,$e.height,ye.depth,0,$e.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ut?t.texSubImage3D(n.TEXTURE_2D_ARRAY,Re,0,0,0,$e.width,$e.height,ye.depth,mt,ht,$e.data):t.texImage3D(n.TEXTURE_2D_ARRAY,Re,We,$e.width,$e.height,ye.depth,0,mt,ht,$e.data)}else{ut&&Ct&&t.texStorage2D(n.TEXTURE_2D,_t,We,pt[0].width,pt[0].height);for(let Re=0,J=pt.length;Re<J;Re++)$e=pt[Re],R.format!==mi?mt!==null?ut?t.compressedTexSubImage2D(n.TEXTURE_2D,Re,0,0,$e.width,$e.height,mt,$e.data):t.compressedTexImage2D(n.TEXTURE_2D,Re,We,$e.width,$e.height,0,$e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ut?t.texSubImage2D(n.TEXTURE_2D,Re,0,0,$e.width,$e.height,mt,ht,$e.data):t.texImage2D(n.TEXTURE_2D,Re,We,$e.width,$e.height,0,mt,ht,$e.data)}else if(R.isDataArrayTexture)ut?(Ct&&t.texStorage3D(n.TEXTURE_2D_ARRAY,_t,We,ye.width,ye.height,ye.depth),t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,ye.width,ye.height,ye.depth,mt,ht,ye.data)):t.texImage3D(n.TEXTURE_2D_ARRAY,0,We,ye.width,ye.height,ye.depth,0,mt,ht,ye.data);else if(R.isData3DTexture)ut?(Ct&&t.texStorage3D(n.TEXTURE_3D,_t,We,ye.width,ye.height,ye.depth),t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,ye.width,ye.height,ye.depth,mt,ht,ye.data)):t.texImage3D(n.TEXTURE_3D,0,We,ye.width,ye.height,ye.depth,0,mt,ht,ye.data);else if(R.isFramebufferTexture){if(Ct)if(ut)t.texStorage2D(n.TEXTURE_2D,_t,We,ye.width,ye.height);else{let Re=ye.width,J=ye.height;for(let ke=0;ke<_t;ke++)t.texImage2D(n.TEXTURE_2D,ke,We,Re,J,0,mt,ht,null),Re>>=1,J>>=1}}else if(pt.length>0&&Mt){ut&&Ct&&t.texStorage2D(n.TEXTURE_2D,_t,We,pt[0].width,pt[0].height);for(let Re=0,J=pt.length;Re<J;Re++)$e=pt[Re],ut?t.texSubImage2D(n.TEXTURE_2D,Re,0,0,mt,ht,$e):t.texImage2D(n.TEXTURE_2D,Re,We,mt,ht,$e);R.generateMipmaps=!1}else ut?(Ct&&t.texStorage2D(n.TEXTURE_2D,_t,We,ye.width,ye.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,mt,ht,ye)):t.texImage2D(n.TEXTURE_2D,0,We,mt,ht,ye);w(R,Mt)&&x(ve),je.__version=fe.version,R.onUpdate&&R.onUpdate(R)}P.__version=R.version}function we(P,R,ne){if(R.image.length!==6)return;const ve=ie(P,R),Me=R.source;t.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+ne);const fe=i.get(Me);if(Me.version!==fe.__version||ve===!0){t.activeTexture(n.TEXTURE0+ne);const je=Vt.getPrimaries(Vt.workingColorSpace),Le=R.colorSpace===ri?null:Vt.getPrimaries(R.colorSpace),Ve=R.colorSpace===ri||je===Le?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,R.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,R.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve);const st=R.isCompressedTexture||R.image[0].isCompressedTexture,ct=R.image[0]&&R.image[0].isDataTexture,ye=[];for(let Re=0;Re<6;Re++)!st&&!ct?ye[Re]=v(R.image[Re],!1,!0,s.maxCubemapSize):ye[Re]=ct?R.image[Re].image:R.image[Re],ye[Re]=ze(R,ye[Re]);const Mt=ye[0],mt=p(Mt)||r,ht=o.convert(R.format,R.colorSpace),We=o.convert(R.type),$e=C(R.internalFormat,ht,We,R.colorSpace),pt=r&&R.isVideoTexture!==!0,ut=fe.__version===void 0||ve===!0;let Ct=I(R,Mt,mt);q(n.TEXTURE_CUBE_MAP,R,mt);let _t;if(st){pt&&ut&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ct,$e,Mt.width,Mt.height);for(let Re=0;Re<6;Re++){_t=ye[Re].mipmaps;for(let J=0;J<_t.length;J++){const ke=_t[J];R.format!==mi?ht!==null?pt?t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J,0,0,ke.width,ke.height,ht,ke.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J,$e,ke.width,ke.height,0,ke.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):pt?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J,0,0,ke.width,ke.height,ht,We,ke.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J,$e,ke.width,ke.height,0,ht,We,ke.data)}}}else{_t=R.mipmaps,pt&&ut&&(_t.length>0&&Ct++,t.texStorage2D(n.TEXTURE_CUBE_MAP,Ct,$e,ye[0].width,ye[0].height));for(let Re=0;Re<6;Re++)if(ct){pt?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,0,0,ye[Re].width,ye[Re].height,ht,We,ye[Re].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,$e,ye[Re].width,ye[Re].height,0,ht,We,ye[Re].data);for(let J=0;J<_t.length;J++){const Ie=_t[J].image[Re].image;pt?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J+1,0,0,Ie.width,Ie.height,ht,We,Ie.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J+1,$e,Ie.width,Ie.height,0,ht,We,Ie.data)}}else{pt?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,0,0,ht,We,ye[Re]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,0,$e,ht,We,ye[Re]);for(let J=0;J<_t.length;J++){const ke=_t[J];pt?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J+1,0,0,ht,We,ke.image[Re]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Re,J+1,$e,ht,We,ke.image[Re])}}}w(R,mt)&&x(n.TEXTURE_CUBE_MAP),fe.__version=Me.version,R.onUpdate&&R.onUpdate(R)}P.__version=R.version}function se(P,R,ne,ve,Me,fe){const je=o.convert(ne.format,ne.colorSpace),Le=o.convert(ne.type),Ve=C(ne.internalFormat,je,Le,ne.colorSpace);if(!i.get(R).__hasExternalTextures){const ct=Math.max(1,R.width>>fe),ye=Math.max(1,R.height>>fe);Me===n.TEXTURE_3D||Me===n.TEXTURE_2D_ARRAY?t.texImage3D(Me,fe,Ve,ct,ye,R.depth,0,je,Le,null):t.texImage2D(Me,fe,Ve,ct,ye,0,je,Le,null)}t.bindFramebuffer(n.FRAMEBUFFER,P),ue(R)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ve,Me,i.get(ne).__webglTexture,0,be(R)):(Me===n.TEXTURE_2D||Me>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&Me<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ve,Me,i.get(ne).__webglTexture,fe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function oe(P,R,ne){if(n.bindRenderbuffer(n.RENDERBUFFER,P),R.depthBuffer&&!R.stencilBuffer){let ve=r===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(ne||ue(R)){const Me=R.depthTexture;Me&&Me.isDepthTexture&&(Me.type===ls?ve=n.DEPTH_COMPONENT32F:Me.type===as&&(ve=n.DEPTH_COMPONENT24));const fe=be(R);ue(R)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,fe,ve,R.width,R.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,fe,ve,R.width,R.height)}else n.renderbufferStorage(n.RENDERBUFFER,ve,R.width,R.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,P)}else if(R.depthBuffer&&R.stencilBuffer){const ve=be(R);ne&&ue(R)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ve,n.DEPTH24_STENCIL8,R.width,R.height):ue(R)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ve,n.DEPTH24_STENCIL8,R.width,R.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,P)}else{const ve=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let Me=0;Me<ve.length;Me++){const fe=ve[Me],je=o.convert(fe.format,fe.colorSpace),Le=o.convert(fe.type),Ve=C(fe.internalFormat,je,Le,fe.colorSpace),st=be(R);ne&&ue(R)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,st,Ve,R.width,R.height):ue(R)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,st,Ve,R.width,R.height):n.renderbufferStorage(n.RENDERBUFFER,Ve,R.width,R.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ge(P,R){if(R&&R.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,P),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(R.depthTexture).__webglTexture||R.depthTexture.image.width!==R.width||R.depthTexture.image.height!==R.height)&&(R.depthTexture.image.width=R.width,R.depthTexture.image.height=R.height,R.depthTexture.needsUpdate=!0),S(R.depthTexture,0);const ve=i.get(R.depthTexture).__webglTexture,Me=be(R);if(R.depthTexture.format===As)ue(R)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ve,0,Me):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ve,0);else if(R.depthTexture.format===po)ue(R)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ve,0,Me):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ve,0);else throw new Error("Unknown depthTexture format")}function De(P){const R=i.get(P),ne=P.isWebGLCubeRenderTarget===!0;if(P.depthTexture&&!R.__autoAllocateDepthBuffer){if(ne)throw new Error("target.depthTexture not supported in Cube render targets");Ge(R.__webglFramebuffer,P)}else if(ne){R.__webglDepthbuffer=[];for(let ve=0;ve<6;ve++)t.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer[ve]),R.__webglDepthbuffer[ve]=n.createRenderbuffer(),oe(R.__webglDepthbuffer[ve],P,!1)}else t.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer=n.createRenderbuffer(),oe(R.__webglDepthbuffer,P,!1);t.bindFramebuffer(n.FRAMEBUFFER,null)}function Je(P,R,ne){const ve=i.get(P);R!==void 0&&se(ve.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),ne!==void 0&&De(P)}function j(P){const R=P.texture,ne=i.get(P),ve=i.get(R);P.addEventListener("dispose",Q),P.isWebGLMultipleRenderTargets!==!0&&(ve.__webglTexture===void 0&&(ve.__webglTexture=n.createTexture()),ve.__version=R.version,l.memory.textures++);const Me=P.isWebGLCubeRenderTarget===!0,fe=P.isWebGLMultipleRenderTargets===!0,je=p(P)||r;if(Me){ne.__webglFramebuffer=[];for(let Le=0;Le<6;Le++)if(r&&R.mipmaps&&R.mipmaps.length>0){ne.__webglFramebuffer[Le]=[];for(let Ve=0;Ve<R.mipmaps.length;Ve++)ne.__webglFramebuffer[Le][Ve]=n.createFramebuffer()}else ne.__webglFramebuffer[Le]=n.createFramebuffer()}else{if(r&&R.mipmaps&&R.mipmaps.length>0){ne.__webglFramebuffer=[];for(let Le=0;Le<R.mipmaps.length;Le++)ne.__webglFramebuffer[Le]=n.createFramebuffer()}else ne.__webglFramebuffer=n.createFramebuffer();if(fe)if(s.drawBuffers){const Le=P.texture;for(let Ve=0,st=Le.length;Ve<st;Ve++){const ct=i.get(Le[Ve]);ct.__webglTexture===void 0&&(ct.__webglTexture=n.createTexture(),l.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(r&&P.samples>0&&ue(P)===!1){const Le=fe?R:[R];ne.__webglMultisampledFramebuffer=n.createFramebuffer(),ne.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,ne.__webglMultisampledFramebuffer);for(let Ve=0;Ve<Le.length;Ve++){const st=Le[Ve];ne.__webglColorRenderbuffer[Ve]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,ne.__webglColorRenderbuffer[Ve]);const ct=o.convert(st.format,st.colorSpace),ye=o.convert(st.type),Mt=C(st.internalFormat,ct,ye,st.colorSpace,P.isXRRenderTarget===!0),mt=be(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,mt,Mt,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ve,n.RENDERBUFFER,ne.__webglColorRenderbuffer[Ve])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(ne.__webglDepthRenderbuffer=n.createRenderbuffer(),oe(ne.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Me){t.bindTexture(n.TEXTURE_CUBE_MAP,ve.__webglTexture),q(n.TEXTURE_CUBE_MAP,R,je);for(let Le=0;Le<6;Le++)if(r&&R.mipmaps&&R.mipmaps.length>0)for(let Ve=0;Ve<R.mipmaps.length;Ve++)se(ne.__webglFramebuffer[Le][Ve],P,R,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Le,Ve);else se(ne.__webglFramebuffer[Le],P,R,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+Le,0);w(R,je)&&x(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(fe){const Le=P.texture;for(let Ve=0,st=Le.length;Ve<st;Ve++){const ct=Le[Ve],ye=i.get(ct);t.bindTexture(n.TEXTURE_2D,ye.__webglTexture),q(n.TEXTURE_2D,ct,je),se(ne.__webglFramebuffer,P,ct,n.COLOR_ATTACHMENT0+Ve,n.TEXTURE_2D,0),w(ct,je)&&x(n.TEXTURE_2D)}t.unbindTexture()}else{let Le=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(r?Le=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(Le,ve.__webglTexture),q(Le,R,je),r&&R.mipmaps&&R.mipmaps.length>0)for(let Ve=0;Ve<R.mipmaps.length;Ve++)se(ne.__webglFramebuffer[Ve],P,R,n.COLOR_ATTACHMENT0,Le,Ve);else se(ne.__webglFramebuffer,P,R,n.COLOR_ATTACHMENT0,Le,0);w(R,je)&&x(Le),t.unbindTexture()}P.depthBuffer&&De(P)}function Se(P){const R=p(P)||r,ne=P.isWebGLMultipleRenderTargets===!0?P.texture:[P.texture];for(let ve=0,Me=ne.length;ve<Me;ve++){const fe=ne[ve];if(w(fe,R)){const je=P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,Le=i.get(fe).__webglTexture;t.bindTexture(je,Le),x(je),t.unbindTexture()}}}function ae(P){if(r&&P.samples>0&&ue(P)===!1){const R=P.isWebGLMultipleRenderTargets?P.texture:[P.texture],ne=P.width,ve=P.height;let Me=n.COLOR_BUFFER_BIT;const fe=[],je=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Le=i.get(P),Ve=P.isWebGLMultipleRenderTargets===!0;if(Ve)for(let st=0;st<R.length;st++)t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Le.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Le.__webglFramebuffer);for(let st=0;st<R.length;st++){fe.push(n.COLOR_ATTACHMENT0+st),P.depthBuffer&&fe.push(je);const ct=Le.__ignoreDepthValues!==void 0?Le.__ignoreDepthValues:!1;if(ct===!1&&(P.depthBuffer&&(Me|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&(Me|=n.STENCIL_BUFFER_BIT)),Ve&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Le.__webglColorRenderbuffer[st]),ct===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[je]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[je])),Ve){const ye=i.get(R[st]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ye,0)}n.blitFramebuffer(0,0,ne,ve,0,0,ne,ve,Me,n.NEAREST),h&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,fe)}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Ve)for(let st=0;st<R.length;st++){t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.RENDERBUFFER,Le.__webglColorRenderbuffer[st]);const ct=i.get(R[st]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Le.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+st,n.TEXTURE_2D,ct,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Le.__webglMultisampledFramebuffer)}}function be(P){return Math.min(s.maxSamples,P.samples)}function ue(P){const R=i.get(P);return r&&P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function Qe(P){const R=l.render.frame;c.get(P)!==R&&(c.set(P,R),P.update())}function ze(P,R){const ne=P.colorSpace,ve=P.format,Me=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||P.format===oc||ne!==qi&&ne!==ri&&(Vt.getTransfer(ne)===qt?r===!1?e.has("EXT_sRGB")===!0&&ve===mi?(P.format=oc,P.minFilter=$n,P.generateMipmaps=!1):R=mf.sRGBToLinear(R):(ve!==mi||Me!==hs)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",ne)),R}this.allocateTextureUnit=z,this.resetTextureUnits=K,this.setTexture2D=S,this.setTexture2DArray=M,this.setTexture3D=L,this.setTextureCube=U,this.rebindTextures=Je,this.setupRenderTarget=j,this.updateRenderTargetMipmap=Se,this.updateMultisampleRenderTarget=ae,this.setupDepthRenderbuffer=De,this.setupFrameBufferTexture=se,this.useMultisampledRTT=ue}function px(n,e,t){const i=t.isWebGL2;function s(o,l=ri){let r;const a=Vt.getTransfer(l);if(o===hs)return n.UNSIGNED_BYTE;if(o===of)return n.UNSIGNED_SHORT_4_4_4_4;if(o===rf)return n.UNSIGNED_SHORT_5_5_5_1;if(o===km)return n.BYTE;if(o===zm)return n.SHORT;if(o===Pc)return n.UNSIGNED_SHORT;if(o===sf)return n.INT;if(o===as)return n.UNSIGNED_INT;if(o===ls)return n.FLOAT;if(o===vi)return i?n.HALF_FLOAT:(r=e.get("OES_texture_half_float"),r!==null?r.HALF_FLOAT_OES:null);if(o===Bm)return n.ALPHA;if(o===mi)return n.RGBA;if(o===Hm)return n.LUMINANCE;if(o===Gm)return n.LUMINANCE_ALPHA;if(o===As)return n.DEPTH_COMPONENT;if(o===po)return n.DEPTH_STENCIL;if(o===oc)return r=e.get("EXT_sRGB"),r!==null?r.SRGB_ALPHA_EXT:null;if(o===Vm)return n.RED;if(o===af)return n.RED_INTEGER;if(o===Wm)return n.RG;if(o===lf)return n.RG_INTEGER;if(o===cf)return n.RGBA_INTEGER;if(o===Ga||o===Va||o===Wa||o===$a)if(a===qt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(o===Ga)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(o===Va)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(o===Wa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(o===$a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(o===Ga)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(o===Va)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(o===Wa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(o===$a)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(o===gh||o===vh||o===_h||o===xh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(o===gh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(o===vh)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(o===_h)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(o===xh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(o===hf)return r=e.get("WEBGL_compressed_texture_etc1"),r!==null?r.COMPRESSED_RGB_ETC1_WEBGL:null;if(o===yh||o===Mh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(o===yh)return a===qt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(o===Mh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(o===wh||o===bh||o===Sh||o===Eh||o===Th||o===Ah||o===Ch||o===Rh||o===Lh||o===Ph||o===Dh||o===Ih||o===Uh||o===Nh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(o===wh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(o===bh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(o===Sh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(o===Eh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(o===Th)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(o===Ah)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(o===Ch)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(o===Rh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(o===Lh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(o===Ph)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(o===Dh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(o===Ih)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(o===Uh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(o===Nh)return a===qt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(o===Xa||o===Oh||o===Fh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(o===Xa)return a===qt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(o===Oh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(o===Fh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(o===$m||o===kh||o===zh||o===Bh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(o===Xa)return r.COMPRESSED_RED_RGTC1_EXT;if(o===kh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(o===zh)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(o===Bh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return o===Ts?i?n.UNSIGNED_INT_24_8:(r=e.get("WEBGL_depth_texture"),r!==null?r.UNSIGNED_INT_24_8_WEBGL:null):n[o]!==void 0?n[o]:null}return{convert:s}}class mx extends Xn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Pt extends un{constructor(){super(),this.isGroup=!0,this.type="Group"}}const gx={type:"move"};class ml{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,o=null,l=null;const r=this._targetRay,a=this._grip,h=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(h&&e.hand){l=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,i),m=this._getHandJoint(h,v);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}const c=h.joints["index-finger-tip"],u=h.joints["thumb-tip"],d=c.position.distanceTo(u.position),f=.02,g=.005;h.inputState.pinching&&d>f+g?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!h.inputState.pinching&&d<=f-g&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else a!==null&&e.gripSpace&&(o=t.getPose(e.gripSpace,i),o!==null&&(a.matrix.fromArray(o.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,o.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(o.linearVelocity)):a.hasLinearVelocity=!1,o.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(o.angularVelocity)):a.hasAngularVelocity=!1));r!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&o!==null&&(s=o),s!==null&&(r.matrix.fromArray(s.transform.matrix),r.matrix.decompose(r.position,r.rotation,r.scale),r.matrixWorldNeedsUpdate=!0,s.linearVelocity?(r.hasLinearVelocity=!0,r.linearVelocity.copy(s.linearVelocity)):r.hasLinearVelocity=!1,s.angularVelocity?(r.hasAngularVelocity=!0,r.angularVelocity.copy(s.angularVelocity)):r.hasAngularVelocity=!1,this.dispatchEvent(gx)))}return r!==null&&(r.visible=s!==null),a!==null&&(a.visible=o!==null),h!==null&&(h.visible=l!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new Pt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class vx extends _o{constructor(e,t){super();const i=this;let s=null,o=1,l=null,r="local-floor",a=1,h=null,c=null,u=null,d=null,f=null,g=null;const v=t.getContextAttributes();let p=null,m=null;const w=[],x=[],C=new xe;let I=null;const D=new Xn;D.layers.enable(1),D.viewport=new $t;const O=new Xn;O.layers.enable(2),O.viewport=new $t;const Q=[D,O],_=new mx;_.layers.enable(1),_.layers.enable(2);let y=null,E=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ie=w[q];return ie===void 0&&(ie=new ml,w[q]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(q){let ie=w[q];return ie===void 0&&(ie=new ml,w[q]=ie),ie.getGripSpace()},this.getHand=function(q){let ie=w[q];return ie===void 0&&(ie=new ml,w[q]=ie),ie.getHandSpace()};function F(q){const ie=x.indexOf(q.inputSource);if(ie===-1)return;const de=w[ie];de!==void 0&&(de.update(q.inputSource,q.frame,h||l),de.dispatchEvent({type:q.type,data:q.inputSource}))}function K(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",z);for(let q=0;q<w.length;q++){const ie=x[q];ie!==null&&(x[q]=null,w[q].disconnect(ie))}y=null,E=null,e.setRenderTarget(p),f=null,d=null,u=null,s=null,m=null,te.stop(),i.isPresenting=!1,e.setPixelRatio(I),e.setSize(C.width,C.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){o=q,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){r=q,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||l},this.setReferenceSpace=function(q){h=q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(p=e.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",K),s.addEventListener("inputsourceschange",z),v.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(C),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const ie={antialias:s.renderState.layers===void 0?v.antialias:!0,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:o};f=new XRWebGLLayer(s,t,ie),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),m=new ei(f.framebufferWidth,f.framebufferHeight,{format:mi,type:hs,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil})}else{let ie=null,de=null,we=null;v.depth&&(we=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ie=v.stencil?po:As,de=v.stencil?Ts:as);const se={colorFormat:t.RGBA8,depthFormat:we,scaleFactor:o};u=new XRWebGLBinding(s,t),d=u.createProjectionLayer(se),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),m=new ei(d.textureWidth,d.textureHeight,{format:mi,type:hs,depthTexture:new Tf(d.textureWidth,d.textureHeight,de,void 0,void 0,void 0,void 0,void 0,void 0,ie),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0});const oe=e.properties.get(m);oe.__ignoreDepthValues=d.ignoreDepthValues}m.isXRRenderTarget=!0,this.setFoveation(a),h=null,l=await s.requestReferenceSpace(r),te.setContext(s),te.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function z(q){for(let ie=0;ie<q.removed.length;ie++){const de=q.removed[ie],we=x.indexOf(de);we>=0&&(x[we]=null,w[we].disconnect(de))}for(let ie=0;ie<q.added.length;ie++){const de=q.added[ie];let we=x.indexOf(de);if(we===-1){for(let oe=0;oe<w.length;oe++)if(oe>=x.length){x.push(de),we=oe;break}else if(x[oe]===null){x[oe]=de,we=oe;break}if(we===-1)break}const se=w[we];se&&se.connect(de)}}const A=new V,S=new V;function M(q,ie,de){A.setFromMatrixPosition(ie.matrixWorld),S.setFromMatrixPosition(de.matrixWorld);const we=A.distanceTo(S),se=ie.projectionMatrix.elements,oe=de.projectionMatrix.elements,Ge=se[14]/(se[10]-1),De=se[14]/(se[10]+1),Je=(se[9]+1)/se[5],j=(se[9]-1)/se[5],Se=(se[8]-1)/se[0],ae=(oe[8]+1)/oe[0],be=Ge*Se,ue=Ge*ae,Qe=we/(-Se+ae),ze=Qe*-Se;ie.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(ze),q.translateZ(Qe),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert();const P=Ge+Qe,R=De+Qe,ne=be-ze,ve=ue+(we-ze),Me=Je*De/R*P,fe=j*De/R*P;q.projectionMatrix.makePerspective(ne,ve,Me,fe,P,R),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}function L(q,ie){ie===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ie.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;_.near=O.near=D.near=q.near,_.far=O.far=D.far=q.far,(y!==_.near||E!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),y=_.near,E=_.far);const ie=q.parent,de=_.cameras;L(_,ie);for(let we=0;we<de.length;we++)L(de[we],ie);de.length===2?M(_,D,O):_.projectionMatrix.copy(D.projectionMatrix),U(q,_,ie)};function U(q,ie,de){de===null?q.matrix.copy(ie.matrixWorld):(q.matrix.copy(de.matrixWorld),q.matrix.invert(),q.matrix.multiply(ie.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ie.projectionMatrix),q.projectionMatrixInverse.copy(ie.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=mo*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(d===null&&f===null))return a},this.setFoveation=function(q){a=q,d!==null&&(d.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)};let $=null;function N(q,ie){if(c=ie.getViewerPose(h||l),g=ie,c!==null){const de=c.views;f!==null&&(e.setRenderTargetFramebuffer(m,f.framebuffer),e.setRenderTarget(m));let we=!1;de.length!==_.cameras.length&&(_.cameras.length=0,we=!0);for(let se=0;se<de.length;se++){const oe=de[se];let Ge=null;if(f!==null)Ge=f.getViewport(oe);else{const Je=u.getViewSubImage(d,oe);Ge=Je.viewport,se===0&&(e.setRenderTargetTextures(m,Je.colorTexture,d.ignoreDepthValues?void 0:Je.depthStencilTexture),e.setRenderTarget(m))}let De=Q[se];De===void 0&&(De=new Xn,De.layers.enable(se),De.viewport=new $t,Q[se]=De),De.matrix.fromArray(oe.transform.matrix),De.matrix.decompose(De.position,De.quaternion,De.scale),De.projectionMatrix.fromArray(oe.projectionMatrix),De.projectionMatrixInverse.copy(De.projectionMatrix).invert(),De.viewport.set(Ge.x,Ge.y,Ge.width,Ge.height),se===0&&(_.matrix.copy(De.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),we===!0&&_.cameras.push(De)}}for(let de=0;de<w.length;de++){const we=x[de],se=w[de];we!==null&&se!==void 0&&se.update(we,ie,h||l)}$&&$(q,ie),ie.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ie}),g=null}const te=new Ef;te.setAnimationLoop(N),this.setAnimationLoop=function(q){$=q},this.dispose=function(){}}}function _x(n,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function i(p,m){m.color.getRGB(p.fogColor.value,wf(n)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,w,x,C){m.isMeshBasicMaterial||m.isMeshLambertMaterial?o(p,m):m.isMeshToonMaterial?(o(p,m),u(p,m)):m.isMeshPhongMaterial?(o(p,m),c(p,m)):m.isMeshStandardMaterial?(o(p,m),d(p,m),m.isMeshPhysicalMaterial&&f(p,m,C)):m.isMeshMatcapMaterial?(o(p,m),g(p,m)):m.isMeshDepthMaterial?o(p,m):m.isMeshDistanceMaterial?(o(p,m),v(p,m)):m.isMeshNormalMaterial?o(p,m):m.isLineBasicMaterial?(l(p,m),m.isLineDashedMaterial&&r(p,m)):m.isPointsMaterial?a(p,m,w,x):m.isSpriteMaterial?h(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function o(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===jn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===jn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);const w=e.get(m).envMap;if(w&&(p.envMap.value=w,p.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap){p.lightMap.value=m.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=m.lightMapIntensity*x,t(m.lightMap,p.lightMapTransform)}m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function l(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function r(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function a(p,m,w,x){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*w,p.scale.value=x*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function d(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),e.get(m).envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function f(p,m,w){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===jn&&p.clearcoatNormalScale.value.negate())),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=w.texture,p.transmissionSamplerSize.value.set(w.width,w.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function v(p,m){const w=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(w.matrixWorld),p.nearDistance.value=w.shadow.camera.near,p.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function xx(n,e,t,i){let s={},o={},l=[];const r=t.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function a(w,x){const C=x.program;i.uniformBlockBinding(w,C)}function h(w,x){let C=s[w.id];C===void 0&&(g(w),C=c(w),s[w.id]=C,w.addEventListener("dispose",p));const I=x.program;i.updateUBOMapping(w,I);const D=e.render.frame;o[w.id]!==D&&(d(w),o[w.id]=D)}function c(w){const x=u();w.__bindingPointIndex=x;const C=n.createBuffer(),I=w.__size,D=w.usage;return n.bindBuffer(n.UNIFORM_BUFFER,C),n.bufferData(n.UNIFORM_BUFFER,I,D),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,C),C}function u(){for(let w=0;w<r;w++)if(l.indexOf(w)===-1)return l.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(w){const x=s[w.id],C=w.uniforms,I=w.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let D=0,O=C.length;D<O;D++){const Q=Array.isArray(C[D])?C[D]:[C[D]];for(let _=0,y=Q.length;_<y;_++){const E=Q[_];if(f(E,D,_,I)===!0){const F=E.__offset,K=Array.isArray(E.value)?E.value:[E.value];let z=0;for(let A=0;A<K.length;A++){const S=K[A],M=v(S);typeof S=="number"||typeof S=="boolean"?(E.__data[0]=S,n.bufferSubData(n.UNIFORM_BUFFER,F+z,E.__data)):S.isMatrix3?(E.__data[0]=S.elements[0],E.__data[1]=S.elements[1],E.__data[2]=S.elements[2],E.__data[3]=0,E.__data[4]=S.elements[3],E.__data[5]=S.elements[4],E.__data[6]=S.elements[5],E.__data[7]=0,E.__data[8]=S.elements[6],E.__data[9]=S.elements[7],E.__data[10]=S.elements[8],E.__data[11]=0):(S.toArray(E.__data,z),z+=M.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,F,E.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(w,x,C,I){const D=w.value,O=x+"_"+C;if(I[O]===void 0)return typeof D=="number"||typeof D=="boolean"?I[O]=D:I[O]=D.clone(),!0;{const Q=I[O];if(typeof D=="number"||typeof D=="boolean"){if(Q!==D)return I[O]=D,!0}else if(Q.equals(D)===!1)return Q.copy(D),!0}return!1}function g(w){const x=w.uniforms;let C=0;const I=16;for(let O=0,Q=x.length;O<Q;O++){const _=Array.isArray(x[O])?x[O]:[x[O]];for(let y=0,E=_.length;y<E;y++){const F=_[y],K=Array.isArray(F.value)?F.value:[F.value];for(let z=0,A=K.length;z<A;z++){const S=K[z],M=v(S),L=C%I;L!==0&&I-L<M.boundary&&(C+=I-L),F.__data=new Float32Array(M.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=C,C+=M.storage}}}const D=C%I;return D>0&&(C+=I-D),w.__size=C,w.__cache={},this}function v(w){const x={boundary:0,storage:0};return typeof w=="number"||typeof w=="boolean"?(x.boundary=4,x.storage=4):w.isVector2?(x.boundary=8,x.storage=8):w.isVector3||w.isColor?(x.boundary=16,x.storage=12):w.isVector4?(x.boundary=16,x.storage=16):w.isMatrix3?(x.boundary=48,x.storage=48):w.isMatrix4?(x.boundary=64,x.storage=64):w.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w),x}function p(w){const x=w.target;x.removeEventListener("dispose",p);const C=l.indexOf(x.__bindingPointIndex);l.splice(C,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete o[x.id]}function m(){for(const w in s)n.deleteBuffer(s[w]);l=[],s={},o={}}return{bind:a,update:h,dispose:m}}class Df{constructor(e={}){const{canvas:t=g0(),context:i=null,depth:s=!0,stencil:o=!0,alpha:l=!1,antialias:r=!1,premultipliedAlpha:a=!0,preserveDrawingBuffer:h=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:u=!1}=e;this.isWebGLRenderer=!0;let d;i!==null?d=i.getContextAttributes().alpha:d=l;const f=new Uint32Array(4),g=new Int32Array(4);let v=null,p=null;const m=[],w=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=nn,this._useLegacyLights=!1,this.toneMapping=cs,this.toneMappingExposure=1;const x=this;let C=!1,I=0,D=0,O=null,Q=-1,_=null;const y=new $t,E=new $t;let F=null;const K=new Xe(0);let z=0,A=t.width,S=t.height,M=1,L=null,U=null;const $=new $t(0,0,A,S),N=new $t(0,0,A,S);let te=!1;const q=new Nc;let ie=!1,de=!1,we=null;const se=new Zt,oe=new xe,Ge=new V,De={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Je(){return O===null?M:1}let j=i;function Se(b,G){for(let X=0;X<b.length;X++){const Z=b[X],W=t.getContext(Z,G);if(W!==null)return W}return null}try{const b={alpha:!0,depth:s,stencil:o,antialias:r,premultipliedAlpha:a,preserveDrawingBuffer:h,powerPreference:c,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Cc}`),t.addEventListener("webglcontextlost",Re,!1),t.addEventListener("webglcontextrestored",J,!1),t.addEventListener("webglcontextcreationerror",ke,!1),j===null){const G=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&G.shift(),j=Se(G,b),j===null)throw Se(G)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&j instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),j.getShaderPrecisionFormat===void 0&&(j.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let ae,be,ue,Qe,ze,P,R,ne,ve,Me,fe,je,Le,Ve,st,ct,ye,Mt,mt,ht,We,$e,pt,ut;function Ct(){ae=new R1(j),be=new b1(j,ae,e),ae.init(be),$e=new px(j,ae,be),ue=new dx(j,ae,be),Qe=new D1(j),ze=new J_,P=new fx(j,ae,ue,ze,be,$e,Qe),R=new E1(x),ne=new C1(x),ve=new B0(j,be),pt=new M1(j,ae,ve,be),Me=new L1(j,ve,Qe,pt),fe=new O1(j,Me,ve,Qe),mt=new N1(j,be,P),ct=new S1(ze),je=new K_(x,R,ne,ae,be,pt,ct),Le=new _x(x,ze),Ve=new ex,st=new rx(ae,be),Mt=new y1(x,R,ne,ue,fe,d,a),ye=new ux(x,fe,be),ut=new xx(j,Qe,be,ue),ht=new w1(j,ae,Qe,be),We=new P1(j,ae,Qe,be),Qe.programs=je.programs,x.capabilities=be,x.extensions=ae,x.properties=ze,x.renderLists=Ve,x.shadowMap=ye,x.state=ue,x.info=Qe}Ct();const _t=new vx(x,j);this.xr=_t,this.getContext=function(){return j},this.getContextAttributes=function(){return j.getContextAttributes()},this.forceContextLoss=function(){const b=ae.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=ae.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return M},this.setPixelRatio=function(b){b!==void 0&&(M=b,this.setSize(A,S,!1))},this.getSize=function(b){return b.set(A,S)},this.setSize=function(b,G,X=!0){if(_t.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}A=b,S=G,t.width=Math.floor(b*M),t.height=Math.floor(G*M),X===!0&&(t.style.width=b+"px",t.style.height=G+"px"),this.setViewport(0,0,b,G)},this.getDrawingBufferSize=function(b){return b.set(A*M,S*M).floor()},this.setDrawingBufferSize=function(b,G,X){A=b,S=G,M=X,t.width=Math.floor(b*X),t.height=Math.floor(G*X),this.setViewport(0,0,b,G)},this.getCurrentViewport=function(b){return b.copy(y)},this.getViewport=function(b){return b.copy($)},this.setViewport=function(b,G,X,Z){b.isVector4?$.set(b.x,b.y,b.z,b.w):$.set(b,G,X,Z),ue.viewport(y.copy($).multiplyScalar(M).floor())},this.getScissor=function(b){return b.copy(N)},this.setScissor=function(b,G,X,Z){b.isVector4?N.set(b.x,b.y,b.z,b.w):N.set(b,G,X,Z),ue.scissor(E.copy(N).multiplyScalar(M).floor())},this.getScissorTest=function(){return te},this.setScissorTest=function(b){ue.setScissorTest(te=b)},this.setOpaqueSort=function(b){L=b},this.setTransparentSort=function(b){U=b},this.getClearColor=function(b){return b.copy(Mt.getClearColor())},this.setClearColor=function(){Mt.setClearColor.apply(Mt,arguments)},this.getClearAlpha=function(){return Mt.getClearAlpha()},this.setClearAlpha=function(){Mt.setClearAlpha.apply(Mt,arguments)},this.clear=function(b=!0,G=!0,X=!0){let Z=0;if(b){let W=!1;if(O!==null){const he=O.texture.format;W=he===cf||he===lf||he===af}if(W){const he=O.texture.type,me=he===hs||he===as||he===Pc||he===Ts||he===of||he===rf,ge=Mt.getClearColor(),Ue=Mt.getClearAlpha(),He=ge.r,Ne=ge.g,Ye=ge.b;me?(f[0]=He,f[1]=Ne,f[2]=Ye,f[3]=Ue,j.clearBufferuiv(j.COLOR,0,f)):(g[0]=He,g[1]=Ne,g[2]=Ye,g[3]=Ue,j.clearBufferiv(j.COLOR,0,g))}else Z|=j.COLOR_BUFFER_BIT}G&&(Z|=j.DEPTH_BUFFER_BIT),X&&(Z|=j.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),j.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Re,!1),t.removeEventListener("webglcontextrestored",J,!1),t.removeEventListener("webglcontextcreationerror",ke,!1),Ve.dispose(),st.dispose(),ze.dispose(),R.dispose(),ne.dispose(),fe.dispose(),pt.dispose(),ut.dispose(),je.dispose(),_t.dispose(),_t.removeEventListener("sessionstart",sn),_t.removeEventListener("sessionend",Dt),we&&(we.dispose(),we=null),Kt.stop()};function Re(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),C=!0}function J(){console.log("THREE.WebGLRenderer: Context Restored."),C=!1;const b=Qe.autoReset,G=ye.enabled,X=ye.autoUpdate,Z=ye.needsUpdate,W=ye.type;Ct(),Qe.autoReset=b,ye.enabled=G,ye.autoUpdate=X,ye.needsUpdate=Z,ye.type=W}function ke(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Ie(b){const G=b.target;G.removeEventListener("dispose",Ie),lt(G)}function lt(b){et(b),ze.remove(b)}function et(b){const G=ze.get(b).programs;G!==void 0&&(G.forEach(function(X){je.releaseProgram(X)}),b.isShaderMaterial&&je.releaseShaderCache(b))}this.renderBufferDirect=function(b,G,X,Z,W,he){G===null&&(G=De);const me=W.isMesh&&W.matrixWorld.determinant()<0,ge=H(b,G,X,Z,W);ue.setMaterial(Z,me);let Ue=X.index,He=1;if(Z.wireframe===!0){if(Ue=Me.getWireframeAttribute(X),Ue===void 0)return;He=2}const Ne=X.drawRange,Ye=X.attributes.position;let xt=Ne.start*He,Rt=(Ne.start+Ne.count)*He;he!==null&&(xt=Math.max(xt,he.start*He),Rt=Math.min(Rt,(he.start+he.count)*He)),Ue!==null?(xt=Math.max(xt,0),Rt=Math.min(Rt,Ue.count)):Ye!=null&&(xt=Math.max(xt,0),Rt=Math.min(Rt,Ye.count));const Te=Rt-xt;if(Te<0||Te===1/0)return;pt.setup(W,Z,ge,X,Ue);let It,gt=ht;if(Ue!==null&&(It=ve.get(Ue),gt=We,gt.setIndex(It)),W.isMesh)Z.wireframe===!0?(ue.setLineWidth(Z.wireframeLinewidth*Je()),gt.setMode(j.LINES)):gt.setMode(j.TRIANGLES);else if(W.isLine){let tt=Z.linewidth;tt===void 0&&(tt=1),ue.setLineWidth(tt*Je()),W.isLineSegments?gt.setMode(j.LINES):W.isLineLoop?gt.setMode(j.LINE_LOOP):gt.setMode(j.LINE_STRIP)}else W.isPoints?gt.setMode(j.POINTS):W.isSprite&&gt.setMode(j.TRIANGLES);if(W.isBatchedMesh)gt.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else if(W.isInstancedMesh)gt.renderInstances(xt,Te,W.count);else if(X.isInstancedBufferGeometry){const tt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,rt=Math.min(X.instanceCount,tt);gt.renderInstances(xt,Te,rt)}else gt.render(xt,Te)};function Ot(b,G,X){b.transparent===!0&&b.side===Jt&&b.forceSinglePass===!1?(b.side=jn,b.needsUpdate=!0,Ii(b,G,X),b.side=us,b.needsUpdate=!0,Ii(b,G,X),b.side=Jt):Ii(b,G,X)}this.compile=function(b,G,X=null){X===null&&(X=b),p=st.get(X),p.init(),w.push(p),X.traverseVisible(function(W){W.isLight&&W.layers.test(G.layers)&&(p.pushLight(W),W.castShadow&&p.pushShadow(W))}),b!==X&&b.traverseVisible(function(W){W.isLight&&W.layers.test(G.layers)&&(p.pushLight(W),W.castShadow&&p.pushShadow(W))}),p.setupLights(x._useLegacyLights);const Z=new Set;return b.traverse(function(W){const he=W.material;if(he)if(Array.isArray(he))for(let me=0;me<he.length;me++){const ge=he[me];Ot(ge,X,W),Z.add(ge)}else Ot(he,X,W),Z.add(he)}),w.pop(),p=null,Z},this.compileAsync=function(b,G,X=null){const Z=this.compile(b,G,X);return new Promise(W=>{function he(){if(Z.forEach(function(me){ze.get(me).currentProgram.isReady()&&Z.delete(me)}),Z.size===0){W(b);return}setTimeout(he,10)}ae.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let kt=null;function zt(b){kt&&kt(b)}function sn(){Kt.stop()}function Dt(){Kt.start()}const Kt=new Ef;Kt.setAnimationLoop(zt),typeof self<"u"&&Kt.setContext(self),this.setAnimationLoop=function(b){kt=b,_t.setAnimationLoop(b),b===null?Kt.stop():Kt.start()},_t.addEventListener("sessionstart",sn),_t.addEventListener("sessionend",Dt),this.render=function(b,G){if(G!==void 0&&G.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),_t.enabled===!0&&_t.isPresenting===!0&&(_t.cameraAutoUpdate===!0&&_t.updateCamera(G),G=_t.getCamera()),b.isScene===!0&&b.onBeforeRender(x,b,G,O),p=st.get(b,w.length),p.init(),w.push(p),se.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),q.setFromProjectionMatrix(se),de=this.localClippingEnabled,ie=ct.init(this.clippingPlanes,de),v=Ve.get(b,m.length),v.init(),m.push(v),In(b,G,0,x.sortObjects),v.finish(),x.sortObjects===!0&&v.sort(L,U),this.info.render.frame++,ie===!0&&ct.beginShadows();const X=p.state.shadowsArray;if(ye.render(X,b,G),ie===!0&&ct.endShadows(),this.info.autoReset===!0&&this.info.reset(),Mt.render(v,b),p.setupLights(x._useLegacyLights),G.isArrayCamera){const Z=G.cameras;for(let W=0,he=Z.length;W<he;W++){const me=Z[W];Di(v,b,me,me.viewport)}}else Di(v,b,G);O!==null&&(P.updateMultisampleRenderTarget(O),P.updateRenderTargetMipmap(O)),b.isScene===!0&&b.onAfterRender(x,b,G),pt.resetDefaultState(),Q=-1,_=null,w.pop(),w.length>0?p=w[w.length-1]:p=null,m.pop(),m.length>0?v=m[m.length-1]:v=null};function In(b,G,X,Z){if(b.visible===!1)return;if(b.layers.test(G.layers)){if(b.isGroup)X=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(G);else if(b.isLight)p.pushLight(b),b.castShadow&&p.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||q.intersectsSprite(b)){Z&&Ge.setFromMatrixPosition(b.matrixWorld).applyMatrix4(se);const me=fe.update(b),ge=b.material;ge.visible&&v.push(b,me,ge,X,Ge.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||q.intersectsObject(b))){const me=fe.update(b),ge=b.material;if(Z&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Ge.copy(b.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),Ge.copy(me.boundingSphere.center)),Ge.applyMatrix4(b.matrixWorld).applyMatrix4(se)),Array.isArray(ge)){const Ue=me.groups;for(let He=0,Ne=Ue.length;He<Ne;He++){const Ye=Ue[He],xt=ge[Ye.materialIndex];xt&&xt.visible&&v.push(b,me,xt,X,Ge.z,Ye)}}else ge.visible&&v.push(b,me,ge,X,Ge.z,null)}}const he=b.children;for(let me=0,ge=he.length;me<ge;me++)In(he[me],G,X,Z)}function Di(b,G,X,Z){const W=b.opaque,he=b.transmissive,me=b.transparent;p.setupLightsView(X),ie===!0&&ct.setGlobalState(x.clippingPlanes,X),he.length>0&&Yi(W,he,G,X),Z&&ue.viewport(y.copy(Z)),W.length>0&&ai(W,G,X),he.length>0&&ai(he,G,X),me.length>0&&ai(me,G,X),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function Yi(b,G,X,Z){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;const he=be.isWebGL2;we===null&&(we=new ei(1,1,{generateMipmaps:!0,type:ae.has("EXT_color_buffer_half_float")?vi:hs,minFilter:er,samples:he?4:0})),x.getDrawingBufferSize(oe),he?we.setSize(oe.x,oe.y):we.setSize(_a(oe.x),_a(oe.y));const me=x.getRenderTarget();x.setRenderTarget(we),x.getClearColor(K),z=x.getClearAlpha(),z<1&&x.setClearColor(16777215,.5),x.clear();const ge=x.toneMapping;x.toneMapping=cs,ai(b,X,Z),P.updateMultisampleRenderTarget(we),P.updateRenderTargetMipmap(we);let Ue=!1;for(let He=0,Ne=G.length;He<Ne;He++){const Ye=G[He],xt=Ye.object,Rt=Ye.geometry,Te=Ye.material,It=Ye.group;if(Te.side===Jt&&xt.layers.test(Z.layers)){const gt=Te.side;Te.side=jn,Te.needsUpdate=!0,Us(xt,X,Z,Rt,Te,It),Te.side=gt,Te.needsUpdate=!0,Ue=!0}}Ue===!0&&(P.updateMultisampleRenderTarget(we),P.updateRenderTargetMipmap(we)),x.setRenderTarget(me),x.setClearColor(K,z),x.toneMapping=ge}function ai(b,G,X){const Z=G.isScene===!0?G.overrideMaterial:null;for(let W=0,he=b.length;W<he;W++){const me=b[W],ge=me.object,Ue=me.geometry,He=Z===null?me.material:Z,Ne=me.group;ge.layers.test(X.layers)&&Us(ge,G,X,Ue,He,Ne)}}function Us(b,G,X,Z,W,he){b.onBeforeRender(x,G,X,Z,W,he),b.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),W.onBeforeRender(x,G,X,Z,b,he),W.transparent===!0&&W.side===Jt&&W.forceSinglePass===!1?(W.side=jn,W.needsUpdate=!0,x.renderBufferDirect(X,G,Z,W,b,he),W.side=us,W.needsUpdate=!0,x.renderBufferDirect(X,G,Z,W,b,he),W.side=Jt):x.renderBufferDirect(X,G,Z,W,b,he),b.onAfterRender(x,G,X,Z,W,he)}function Ii(b,G,X){G.isScene!==!0&&(G=De);const Z=ze.get(b),W=p.state.lights,he=p.state.shadowsArray,me=W.state.version,ge=je.getParameters(b,W.state,he,G,X),Ue=je.getProgramCacheKey(ge);let He=Z.programs;Z.environment=b.isMeshStandardMaterial?G.environment:null,Z.fog=G.fog,Z.envMap=(b.isMeshStandardMaterial?ne:R).get(b.envMap||Z.environment),He===void 0&&(b.addEventListener("dispose",Ie),He=new Map,Z.programs=He);let Ne=He.get(Ue);if(Ne!==void 0){if(Z.currentProgram===Ne&&Z.lightsStateVersion===me)return B(b,ge),Ne}else ge.uniforms=je.getUniforms(b),b.onBuild(X,ge,x),b.onBeforeCompile(ge,x),Ne=je.acquireProgram(ge,Ue),He.set(Ue,Ne),Z.uniforms=ge.uniforms;const Ye=Z.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Ye.clippingPlanes=ct.uniform),B(b,ge),Z.needsLights=Ae(b),Z.lightsStateVersion=me,Z.needsLights&&(Ye.ambientLightColor.value=W.state.ambient,Ye.lightProbe.value=W.state.probe,Ye.directionalLights.value=W.state.directional,Ye.directionalLightShadows.value=W.state.directionalShadow,Ye.spotLights.value=W.state.spot,Ye.spotLightShadows.value=W.state.spotShadow,Ye.rectAreaLights.value=W.state.rectArea,Ye.ltc_1.value=W.state.rectAreaLTC1,Ye.ltc_2.value=W.state.rectAreaLTC2,Ye.pointLights.value=W.state.point,Ye.pointLightShadows.value=W.state.pointShadow,Ye.hemisphereLights.value=W.state.hemi,Ye.directionalShadowMap.value=W.state.directionalShadowMap,Ye.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ye.spotShadowMap.value=W.state.spotShadowMap,Ye.spotLightMatrix.value=W.state.spotLightMatrix,Ye.spotLightMap.value=W.state.spotLightMap,Ye.pointShadowMap.value=W.state.pointShadowMap,Ye.pointShadowMatrix.value=W.state.pointShadowMatrix),Z.currentProgram=Ne,Z.uniformsList=null,Ne}function ti(b){if(b.uniformsList===null){const G=b.currentProgram.getUniforms();b.uniformsList=aa.seqWithValue(G.seq,b.uniforms)}return b.uniformsList}function B(b,G){const X=ze.get(b);X.outputColorSpace=G.outputColorSpace,X.batching=G.batching,X.instancing=G.instancing,X.instancingColor=G.instancingColor,X.skinning=G.skinning,X.morphTargets=G.morphTargets,X.morphNormals=G.morphNormals,X.morphColors=G.morphColors,X.morphTargetsCount=G.morphTargetsCount,X.numClippingPlanes=G.numClippingPlanes,X.numIntersection=G.numClipIntersection,X.vertexAlphas=G.vertexAlphas,X.vertexTangents=G.vertexTangents,X.toneMapping=G.toneMapping}function H(b,G,X,Z,W){G.isScene!==!0&&(G=De),P.resetTextureUnits();const he=G.fog,me=Z.isMeshStandardMaterial?G.environment:null,ge=O===null?x.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:qi,Ue=(Z.isMeshStandardMaterial?ne:R).get(Z.envMap||me),He=Z.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ne=!!X.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Ye=!!X.morphAttributes.position,xt=!!X.morphAttributes.normal,Rt=!!X.morphAttributes.color;let Te=cs;Z.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(Te=x.toneMapping);const It=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,gt=It!==void 0?It.length:0,tt=ze.get(Z),rt=p.state.lights;if(ie===!0&&(de===!0||b!==_)){const yt=b===_&&Z.id===Q;ct.setState(Z,b,yt)}let Ze=!1;Z.version===tt.__version?(tt.needsLights&&tt.lightsStateVersion!==rt.state.version||tt.outputColorSpace!==ge||W.isBatchedMesh&&tt.batching===!1||!W.isBatchedMesh&&tt.batching===!0||W.isInstancedMesh&&tt.instancing===!1||!W.isInstancedMesh&&tt.instancing===!0||W.isSkinnedMesh&&tt.skinning===!1||!W.isSkinnedMesh&&tt.skinning===!0||W.isInstancedMesh&&tt.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&tt.instancingColor===!1&&W.instanceColor!==null||tt.envMap!==Ue||Z.fog===!0&&tt.fog!==he||tt.numClippingPlanes!==void 0&&(tt.numClippingPlanes!==ct.numPlanes||tt.numIntersection!==ct.numIntersection)||tt.vertexAlphas!==He||tt.vertexTangents!==Ne||tt.morphTargets!==Ye||tt.morphNormals!==xt||tt.morphColors!==Rt||tt.toneMapping!==Te||be.isWebGL2===!0&&tt.morphTargetsCount!==gt)&&(Ze=!0):(Ze=!0,tt.__version=Z.version);let Ee=tt.currentProgram;Ze===!0&&(Ee=Ii(Z,G,W));let at=!1,Oe=!1,Et=!1;const Ft=Ee.getUniforms(),mn=tt.uniforms;if(ue.useProgram(Ee.program)&&(at=!0,Oe=!0,Et=!0),Z.id!==Q&&(Q=Z.id,Oe=!0),at||_!==b){Ft.setValue(j,"projectionMatrix",b.projectionMatrix),Ft.setValue(j,"viewMatrix",b.matrixWorldInverse);const yt=Ft.map.cameraPosition;yt!==void 0&&yt.setValue(j,Ge.setFromMatrixPosition(b.matrixWorld)),be.logarithmicDepthBuffer&&Ft.setValue(j,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&Ft.setValue(j,"isOrthographic",b.isOrthographicCamera===!0),_!==b&&(_=b,Oe=!0,Et=!0)}if(W.isSkinnedMesh){Ft.setOptional(j,W,"bindMatrix"),Ft.setOptional(j,W,"bindMatrixInverse");const yt=W.skeleton;yt&&(be.floatVertexTextures?(yt.boneTexture===null&&yt.computeBoneTexture(),Ft.setValue(j,"boneTexture",yt.boneTexture,P)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}W.isBatchedMesh&&(Ft.setOptional(j,W,"batchingTexture"),Ft.setValue(j,"batchingTexture",W._matricesTexture,P));const St=X.morphAttributes;if((St.position!==void 0||St.normal!==void 0||St.color!==void 0&&be.isWebGL2===!0)&&mt.update(W,X,Ee),(Oe||tt.receiveShadow!==W.receiveShadow)&&(tt.receiveShadow=W.receiveShadow,Ft.setValue(j,"receiveShadow",W.receiveShadow)),Z.isMeshGouraudMaterial&&Z.envMap!==null&&(mn.envMap.value=Ue,mn.flipEnvMap.value=Ue.isCubeTexture&&Ue.isRenderTargetTexture===!1?-1:1),Oe&&(Ft.setValue(j,"toneMappingExposure",x.toneMappingExposure),tt.needsLights&&le(mn,Et),he&&Z.fog===!0&&Le.refreshFogUniforms(mn,he),Le.refreshMaterialUniforms(mn,Z,M,S,we),aa.upload(j,ti(tt),mn,P)),Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(aa.upload(j,ti(tt),mn,P),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&Ft.setValue(j,"center",W.center),Ft.setValue(j,"modelViewMatrix",W.modelViewMatrix),Ft.setValue(j,"normalMatrix",W.normalMatrix),Ft.setValue(j,"modelMatrix",W.matrixWorld),Z.isShaderMaterial||Z.isRawShaderMaterial){const yt=Z.uniformsGroups;for(let jt=0,wn=yt.length;jt<wn;jt++)if(be.isWebGL2){const Bt=yt[jt];ut.update(Bt,Ee),ut.bind(Bt,Ee)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Ee}function le(b,G){b.ambientLightColor.needsUpdate=G,b.lightProbe.needsUpdate=G,b.directionalLights.needsUpdate=G,b.directionalLightShadows.needsUpdate=G,b.pointLights.needsUpdate=G,b.pointLightShadows.needsUpdate=G,b.spotLights.needsUpdate=G,b.spotLightShadows.needsUpdate=G,b.rectAreaLights.needsUpdate=G,b.hemisphereLights.needsUpdate=G}function Ae(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return I},this.getActiveMipmapLevel=function(){return D},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(b,G,X){ze.get(b.texture).__webglTexture=G,ze.get(b.depthTexture).__webglTexture=X;const Z=ze.get(b);Z.__hasExternalTextures=!0,Z.__hasExternalTextures&&(Z.__autoAllocateDepthBuffer=X===void 0,Z.__autoAllocateDepthBuffer||ae.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Z.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(b,G){const X=ze.get(b);X.__webglFramebuffer=G,X.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(b,G=0,X=0){O=b,I=G,D=X;let Z=!0,W=null,he=!1,me=!1;if(b){const Ue=ze.get(b);Ue.__useDefaultFramebuffer!==void 0?(ue.bindFramebuffer(j.FRAMEBUFFER,null),Z=!1):Ue.__webglFramebuffer===void 0?P.setupRenderTarget(b):Ue.__hasExternalTextures&&P.rebindTextures(b,ze.get(b.texture).__webglTexture,ze.get(b.depthTexture).__webglTexture);const He=b.texture;(He.isData3DTexture||He.isDataArrayTexture||He.isCompressedArrayTexture)&&(me=!0);const Ne=ze.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Ne[G])?W=Ne[G][X]:W=Ne[G],he=!0):be.isWebGL2&&b.samples>0&&P.useMultisampledRTT(b)===!1?W=ze.get(b).__webglMultisampledFramebuffer:Array.isArray(Ne)?W=Ne[X]:W=Ne,y.copy(b.viewport),E.copy(b.scissor),F=b.scissorTest}else y.copy($).multiplyScalar(M).floor(),E.copy(N).multiplyScalar(M).floor(),F=te;if(ue.bindFramebuffer(j.FRAMEBUFFER,W)&&be.drawBuffers&&Z&&ue.drawBuffers(b,W),ue.viewport(y),ue.scissor(E),ue.setScissorTest(F),he){const Ue=ze.get(b.texture);j.framebufferTexture2D(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_CUBE_MAP_POSITIVE_X+G,Ue.__webglTexture,X)}else if(me){const Ue=ze.get(b.texture),He=G||0;j.framebufferTextureLayer(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,Ue.__webglTexture,X||0,He)}Q=-1},this.readRenderTargetPixels=function(b,G,X,Z,W,he,me){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=ze.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&me!==void 0&&(ge=ge[me]),ge){ue.bindFramebuffer(j.FRAMEBUFFER,ge);try{const Ue=b.texture,He=Ue.format,Ne=Ue.type;if(He!==mi&&$e.convert(He)!==j.getParameter(j.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Ye=Ne===vi&&(ae.has("EXT_color_buffer_half_float")||be.isWebGL2&&ae.has("EXT_color_buffer_float"));if(Ne!==hs&&$e.convert(Ne)!==j.getParameter(j.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ne===ls&&(be.isWebGL2||ae.has("OES_texture_float")||ae.has("WEBGL_color_buffer_float")))&&!Ye){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=b.width-Z&&X>=0&&X<=b.height-W&&j.readPixels(G,X,Z,W,$e.convert(He),$e.convert(Ne),he)}finally{const Ue=O!==null?ze.get(O).__webglFramebuffer:null;ue.bindFramebuffer(j.FRAMEBUFFER,Ue)}}},this.copyFramebufferToTexture=function(b,G,X=0){const Z=Math.pow(2,-X),W=Math.floor(G.image.width*Z),he=Math.floor(G.image.height*Z);P.setTexture2D(G,0),j.copyTexSubImage2D(j.TEXTURE_2D,X,0,0,b.x,b.y,W,he),ue.unbindTexture()},this.copyTextureToTexture=function(b,G,X,Z=0){const W=G.image.width,he=G.image.height,me=$e.convert(X.format),ge=$e.convert(X.type);P.setTexture2D(X,0),j.pixelStorei(j.UNPACK_FLIP_Y_WEBGL,X.flipY),j.pixelStorei(j.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),j.pixelStorei(j.UNPACK_ALIGNMENT,X.unpackAlignment),G.isDataTexture?j.texSubImage2D(j.TEXTURE_2D,Z,b.x,b.y,W,he,me,ge,G.image.data):G.isCompressedTexture?j.compressedTexSubImage2D(j.TEXTURE_2D,Z,b.x,b.y,G.mipmaps[0].width,G.mipmaps[0].height,me,G.mipmaps[0].data):j.texSubImage2D(j.TEXTURE_2D,Z,b.x,b.y,me,ge,G.image),Z===0&&X.generateMipmaps&&j.generateMipmap(j.TEXTURE_2D),ue.unbindTexture()},this.copyTextureToTexture3D=function(b,G,X,Z,W=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const he=b.max.x-b.min.x+1,me=b.max.y-b.min.y+1,ge=b.max.z-b.min.z+1,Ue=$e.convert(Z.format),He=$e.convert(Z.type);let Ne;if(Z.isData3DTexture)P.setTexture3D(Z,0),Ne=j.TEXTURE_3D;else if(Z.isDataArrayTexture||Z.isCompressedArrayTexture)P.setTexture2DArray(Z,0),Ne=j.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}j.pixelStorei(j.UNPACK_FLIP_Y_WEBGL,Z.flipY),j.pixelStorei(j.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Z.premultiplyAlpha),j.pixelStorei(j.UNPACK_ALIGNMENT,Z.unpackAlignment);const Ye=j.getParameter(j.UNPACK_ROW_LENGTH),xt=j.getParameter(j.UNPACK_IMAGE_HEIGHT),Rt=j.getParameter(j.UNPACK_SKIP_PIXELS),Te=j.getParameter(j.UNPACK_SKIP_ROWS),It=j.getParameter(j.UNPACK_SKIP_IMAGES),gt=X.isCompressedTexture?X.mipmaps[W]:X.image;j.pixelStorei(j.UNPACK_ROW_LENGTH,gt.width),j.pixelStorei(j.UNPACK_IMAGE_HEIGHT,gt.height),j.pixelStorei(j.UNPACK_SKIP_PIXELS,b.min.x),j.pixelStorei(j.UNPACK_SKIP_ROWS,b.min.y),j.pixelStorei(j.UNPACK_SKIP_IMAGES,b.min.z),X.isDataTexture||X.isData3DTexture?j.texSubImage3D(Ne,W,G.x,G.y,G.z,he,me,ge,Ue,He,gt.data):X.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),j.compressedTexSubImage3D(Ne,W,G.x,G.y,G.z,he,me,ge,Ue,gt.data)):j.texSubImage3D(Ne,W,G.x,G.y,G.z,he,me,ge,Ue,He,gt),j.pixelStorei(j.UNPACK_ROW_LENGTH,Ye),j.pixelStorei(j.UNPACK_IMAGE_HEIGHT,xt),j.pixelStorei(j.UNPACK_SKIP_PIXELS,Rt),j.pixelStorei(j.UNPACK_SKIP_ROWS,Te),j.pixelStorei(j.UNPACK_SKIP_IMAGES,It),W===0&&Z.generateMipmaps&&j.generateMipmap(Ne),ue.unbindTexture()},this.initTexture=function(b){b.isCubeTexture?P.setTextureCube(b,0):b.isData3DTexture?P.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?P.setTexture2DArray(b,0):P.setTexture2D(b,0),ue.unbindTexture()},this.resetState=function(){I=0,D=0,O=null,ue.reset(),pt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $i}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===Dc?"display-p3":"srgb",t.unpackColorSpace=Vt.workingColorSpace===Aa?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===nn?Cs:uf}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===Cs?nn:qi}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class yx extends Df{}yx.prototype.isWebGL1Renderer=!0;class Mx extends un{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}}class If{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=sc,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=Li()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,o=this.stride;s<o;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Li()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Li()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Un=new V;class Ri{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Un.fromBufferAttribute(this,t),Un.applyMatrix4(e),this.setXYZ(t,Un.x,Un.y,Un.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Un.fromBufferAttribute(this,t),Un.applyNormalMatrix(e),this.setXYZ(t,Un.x,Un.y,Un.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Un.fromBufferAttribute(this,t),Un.transformDirection(e),this.setXYZ(t,Un.x,Un.y,Un.z);return this}setX(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Wt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Ti(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Ti(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Ti(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Ti(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,o){return e=e*this.data.stride+this.offset,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array),o=Wt(o,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=o,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)t.push(this.data.array[s+o])}return new Hn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Ri(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const t=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let o=0;o<this.itemSize;o++)t.push(this.data.array[s+o])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class tr extends xo{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Xe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let Qs;const Lo=new V,eo=new V,to=new V,no=new xe,Po=new xe,Uf=new Zt,Br=new V,Do=new V,Hr=new V,Ru=new xe,gl=new xe,Lu=new xe;class ya extends un{constructor(e=new tr){if(super(),this.isSprite=!0,this.type="Sprite",Qs===void 0){Qs=new dn;const t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new If(t,5);Qs.setIndex([0,1,2,0,2,3]),Qs.setAttribute("position",new Ri(i,3,0,!1)),Qs.setAttribute("uv",new Ri(i,2,3,!1))}this.geometry=Qs,this.material=e,this.center=new xe(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),eo.setFromMatrixScale(this.matrixWorld),Uf.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),to.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&eo.multiplyScalar(-to.z);const i=this.material.rotation;let s,o;i!==0&&(o=Math.cos(i),s=Math.sin(i));const l=this.center;Gr(Br.set(-.5,-.5,0),to,l,eo,s,o),Gr(Do.set(.5,-.5,0),to,l,eo,s,o),Gr(Hr.set(.5,.5,0),to,l,eo,s,o),Ru.set(0,0),gl.set(1,0),Lu.set(1,1);let r=e.ray.intersectTriangle(Br,Do,Hr,!1,Lo);if(r===null&&(Gr(Do.set(-.5,.5,0),to,l,eo,s,o),gl.set(0,1),r=e.ray.intersectTriangle(Br,Hr,Do,!1,Lo),r===null))return;const a=e.ray.origin.distanceTo(Lo);a<e.near||a>e.far||t.push({distance:a,point:Lo.clone(),uv:oi.getInterpolation(Lo,Br,Do,Hr,Ru,gl,Lu,new xe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function Gr(n,e,t,i,s,o){no.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(Po.x=o*no.x-s*no.y,Po.y=s*no.x+o*no.y):Po.copy(no),n.copy(e),n.x+=Po.x,n.y+=Po.y,n.applyMatrix4(Uf)}class Mo extends Yn{constructor(e,t,i,s,o,l,r,a,h){super(e,t,i,s,o,l,r,a,h),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Pi{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,s=this.getPoint(0),o=0;t.push(0);for(let l=1;l<=e;l++)i=this.getPoint(l/e),o+=i.distanceTo(s),t.push(o),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const i=this.getLengths();let s=0;const o=i.length;let l;t?l=t:l=e*i[o-1];let r=0,a=o-1,h;for(;r<=a;)if(s=Math.floor(r+(a-r)/2),h=i[s]-l,h<0)r=s+1;else if(h>0)a=s-1;else{a=s;break}if(s=a,i[s]===l)return s/(o-1);const c=i[s],d=i[s+1]-c,f=(l-c)/d;return(s+f)/(o-1)}getTangent(e,t){let s=e-1e-4,o=e+1e-4;s<0&&(s=0),o>1&&(o=1);const l=this.getPoint(s),r=this.getPoint(o),a=t||(l.isVector2?new xe:new V);return a.copy(r).sub(l).normalize(),a}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t){const i=new V,s=[],o=[],l=[],r=new V,a=new Zt;for(let f=0;f<=e;f++){const g=f/e;s[f]=this.getTangentAt(g,new V)}o[0]=new V,l[0]=new V;let h=Number.MAX_VALUE;const c=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);c<=h&&(h=c,i.set(1,0,0)),u<=h&&(h=u,i.set(0,1,0)),d<=h&&i.set(0,0,1),r.crossVectors(s[0],i).normalize(),o[0].crossVectors(s[0],r),l[0].crossVectors(s[0],o[0]);for(let f=1;f<=e;f++){if(o[f]=o[f-1].clone(),l[f]=l[f-1].clone(),r.crossVectors(s[f-1],s[f]),r.length()>Number.EPSILON){r.normalize();const g=Math.acos(cn(s[f-1].dot(s[f]),-1,1));o[f].applyMatrix4(a.makeRotationAxis(r,g))}l[f].crossVectors(s[f],o[f])}if(t===!0){let f=Math.acos(cn(o[0].dot(o[e]),-1,1));f/=e,s[0].dot(r.crossVectors(o[0],o[e]))>0&&(f=-f);for(let g=1;g<=e;g++)o[g].applyMatrix4(a.makeRotationAxis(s[g],f*g)),l[g].crossVectors(s[g],o[g])}return{tangents:s,normals:o,binormals:l}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class kc extends Pi{constructor(e=0,t=0,i=1,s=1,o=0,l=Math.PI*2,r=!1,a=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=o,this.aEndAngle=l,this.aClockwise=r,this.aRotation=a}getPoint(e,t){const i=t||new xe,s=Math.PI*2;let o=this.aEndAngle-this.aStartAngle;const l=Math.abs(o)<Number.EPSILON;for(;o<0;)o+=s;for(;o>s;)o-=s;o<Number.EPSILON&&(l?o=0:o=s),this.aClockwise===!0&&!l&&(o===s?o=-s:o=o-s);const r=this.aStartAngle+e*o;let a=this.aX+this.xRadius*Math.cos(r),h=this.aY+this.yRadius*Math.sin(r);if(this.aRotation!==0){const c=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=a-this.aX,f=h-this.aY;a=d*c-f*u+this.aX,h=d*u+f*c+this.aY}return i.set(a,h)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class wx extends kc{constructor(e,t,i,s,o,l){super(e,t,i,i,s,o,l),this.isArcCurve=!0,this.type="ArcCurve"}}function zc(){let n=0,e=0,t=0,i=0;function s(o,l,r,a){n=o,e=r,t=-3*o+3*l-2*r-a,i=2*o-2*l+r+a}return{initCatmullRom:function(o,l,r,a,h){s(l,r,h*(r-o),h*(a-l))},initNonuniformCatmullRom:function(o,l,r,a,h,c,u){let d=(l-o)/h-(r-o)/(h+c)+(r-l)/c,f=(r-l)/c-(a-l)/(c+u)+(a-r)/u;d*=c,f*=c,s(l,r,d,f)},calc:function(o){const l=o*o,r=l*o;return n+e*o+t*l+i*r}}}const Vr=new V,vl=new zc,_l=new zc,xl=new zc;class Nf extends Pi{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new V){const i=t,s=this.points,o=s.length,l=(o-(this.closed?0:1))*e;let r=Math.floor(l),a=l-r;this.closed?r+=r>0?0:(Math.floor(Math.abs(r)/o)+1)*o:a===0&&r===o-1&&(r=o-2,a=1);let h,c;this.closed||r>0?h=s[(r-1)%o]:(Vr.subVectors(s[0],s[1]).add(s[0]),h=Vr);const u=s[r%o],d=s[(r+1)%o];if(this.closed||r+2<o?c=s[(r+2)%o]:(Vr.subVectors(s[o-1],s[o-2]).add(s[o-1]),c=Vr),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(h.distanceToSquared(u),f),v=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(c),f);v<1e-4&&(v=1),g<1e-4&&(g=v),p<1e-4&&(p=v),vl.initNonuniformCatmullRom(h.x,u.x,d.x,c.x,g,v,p),_l.initNonuniformCatmullRom(h.y,u.y,d.y,c.y,g,v,p),xl.initNonuniformCatmullRom(h.z,u.z,d.z,c.z,g,v,p)}else this.curveType==="catmullrom"&&(vl.initCatmullRom(h.x,u.x,d.x,c.x,this.tension),_l.initCatmullRom(h.y,u.y,d.y,c.y,this.tension),xl.initCatmullRom(h.z,u.z,d.z,c.z,this.tension));return i.set(vl.calc(a),_l.calc(a),xl.calc(a)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new V().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Pu(n,e,t,i,s){const o=(i-e)*.5,l=(s-t)*.5,r=n*n,a=n*r;return(2*t-2*i+o+l)*a+(-3*t+3*i-2*o-l)*r+o*n+t}function bx(n,e){const t=1-n;return t*t*e}function Sx(n,e){return 2*(1-n)*n*e}function Ex(n,e){return n*n*e}function qo(n,e,t,i){return bx(n,e)+Sx(n,t)+Ex(n,i)}function Tx(n,e){const t=1-n;return t*t*t*e}function Ax(n,e){const t=1-n;return 3*t*t*n*e}function Cx(n,e){return 3*(1-n)*n*n*e}function Rx(n,e){return n*n*n*e}function jo(n,e,t,i,s){return Tx(n,e)+Ax(n,t)+Cx(n,i)+Rx(n,s)}class Of extends Pi{constructor(e=new xe,t=new xe,i=new xe,s=new xe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new xe){const i=t,s=this.v0,o=this.v1,l=this.v2,r=this.v3;return i.set(jo(e,s.x,o.x,l.x,r.x),jo(e,s.y,o.y,l.y,r.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Lx extends Pi{constructor(e=new V,t=new V,i=new V,s=new V){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new V){const i=t,s=this.v0,o=this.v1,l=this.v2,r=this.v3;return i.set(jo(e,s.x,o.x,l.x,r.x),jo(e,s.y,o.y,l.y,r.y),jo(e,s.z,o.z,l.z,r.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class Ff extends Pi{constructor(e=new xe,t=new xe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new xe){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new xe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Px extends Pi{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new V){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class kf extends Pi{constructor(e=new xe,t=new xe,i=new xe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new xe){const i=t,s=this.v0,o=this.v1,l=this.v2;return i.set(qo(e,s.x,o.x,l.x),qo(e,s.y,o.y,l.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class zf extends Pi{constructor(e=new V,t=new V,i=new V){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new V){const i=t,s=this.v0,o=this.v1,l=this.v2;return i.set(qo(e,s.x,o.x,l.x),qo(e,s.y,o.y,l.y),qo(e,s.z,o.z,l.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Bf extends Pi{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new xe){const i=t,s=this.points,o=(s.length-1)*e,l=Math.floor(o),r=o-l,a=s[l===0?l:l-1],h=s[l],c=s[l>s.length-2?s.length-1:l+1],u=s[l>s.length-3?s.length-1:l+2];return i.set(Pu(r,a.x,h.x,c.x,u.x),Pu(r,a.y,h.y,c.y,u.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new xe().fromArray(s))}return this}}var Ma=Object.freeze({__proto__:null,ArcCurve:wx,CatmullRomCurve3:Nf,CubicBezierCurve:Of,CubicBezierCurve3:Lx,EllipseCurve:kc,LineCurve:Ff,LineCurve3:Px,QuadraticBezierCurve:kf,QuadraticBezierCurve3:zf,SplineCurve:Bf});class Dx extends Pi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ma[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),s=this.getCurveLengths();let o=0;for(;o<s.length;){if(s[o]>=i){const l=s[o]-i,r=this.curves[o],a=r.getLength(),h=a===0?0:1-l/a;return r.getPointAt(h,t)}o++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let s=0,o=this.curves;s<o.length;s++){const l=o[s],r=l.isEllipseCurve?e*2:l.isLineCurve||l.isLineCurve3?1:l.isSplineCurve?e*l.points.length:e,a=l.getPoints(r);for(let h=0;h<a.length;h++){const c=a[h];i&&i.equals(c)||(t.push(c),i=c)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(new Ma[s.type]().fromJSON(s))}return this}}class lc extends Dx{constructor(e){super(),this.type="Path",this.currentPoint=new xe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new Ff(this.currentPoint.clone(),new xe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){const o=new kf(this.currentPoint.clone(),new xe(e,t),new xe(i,s));return this.curves.push(o),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,o,l){const r=new Of(this.currentPoint.clone(),new xe(e,t),new xe(i,s),new xe(o,l));return this.curves.push(r),this.currentPoint.set(o,l),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new Bf(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,o,l){const r=this.currentPoint.x,a=this.currentPoint.y;return this.absarc(e+r,t+a,i,s,o,l),this}absarc(e,t,i,s,o,l){return this.absellipse(e,t,i,i,s,o,l),this}ellipse(e,t,i,s,o,l,r,a){const h=this.currentPoint.x,c=this.currentPoint.y;return this.absellipse(e+h,t+c,i,s,o,l,r,a),this}absellipse(e,t,i,s,o,l,r,a){const h=new kc(e,t,i,s,o,l,r,a);if(this.curves.length>0){const u=h.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(h);const c=h.getPoint(1);return this.currentPoint.copy(c),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class La extends dn{constructor(e=[new xe(0,-.5),new xe(.5,0),new xe(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=cn(s,0,Math.PI*2);const o=[],l=[],r=[],a=[],h=[],c=1/t,u=new V,d=new xe,f=new V,g=new V,v=new V;let p=0,m=0;for(let w=0;w<=e.length-1;w++)switch(w){case 0:p=e[w+1].x-e[w].x,m=e[w+1].y-e[w].y,f.x=m*1,f.y=-p,f.z=m*0,v.copy(f),f.normalize(),a.push(f.x,f.y,f.z);break;case e.length-1:a.push(v.x,v.y,v.z);break;default:p=e[w+1].x-e[w].x,m=e[w+1].y-e[w].y,f.x=m*1,f.y=-p,f.z=m*0,g.copy(f),f.x+=v.x,f.y+=v.y,f.z+=v.z,f.normalize(),a.push(f.x,f.y,f.z),v.copy(g)}for(let w=0;w<=t;w++){const x=i+w*c*s,C=Math.sin(x),I=Math.cos(x);for(let D=0;D<=e.length-1;D++){u.x=e[D].x*C,u.y=e[D].y,u.z=e[D].x*I,l.push(u.x,u.y,u.z),d.x=w/t,d.y=D/(e.length-1),r.push(d.x,d.y);const O=a[3*D+0]*C,Q=a[3*D+1],_=a[3*D+0]*I;h.push(O,Q,_)}}for(let w=0;w<t;w++)for(let x=0;x<e.length-1;x++){const C=x+w*e.length,I=C,D=C+e.length,O=C+e.length+1,Q=C+1;o.push(I,D,Q),o.push(O,Q,D)}this.setIndex(o),this.setAttribute("position",new Lt(l,3)),this.setAttribute("uv",new Lt(r,2)),this.setAttribute("normal",new Lt(h,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new La(e.points,e.segments,e.phiStart,e.phiLength)}}class Bc extends La{constructor(e=1,t=1,i=4,s=8){const o=new lc;o.absarc(0,-t/2,e,Math.PI*1.5,0),o.absarc(0,t/2,e,0,Math.PI*.5),super(o.getPoints(i),s),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:i,radialSegments:s}}static fromJSON(e){return new Bc(e.radius,e.length,e.capSegments,e.radialSegments)}}class nr extends dn{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const o=[],l=[],r=[],a=[],h=new V,c=new xe;l.push(0,0,0),r.push(0,0,1),a.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){const f=i+u/t*s;h.x=e*Math.cos(f),h.y=e*Math.sin(f),l.push(h.x,h.y,h.z),r.push(0,0,1),c.x=(l[d]/e+1)/2,c.y=(l[d+1]/e+1)/2,a.push(c.x,c.y)}for(let u=1;u<=t;u++)o.push(u,u+1,0);this.setIndex(o),this.setAttribute("position",new Lt(l,3)),this.setAttribute("normal",new Lt(r,3)),this.setAttribute("uv",new Lt(a,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new nr(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class yn extends dn{constructor(e=1,t=1,i=1,s=32,o=1,l=!1,r=0,a=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:o,openEnded:l,thetaStart:r,thetaLength:a};const h=this;s=Math.floor(s),o=Math.floor(o);const c=[],u=[],d=[],f=[];let g=0;const v=[],p=i/2;let m=0;w(),l===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(c),this.setAttribute("position",new Lt(u,3)),this.setAttribute("normal",new Lt(d,3)),this.setAttribute("uv",new Lt(f,2));function w(){const C=new V,I=new V;let D=0;const O=(t-e)/i;for(let Q=0;Q<=o;Q++){const _=[],y=Q/o,E=y*(t-e)+e;for(let F=0;F<=s;F++){const K=F/s,z=K*a+r,A=Math.sin(z),S=Math.cos(z);I.x=E*A,I.y=-y*i+p,I.z=E*S,u.push(I.x,I.y,I.z),C.set(A,O,S).normalize(),d.push(C.x,C.y,C.z),f.push(K,1-y),_.push(g++)}v.push(_)}for(let Q=0;Q<s;Q++)for(let _=0;_<o;_++){const y=v[_][Q],E=v[_+1][Q],F=v[_+1][Q+1],K=v[_][Q+1];c.push(y,E,K),c.push(E,F,K),D+=6}h.addGroup(m,D,0),m+=D}function x(C){const I=g,D=new xe,O=new V;let Q=0;const _=C===!0?e:t,y=C===!0?1:-1;for(let F=1;F<=s;F++)u.push(0,p*y,0),d.push(0,y,0),f.push(.5,.5),g++;const E=g;for(let F=0;F<=s;F++){const z=F/s*a+r,A=Math.cos(z),S=Math.sin(z);O.x=_*S,O.y=p*y,O.z=_*A,u.push(O.x,O.y,O.z),d.push(0,y,0),D.x=A*.5+.5,D.y=S*.5*y+.5,f.push(D.x,D.y),g++}for(let F=0;F<s;F++){const K=I+F,z=E+F;C===!0?c.push(z,z+1,K):c.push(z+1,z,K),Q+=3}h.addGroup(m,Q,C===!0?1:2),m+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new yn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Hc extends yn{constructor(e=1,t=1,i=32,s=1,o=!1,l=0,r=Math.PI*2){super(0,e,t,i,s,o,l,r),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:o,thetaStart:l,thetaLength:r}}static fromJSON(e){return new Hc(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Gc extends lc{constructor(e){super(e),this.uuid=Li(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(new lc().fromJSON(s))}return this}}const Ix={triangulate:function(n,e,t=2){const i=e&&e.length,s=i?e[0]*t:n.length;let o=Hf(n,0,s,t,!0);const l=[];if(!o||o.next===o.prev)return l;let r,a,h,c,u,d,f;if(i&&(o=kx(n,e,o,t)),n.length>80*t){r=h=n[0],a=c=n[1];for(let g=t;g<s;g+=t)u=n[g],d=n[g+1],u<r&&(r=u),d<a&&(a=d),u>h&&(h=u),d>c&&(c=d);f=Math.max(h-r,c-a),f=f!==0?32767/f:0}return ir(o,l,t,r,a,f,0),l}};function Hf(n,e,t,i,s){let o,l;if(s===Yx(n,e,t,i)>0)for(o=e;o<t;o+=i)l=Du(o,n[o],n[o+1],l);else for(o=t-i;o>=e;o-=i)l=Du(o,n[o],n[o+1],l);return l&&Pa(l,l.next)&&(or(l),l=l.next),l}function Ds(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Pa(t,t.next)||Qt(t.prev,t,t.next)===0)){if(or(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function ir(n,e,t,i,s,o,l){if(!n)return;!l&&o&&Vx(n,i,s,o);let r=n,a,h;for(;n.prev!==n.next;){if(a=n.prev,h=n.next,o?Nx(n,i,s,o):Ux(n)){e.push(a.i/t|0),e.push(n.i/t|0),e.push(h.i/t|0),or(n),n=h.next,r=h.next;continue}if(n=h,n===r){l?l===1?(n=Ox(Ds(n),e,t),ir(n,e,t,i,s,o,2)):l===2&&Fx(n,e,t,i,s,o):ir(Ds(n),e,t,i,s,o,1);break}}}function Ux(n){const e=n.prev,t=n,i=n.next;if(Qt(e,t,i)>=0)return!1;const s=e.x,o=t.x,l=i.x,r=e.y,a=t.y,h=i.y,c=s<o?s<l?s:l:o<l?o:l,u=r<a?r<h?r:h:a<h?a:h,d=s>o?s>l?s:l:o>l?o:l,f=r>a?r>h?r:h:a>h?a:h;let g=i.next;for(;g!==e;){if(g.x>=c&&g.x<=d&&g.y>=u&&g.y<=f&&ao(s,r,o,a,l,h,g.x,g.y)&&Qt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Nx(n,e,t,i){const s=n.prev,o=n,l=n.next;if(Qt(s,o,l)>=0)return!1;const r=s.x,a=o.x,h=l.x,c=s.y,u=o.y,d=l.y,f=r<a?r<h?r:h:a<h?a:h,g=c<u?c<d?c:d:u<d?u:d,v=r>a?r>h?r:h:a>h?a:h,p=c>u?c>d?c:d:u>d?u:d,m=cc(f,g,e,t,i),w=cc(v,p,e,t,i);let x=n.prevZ,C=n.nextZ;for(;x&&x.z>=m&&C&&C.z<=w;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=p&&x!==s&&x!==l&&ao(r,c,a,u,h,d,x.x,x.y)&&Qt(x.prev,x,x.next)>=0||(x=x.prevZ,C.x>=f&&C.x<=v&&C.y>=g&&C.y<=p&&C!==s&&C!==l&&ao(r,c,a,u,h,d,C.x,C.y)&&Qt(C.prev,C,C.next)>=0))return!1;C=C.nextZ}for(;x&&x.z>=m;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=p&&x!==s&&x!==l&&ao(r,c,a,u,h,d,x.x,x.y)&&Qt(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;C&&C.z<=w;){if(C.x>=f&&C.x<=v&&C.y>=g&&C.y<=p&&C!==s&&C!==l&&ao(r,c,a,u,h,d,C.x,C.y)&&Qt(C.prev,C,C.next)>=0)return!1;C=C.nextZ}return!0}function Ox(n,e,t){let i=n;do{const s=i.prev,o=i.next.next;!Pa(s,o)&&Gf(s,i,i.next,o)&&sr(s,o)&&sr(o,s)&&(e.push(s.i/t|0),e.push(i.i/t|0),e.push(o.i/t|0),or(i),or(i.next),i=n=o),i=i.next}while(i!==n);return Ds(i)}function Fx(n,e,t,i,s,o){let l=n;do{let r=l.next.next;for(;r!==l.prev;){if(l.i!==r.i&&Xx(l,r)){let a=Vf(l,r);l=Ds(l,l.next),a=Ds(a,a.next),ir(l,e,t,i,s,o,0),ir(a,e,t,i,s,o,0);return}r=r.next}l=l.next}while(l!==n)}function kx(n,e,t,i){const s=[];let o,l,r,a,h;for(o=0,l=e.length;o<l;o++)r=e[o]*i,a=o<l-1?e[o+1]*i:n.length,h=Hf(n,r,a,i,!1),h===h.next&&(h.steiner=!0),s.push($x(h));for(s.sort(zx),o=0;o<s.length;o++)t=Bx(s[o],t);return t}function zx(n,e){return n.x-e.x}function Bx(n,e){const t=Hx(n,e);if(!t)return e;const i=Vf(t,n);return Ds(i,i.next),Ds(t,t.next)}function Hx(n,e){let t=e,i=-1/0,s;const o=n.x,l=n.y;do{if(l<=t.y&&l>=t.next.y&&t.next.y!==t.y){const d=t.x+(l-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(d<=o&&d>i&&(i=d,s=t.x<t.next.x?t:t.next,d===o))return s}t=t.next}while(t!==e);if(!s)return null;const r=s,a=s.x,h=s.y;let c=1/0,u;t=s;do o>=t.x&&t.x>=a&&o!==t.x&&ao(l<h?o:i,l,a,h,l<h?i:o,l,t.x,t.y)&&(u=Math.abs(l-t.y)/(o-t.x),sr(t,n)&&(u<c||u===c&&(t.x>s.x||t.x===s.x&&Gx(s,t)))&&(s=t,c=u)),t=t.next;while(t!==r);return s}function Gx(n,e){return Qt(n.prev,n,e.prev)<0&&Qt(e.next,n,n.next)<0}function Vx(n,e,t,i){let s=n;do s.z===0&&(s.z=cc(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Wx(s)}function Wx(n){let e,t,i,s,o,l,r,a,h=1;do{for(t=n,n=null,o=null,l=0;t;){for(l++,i=t,r=0,e=0;e<h&&(r++,i=i.nextZ,!!i);e++);for(a=h;r>0||a>0&&i;)r!==0&&(a===0||!i||t.z<=i.z)?(s=t,t=t.nextZ,r--):(s=i,i=i.nextZ,a--),o?o.nextZ=s:n=s,s.prevZ=o,o=s;t=i}o.nextZ=null,h*=2}while(l>1);return n}function cc(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function $x(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function ao(n,e,t,i,s,o,l,r){return(s-l)*(e-r)>=(n-l)*(o-r)&&(n-l)*(i-r)>=(t-l)*(e-r)&&(t-l)*(o-r)>=(s-l)*(i-r)}function Xx(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!qx(n,e)&&(sr(n,e)&&sr(e,n)&&jx(n,e)&&(Qt(n.prev,n,e.prev)||Qt(n,e.prev,e))||Pa(n,e)&&Qt(n.prev,n,n.next)>0&&Qt(e.prev,e,e.next)>0)}function Qt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Pa(n,e){return n.x===e.x&&n.y===e.y}function Gf(n,e,t,i){const s=$r(Qt(n,e,t)),o=$r(Qt(n,e,i)),l=$r(Qt(t,i,n)),r=$r(Qt(t,i,e));return!!(s!==o&&l!==r||s===0&&Wr(n,t,e)||o===0&&Wr(n,i,e)||l===0&&Wr(t,n,i)||r===0&&Wr(t,e,i))}function Wr(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function $r(n){return n>0?1:n<0?-1:0}function qx(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Gf(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function sr(n,e){return Qt(n.prev,n,n.next)<0?Qt(n,e,n.next)>=0&&Qt(n,n.prev,e)>=0:Qt(n,e,n.prev)<0||Qt(n,n.next,e)<0}function jx(n,e){let t=n,i=!1;const s=(n.x+e.x)/2,o=(n.y+e.y)/2;do t.y>o!=t.next.y>o&&t.next.y!==t.y&&s<(t.next.x-t.x)*(o-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Vf(n,e){const t=new hc(n.i,n.x,n.y),i=new hc(e.i,e.x,e.y),s=n.next,o=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,o.next=i,i.prev=o,i}function Du(n,e,t,i){const s=new hc(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function or(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function hc(n,e,t){this.i=n,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Yx(n,e,t,i){let s=0;for(let o=e,l=t-i;o<t;o+=i)s+=(n[l]-n[o])*(n[o+1]+n[l+1]),l=o;return s}class Yo{static area(e){const t=e.length;let i=0;for(let s=t-1,o=0;o<t;s=o++)i+=e[s].x*e[o].y-e[o].x*e[s].y;return i*.5}static isClockWise(e){return Yo.area(e)<0}static triangulateShape(e,t){const i=[],s=[],o=[];Iu(e),Uu(i,e);let l=e.length;t.forEach(Iu);for(let a=0;a<t.length;a++)s.push(l),l+=t[a].length,Uu(i,t[a]);const r=Ix.triangulate(i,s);for(let a=0;a<r.length;a+=3)o.push(r.slice(a,a+3));return o}}function Iu(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Uu(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Da extends dn{constructor(e=new Gc([new xe(.5,.5),new xe(-.5,.5),new xe(-.5,-.5),new xe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,s=[],o=[];for(let r=0,a=e.length;r<a;r++){const h=e[r];l(h)}this.setAttribute("position",new Lt(s,3)),this.setAttribute("uv",new Lt(o,2)),this.computeVertexNormals();function l(r){const a=[],h=t.curveSegments!==void 0?t.curveSegments:12,c=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1;let d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3;const m=t.extrudePath,w=t.UVGenerator!==void 0?t.UVGenerator:Zx;let x,C=!1,I,D,O,Q;m&&(x=m.getSpacedPoints(c),C=!0,d=!1,I=m.computeFrenetFrames(c,!1),D=new V,O=new V,Q=new V),d||(p=0,f=0,g=0,v=0);const _=r.extractPoints(h);let y=_.shape;const E=_.holes;if(!Yo.isClockWise(y)){y=y.reverse();for(let j=0,Se=E.length;j<Se;j++){const ae=E[j];Yo.isClockWise(ae)&&(E[j]=ae.reverse())}}const K=Yo.triangulateShape(y,E),z=y;for(let j=0,Se=E.length;j<Se;j++){const ae=E[j];y=y.concat(ae)}function A(j,Se,ae){return Se||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(Se,ae)}const S=y.length,M=K.length;function L(j,Se,ae){let be,ue,Qe;const ze=j.x-Se.x,P=j.y-Se.y,R=ae.x-j.x,ne=ae.y-j.y,ve=ze*ze+P*P,Me=ze*ne-P*R;if(Math.abs(Me)>Number.EPSILON){const fe=Math.sqrt(ve),je=Math.sqrt(R*R+ne*ne),Le=Se.x-P/fe,Ve=Se.y+ze/fe,st=ae.x-ne/je,ct=ae.y+R/je,ye=((st-Le)*ne-(ct-Ve)*R)/(ze*ne-P*R);be=Le+ze*ye-j.x,ue=Ve+P*ye-j.y;const Mt=be*be+ue*ue;if(Mt<=2)return new xe(be,ue);Qe=Math.sqrt(Mt/2)}else{let fe=!1;ze>Number.EPSILON?R>Number.EPSILON&&(fe=!0):ze<-Number.EPSILON?R<-Number.EPSILON&&(fe=!0):Math.sign(P)===Math.sign(ne)&&(fe=!0),fe?(be=-P,ue=ze,Qe=Math.sqrt(ve)):(be=ze,ue=P,Qe=Math.sqrt(ve/2))}return new xe(be/Qe,ue/Qe)}const U=[];for(let j=0,Se=z.length,ae=Se-1,be=j+1;j<Se;j++,ae++,be++)ae===Se&&(ae=0),be===Se&&(be=0),U[j]=L(z[j],z[ae],z[be]);const $=[];let N,te=U.concat();for(let j=0,Se=E.length;j<Se;j++){const ae=E[j];N=[];for(let be=0,ue=ae.length,Qe=ue-1,ze=be+1;be<ue;be++,Qe++,ze++)Qe===ue&&(Qe=0),ze===ue&&(ze=0),N[be]=L(ae[be],ae[Qe],ae[ze]);$.push(N),te=te.concat(N)}for(let j=0;j<p;j++){const Se=j/p,ae=f*Math.cos(Se*Math.PI/2),be=g*Math.sin(Se*Math.PI/2)+v;for(let ue=0,Qe=z.length;ue<Qe;ue++){const ze=A(z[ue],U[ue],be);se(ze.x,ze.y,-ae)}for(let ue=0,Qe=E.length;ue<Qe;ue++){const ze=E[ue];N=$[ue];for(let P=0,R=ze.length;P<R;P++){const ne=A(ze[P],N[P],be);se(ne.x,ne.y,-ae)}}}const q=g+v;for(let j=0;j<S;j++){const Se=d?A(y[j],te[j],q):y[j];C?(O.copy(I.normals[0]).multiplyScalar(Se.x),D.copy(I.binormals[0]).multiplyScalar(Se.y),Q.copy(x[0]).add(O).add(D),se(Q.x,Q.y,Q.z)):se(Se.x,Se.y,0)}for(let j=1;j<=c;j++)for(let Se=0;Se<S;Se++){const ae=d?A(y[Se],te[Se],q):y[Se];C?(O.copy(I.normals[j]).multiplyScalar(ae.x),D.copy(I.binormals[j]).multiplyScalar(ae.y),Q.copy(x[j]).add(O).add(D),se(Q.x,Q.y,Q.z)):se(ae.x,ae.y,u/c*j)}for(let j=p-1;j>=0;j--){const Se=j/p,ae=f*Math.cos(Se*Math.PI/2),be=g*Math.sin(Se*Math.PI/2)+v;for(let ue=0,Qe=z.length;ue<Qe;ue++){const ze=A(z[ue],U[ue],be);se(ze.x,ze.y,u+ae)}for(let ue=0,Qe=E.length;ue<Qe;ue++){const ze=E[ue];N=$[ue];for(let P=0,R=ze.length;P<R;P++){const ne=A(ze[P],N[P],be);C?se(ne.x,ne.y+x[c-1].y,x[c-1].x+ae):se(ne.x,ne.y,u+ae)}}}ie(),de();function ie(){const j=s.length/3;if(d){let Se=0,ae=S*Se;for(let be=0;be<M;be++){const ue=K[be];oe(ue[2]+ae,ue[1]+ae,ue[0]+ae)}Se=c+p*2,ae=S*Se;for(let be=0;be<M;be++){const ue=K[be];oe(ue[0]+ae,ue[1]+ae,ue[2]+ae)}}else{for(let Se=0;Se<M;Se++){const ae=K[Se];oe(ae[2],ae[1],ae[0])}for(let Se=0;Se<M;Se++){const ae=K[Se];oe(ae[0]+S*c,ae[1]+S*c,ae[2]+S*c)}}i.addGroup(j,s.length/3-j,0)}function de(){const j=s.length/3;let Se=0;we(z,Se),Se+=z.length;for(let ae=0,be=E.length;ae<be;ae++){const ue=E[ae];we(ue,Se),Se+=ue.length}i.addGroup(j,s.length/3-j,1)}function we(j,Se){let ae=j.length;for(;--ae>=0;){const be=ae;let ue=ae-1;ue<0&&(ue=j.length-1);for(let Qe=0,ze=c+p*2;Qe<ze;Qe++){const P=S*Qe,R=S*(Qe+1),ne=Se+be+P,ve=Se+ue+P,Me=Se+ue+R,fe=Se+be+R;Ge(ne,ve,Me,fe)}}}function se(j,Se,ae){a.push(j),a.push(Se),a.push(ae)}function oe(j,Se,ae){De(j),De(Se),De(ae);const be=s.length/3,ue=w.generateTopUV(i,s,be-3,be-2,be-1);Je(ue[0]),Je(ue[1]),Je(ue[2])}function Ge(j,Se,ae,be){De(j),De(Se),De(be),De(Se),De(ae),De(be);const ue=s.length/3,Qe=w.generateSideWallUV(i,s,ue-6,ue-3,ue-2,ue-1);Je(Qe[0]),Je(Qe[1]),Je(Qe[3]),Je(Qe[1]),Je(Qe[2]),Je(Qe[3])}function De(j){s.push(a[j*3+0]),s.push(a[j*3+1]),s.push(a[j*3+2])}function Je(j){o.push(j.x),o.push(j.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return Kx(t,i,e)}static fromJSON(e,t){const i=[];for(let o=0,l=e.shapes.length;o<l;o++){const r=t[e.shapes[o]];i.push(r)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Ma[s.type]().fromJSON(s)),new Da(i,e.options)}}const Zx={generateTopUV:function(n,e,t,i,s){const o=e[t*3],l=e[t*3+1],r=e[i*3],a=e[i*3+1],h=e[s*3],c=e[s*3+1];return[new xe(o,l),new xe(r,a),new xe(h,c)]},generateSideWallUV:function(n,e,t,i,s,o){const l=e[t*3],r=e[t*3+1],a=e[t*3+2],h=e[i*3],c=e[i*3+1],u=e[i*3+2],d=e[s*3],f=e[s*3+1],g=e[s*3+2],v=e[o*3],p=e[o*3+1],m=e[o*3+2];return Math.abs(r-c)<Math.abs(l-h)?[new xe(l,1-a),new xe(h,1-u),new xe(d,1-g),new xe(v,1-m)]:[new xe(r,1-a),new xe(c,1-u),new xe(f,1-g),new xe(p,1-m)]}};function Kx(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const o=n[i];t.shapes.push(o.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Vc extends dn{constructor(e=.5,t=1,i=32,s=1,o=0,l=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:o,thetaLength:l},i=Math.max(3,i),s=Math.max(1,s);const r=[],a=[],h=[],c=[];let u=e;const d=(t-e)/s,f=new V,g=new xe;for(let v=0;v<=s;v++){for(let p=0;p<=i;p++){const m=o+p/i*l;f.x=u*Math.cos(m),f.y=u*Math.sin(m),a.push(f.x,f.y,f.z),h.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,c.push(g.x,g.y)}u+=d}for(let v=0;v<s;v++){const p=v*(i+1);for(let m=0;m<i;m++){const w=m+p,x=w,C=w+i+1,I=w+i+2,D=w+1;r.push(x,C,D),r.push(C,I,D)}}this.setIndex(r),this.setAttribute("position",new Lt(a,3)),this.setAttribute("normal",new Lt(h,3)),this.setAttribute("uv",new Lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Vc(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Is extends dn{constructor(e=1,t=32,i=16,s=0,o=Math.PI*2,l=0,r=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:o,thetaStart:l,thetaLength:r},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const a=Math.min(l+r,Math.PI);let h=0;const c=[],u=new V,d=new V,f=[],g=[],v=[],p=[];for(let m=0;m<=i;m++){const w=[],x=m/i;let C=0;m===0&&l===0?C=.5/t:m===i&&a===Math.PI&&(C=-.5/t);for(let I=0;I<=t;I++){const D=I/t;u.x=-e*Math.cos(s+D*o)*Math.sin(l+x*r),u.y=e*Math.cos(l+x*r),u.z=e*Math.sin(s+D*o)*Math.sin(l+x*r),g.push(u.x,u.y,u.z),d.copy(u).normalize(),v.push(d.x,d.y,d.z),p.push(D+C,1-x),w.push(h++)}c.push(w)}for(let m=0;m<i;m++)for(let w=0;w<t;w++){const x=c[m][w+1],C=c[m][w],I=c[m+1][w],D=c[m+1][w+1];(m!==0||l>0)&&f.push(x,C,D),(m!==i-1||a<Math.PI)&&f.push(C,I,D)}this.setIndex(f),this.setAttribute("position",new Lt(g,3)),this.setAttribute("normal",new Lt(v,3)),this.setAttribute("uv",new Lt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Is(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class gi extends dn{constructor(e=1,t=.4,i=12,s=48,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:o},i=Math.floor(i),s=Math.floor(s);const l=[],r=[],a=[],h=[],c=new V,u=new V,d=new V;for(let f=0;f<=i;f++)for(let g=0;g<=s;g++){const v=g/s*o,p=f/i*Math.PI*2;u.x=(e+t*Math.cos(p))*Math.cos(v),u.y=(e+t*Math.cos(p))*Math.sin(v),u.z=t*Math.sin(p),r.push(u.x,u.y,u.z),c.x=e*Math.cos(v),c.y=e*Math.sin(v),d.subVectors(u,c).normalize(),a.push(d.x,d.y,d.z),h.push(g/s),h.push(f/i)}for(let f=1;f<=i;f++)for(let g=1;g<=s;g++){const v=(s+1)*f+g-1,p=(s+1)*(f-1)+g-1,m=(s+1)*(f-1)+g,w=(s+1)*f+g;l.push(v,p,w),l.push(p,m,w)}this.setIndex(l),this.setAttribute("position",new Lt(r,3)),this.setAttribute("normal",new Lt(a,3)),this.setAttribute("uv",new Lt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new gi(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}}class Wc extends dn{constructor(e=new zf(new V(-1,-1,0),new V(-1,1,0),new V(1,1,0)),t=64,i=1,s=8,o=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:s,closed:o};const l=e.computeFrenetFrames(t,o);this.tangents=l.tangents,this.normals=l.normals,this.binormals=l.binormals;const r=new V,a=new V,h=new xe;let c=new V;const u=[],d=[],f=[],g=[];v(),this.setIndex(g),this.setAttribute("position",new Lt(u,3)),this.setAttribute("normal",new Lt(d,3)),this.setAttribute("uv",new Lt(f,2));function v(){for(let x=0;x<t;x++)p(x);p(o===!1?t:0),w(),m()}function p(x){c=e.getPointAt(x/t,c);const C=l.normals[x],I=l.binormals[x];for(let D=0;D<=s;D++){const O=D/s*Math.PI*2,Q=Math.sin(O),_=-Math.cos(O);a.x=_*C.x+Q*I.x,a.y=_*C.y+Q*I.y,a.z=_*C.z+Q*I.z,a.normalize(),d.push(a.x,a.y,a.z),r.x=c.x+i*a.x,r.y=c.y+i*a.y,r.z=c.z+i*a.z,u.push(r.x,r.y,r.z)}}function m(){for(let x=1;x<=t;x++)for(let C=1;C<=s;C++){const I=(s+1)*(x-1)+(C-1),D=(s+1)*x+(C-1),O=(s+1)*x+C,Q=(s+1)*(x-1)+C;g.push(I,D,Q),g.push(D,O,Q)}}function w(){for(let x=0;x<=t;x++)for(let C=0;C<=s;C++)h.x=x/t,h.y=C/s,f.push(h.x,h.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new Wc(new Ma[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}}class Jx extends dn{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){const t=[],i=new Set,s=new V,o=new V;if(e.index!==null){const l=e.attributes.position,r=e.index;let a=e.groups;a.length===0&&(a=[{start:0,count:r.count,materialIndex:0}]);for(let h=0,c=a.length;h<c;++h){const u=a[h],d=u.start,f=u.count;for(let g=d,v=d+f;g<v;g+=3)for(let p=0;p<3;p++){const m=r.getX(g+p),w=r.getX(g+(p+1)%3);s.fromBufferAttribute(l,m),o.fromBufferAttribute(l,w),Nu(s,o,i)===!0&&(t.push(s.x,s.y,s.z),t.push(o.x,o.y,o.z))}}}else{const l=e.attributes.position;for(let r=0,a=l.count/3;r<a;r++)for(let h=0;h<3;h++){const c=3*r+h,u=3*r+(h+1)%3;s.fromBufferAttribute(l,c),o.fromBufferAttribute(l,u),Nu(s,o,i)===!0&&(t.push(s.x,s.y,s.z),t.push(o.x,o.y,o.z))}}this.setAttribute("position",new Lt(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}}function Nu(n,e,t){const i=`${n.x},${n.y},${n.z}-${e.x},${e.y},${e.z}`,s=`${e.x},${e.y},${e.z}-${n.x},${n.y},${n.z}`;return t.has(i)===!0||t.has(s)===!0?!1:(t.add(i),t.add(s),!0)}class Qx extends Mn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class Mi extends xo{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Xe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=df,this.normalScale=new xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class ey extends Mi{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new xe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return cn(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Xe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Xe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Xe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class Ia extends un{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Xe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}class ty extends Ia{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(un.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Xe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const yl=new Zt,Ou=new V,Fu=new V;class $c{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new xe(512,512),this.map=null,this.mapPass=null,this.matrix=new Zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Nc,this._frameExtents=new xe(1,1),this._viewportCount=1,this._viewports=[new $t(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;Ou.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ou),Fu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Fu),t.updateMatrixWorld(),yl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yl),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(yl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class ny extends $c{constructor(){super(new Xn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){const t=this.camera,i=mo*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height,o=e.distance||t.far;(i!==t.fov||s!==t.aspect||o!==t.far)&&(t.fov=i,t.aspect=s,t.far=o,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}}class Wf extends Ia{constructor(e,t,i=0,s=Math.PI/3,o=0,l=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(un.DEFAULT_UP),this.updateMatrix(),this.target=new un,this.distance=i,this.angle=s,this.penumbra=o,this.decay=l,this.map=null,this.shadow=new ny}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const ku=new Zt,Io=new V,Ml=new V;class iy extends $c{constructor(){super(new Xn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new xe(4,2),this._viewportCount=6,this._viewports=[new $t(2,1,1,1),new $t(0,1,1,1),new $t(3,1,1,1),new $t(1,1,1,1),new $t(3,0,1,1),new $t(1,0,1,1)],this._cubeDirections=[new V(1,0,0),new V(-1,0,0),new V(0,0,1),new V(0,0,-1),new V(0,1,0),new V(0,-1,0)],this._cubeUps=[new V(0,1,0),new V(0,1,0),new V(0,1,0),new V(0,1,0),new V(0,0,1),new V(0,0,-1)]}updateMatrices(e,t=0){const i=this.camera,s=this.matrix,o=e.distance||i.far;o!==i.far&&(i.far=o,i.updateProjectionMatrix()),Io.setFromMatrixPosition(e.matrixWorld),i.position.copy(Io),Ml.copy(i.position),Ml.add(this._cubeDirections[t]),i.up.copy(this._cubeUps[t]),i.lookAt(Ml),i.updateMatrixWorld(),s.makeTranslation(-Io.x,-Io.y,-Io.z),ku.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ku)}}class Ua extends Ia{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new iy}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class sy extends $c{constructor(){super(new Oc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class zu extends Ia{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(un.DEFAULT_UP),this.updateMatrix(),this.target=new un,this.shadow=new sy}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class oy extends dn{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){const e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}}let ry=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=Bu(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const t=Bu();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function Bu(){return(typeof performance>"u"?Date:performance).now()}class uc extends If{constructor(e,t,i=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){const t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){const t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}}class ay{constructor(e,t,i=0,s=1/0){this.ray=new _f(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new Uc,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,i=[]){return dc(e,this,i,t),i.sort(Hu),i}intersectObjects(e,t=!0,i=[]){for(let s=0,o=e.length;s<o;s++)dc(e[s],this,i,t);return i.sort(Hu),i}}function Hu(n,e){return n.distance-e.distance}function dc(n,e,t,i){if(n.layers.test(e.layers)&&n.raycast(e,t),i===!0){const s=n.children;for(let o=0,l=s.length;o<l;o++)dc(s[o],e,t,!0)}}const Gu=new V,Xr=new V;class ly{constructor(e=new V,t=new V){this.start=e,this.end=t}set(e,t){return this.start.copy(e),this.end.copy(t),this}copy(e){return this.start.copy(e.start),this.end.copy(e.end),this}getCenter(e){return e.addVectors(this.start,this.end).multiplyScalar(.5)}delta(e){return e.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(e,t){return this.delta(t).multiplyScalar(e).add(this.start)}closestPointToPointParameter(e,t){Gu.subVectors(e,this.start),Xr.subVectors(this.end,this.start);const i=Xr.dot(Xr);let o=Xr.dot(Gu)/i;return t&&(o=cn(o,0,1)),o}closestPointToPoint(e,t,i){const s=this.closestPointToPointParameter(e,t);return this.delta(i).multiplyScalar(s).add(this.start)}applyMatrix4(e){return this.start.applyMatrix4(e),this.end.applyMatrix4(e),this}equals(e){return e.start.equals(this.start)&&e.end.equals(this.end)}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Cc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Cc);const $f={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class wo{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const cy=new Oc(-1,1,1,-1,0,1);class hy extends dn{constructor(){super(),this.setAttribute("position",new Lt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Lt([0,2,0,0,2,0],2))}}const uy=new hy;class Na{constructor(e){this._mesh=new ft(uy,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,cy)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class dy extends wo{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof Mn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Ps.clone(e.uniforms),this.material=new Mn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Na(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Vu extends wo{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){const s=e.getContext(),o=e.state;o.buffers.color.setMask(!1),o.buffers.depth.setMask(!1),o.buffers.color.setLocked(!0),o.buffers.depth.setLocked(!0);let l,r;this.inverse?(l=0,r=1):(l=1,r=0),o.buffers.stencil.setTest(!0),o.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),o.buffers.stencil.setFunc(s.ALWAYS,l,4294967295),o.buffers.stencil.setClear(r),o.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),o.buffers.color.setLocked(!1),o.buffers.depth.setLocked(!1),o.buffers.color.setMask(!0),o.buffers.depth.setMask(!0),o.buffers.stencil.setLocked(!1),o.buffers.stencil.setFunc(s.EQUAL,1,4294967295),o.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),o.buffers.stencil.setLocked(!0)}}class fy extends wo{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class py{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const i=e.getSize(new xe);this._width=i.width,this._height=i.height,t=new ei(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:vi}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new dy($f),this.copyPass.material.blending=Xi,this.clock=new ry}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let s=0,o=this.passes.length;s<o;s++){const l=this.passes[s];if(l.enabled!==!1){if(l.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),l.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),l.needsSwap){if(i){const r=this.renderer.getContext(),a=this.renderer.state.buffers.stencil;a.setFunc(r.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),a.setFunc(r.EQUAL,1,4294967295)}this.swapBuffers()}Vu!==void 0&&(l instanceof Vu?i=!0:l instanceof fy&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new xe);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let o=0;o<this.passes.length;o++)this.passes[o].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class my extends wo{constructor(e,t,i=null,s=null,o=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=o,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Xe}render(e,t,i){const s=e.autoClear;e.autoClear=!1;let o,l;this.overrideMaterial!==null&&(l=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor)),this.clearAlpha!==null&&(o=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(o),this.overrideMaterial!==null&&(this.scene.overrideMaterial=l),e.autoClear=s}}const gy={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Xe(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class vo extends wo{constructor(e,t,i,s){super(),this.strength=t!==void 0?t:1,this.radius=i,this.threshold=s,this.resolution=e!==void 0?new xe(e.x,e.y):new xe(256,256),this.clearColor=new Xe(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let o=Math.round(this.resolution.x/2),l=Math.round(this.resolution.y/2);this.renderTargetBright=new ei(o,l,{type:vi}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let u=0;u<this.nMips;u++){const d=new ei(o,l,{type:vi});d.texture.name="UnrealBloomPass.h"+u,d.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(d);const f=new ei(o,l,{type:vi});f.texture.name="UnrealBloomPass.v"+u,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),o=Math.round(o/2),l=Math.round(l/2)}const r=gy;this.highPassUniforms=Ps.clone(r.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Mn({uniforms:this.highPassUniforms,vertexShader:r.vertexShader,fragmentShader:r.fragmentShader}),this.separableBlurMaterials=[];const a=[3,5,7,9,11];o=Math.round(this.resolution.x/2),l=Math.round(this.resolution.y/2);for(let u=0;u<this.nMips;u++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(a[u])),this.separableBlurMaterials[u].uniforms.invSize.value=new xe(1/o,1/l),o=Math.round(o/2),l=Math.round(l/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const h=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=h,this.bloomTintColors=[new V(1,1,1),new V(1,1,1),new V(1,1,1),new V(1,1,1),new V(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const c=$f;this.copyUniforms=Ps.clone(c.uniforms),this.blendMaterial=new Mn({uniforms:this.copyUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader,blending:ua,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Xe,this.oldClearAlpha=1,this.basic=new xi,this.fsQuad=new Na(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let o=0;o<this.nMips;o++)this.renderTargetsHorizontal[o].setSize(i,s),this.renderTargetsVertical[o].setSize(i,s),this.separableBlurMaterials[o].uniforms.invSize.value=new xe(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(e,t,i,s,o){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const l=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),o&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=i.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let r=this.renderTargetBright;for(let a=0;a<this.nMips;a++)this.fsQuad.material=this.separableBlurMaterials[a],this.separableBlurMaterials[a].uniforms.colorTexture.value=r.texture,this.separableBlurMaterials[a].uniforms.direction.value=vo.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[a]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[a].uniforms.colorTexture.value=this.renderTargetsHorizontal[a].texture,this.separableBlurMaterials[a].uniforms.direction.value=vo.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[a]),e.clear(),this.fsQuad.render(e),r=this.renderTargetsVertical[a];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,o&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=l}getSeperableBlurMaterial(e){const t=[];for(let i=0;i<e;i++)t.push(.39894*Math.exp(-.5*i*i/(e*e))/e);return new Mn({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new xe(.5,.5)},direction:{value:new xe(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new Mn({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}vo.BlurDirectionX=new xe(1,0);vo.BlurDirectionY=new xe(0,1);const vy={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = OptimizedCineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class _y extends wo{constructor(){super();const e=vy;this.uniforms=Ps.clone(e.uniforms),this.material=new Qx({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new Na(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Vt.getTransfer(this._outputColorSpace)===qt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Jd?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Qd?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ef?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Lc?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===tf&&(this.material.defines.AGX_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}const Uo=new V;function si(n,e,t,i,s,o){const l=2*Math.PI*s/4,r=Math.max(o-2*s,0),a=Math.PI/4;Uo.copy(e),Uo[i]=0,Uo.normalize();const h=.5*l/(l+r),c=1-Uo.angleTo(n)/a;return Math.sign(Uo[t])===1?c*h:r/(l+r)+h+h*(1-c)}class Xf extends Dn{constructor(e=1,t=1,i=1,s=2,o=.1){if(s=s*2+1,o=Math.min(e/2,t/2,i/2,o),super(1,1,1,s,s,s),s===1)return;const l=this.toNonIndexed();this.index=null,this.attributes.position=l.attributes.position,this.attributes.normal=l.attributes.normal,this.attributes.uv=l.attributes.uv;const r=new V,a=new V,h=new V(e,t,i).divideScalar(2).subScalar(o),c=this.attributes.position.array,u=this.attributes.normal.array,d=this.attributes.uv.array,f=c.length/6,g=new V,v=.5/s;for(let p=0,m=0;p<c.length;p+=3,m+=2)switch(r.fromArray(c,p),a.copy(r),a.x-=Math.sign(a.x)*v,a.y-=Math.sign(a.y)*v,a.z-=Math.sign(a.z)*v,a.normalize(),c[p+0]=h.x*Math.sign(r.x)+a.x*o,c[p+1]=h.y*Math.sign(r.y)+a.y*o,c[p+2]=h.z*Math.sign(r.z)+a.z*o,u[p+0]=a.x,u[p+1]=a.y,u[p+2]=a.z,Math.floor(p/f)){case 0:g.set(1,0,0),d[m+0]=si(g,a,"z","y",o,i),d[m+1]=1-si(g,a,"y","z",o,t);break;case 1:g.set(-1,0,0),d[m+0]=1-si(g,a,"z","y",o,i),d[m+1]=1-si(g,a,"y","z",o,t);break;case 2:g.set(0,1,0),d[m+0]=1-si(g,a,"x","z",o,e),d[m+1]=si(g,a,"z","x",o,i);break;case 3:g.set(0,-1,0),d[m+0]=1-si(g,a,"x","z",o,e),d[m+1]=1-si(g,a,"z","x",o,i);break;case 4:g.set(0,0,1),d[m+0]=1-si(g,a,"x","y",o,e),d[m+1]=1-si(g,a,"y","x",o,t);break;case 5:g.set(0,0,-1),d[m+0]=si(g,a,"x","y",o,e),d[m+1]=1-si(g,a,"y","x",o,t);break}}}const Wu=new Map,Xc=new WeakSet,xy=n=>Xc.has(n);function ot(n,{rough:e=.85,metal:t=0,emissive:i=null,emissiveIntensity:s=1,opacity:o=1}={}){const l=[n,e,t,i,s,o].join("|");let r=Wu.get(l);return r||(r=new Mi({color:n,roughness:e,metalness:t}),i&&(r.emissive=new Xe(i),r.emissiveIntensity=s),o<1&&(r.transparent=!0,r.opacity=o),Xc.add(r),Wu.set(l,r)),r}function dt(n,e,t,i,{r:s=.02}={}){const o=Math.max(0,Math.min(s,Math.min(n,e,t)/2-.001)),l=o>.002?new Xf(n,e,t,2,o):new Dn(n,e,t);return l.translate(0,e/2,0),new ft(l,i)}function en(n,e,t,i,s=28){const o=new yn(n,e,t,s);return o.translate(0,t/2,0),new ft(o,i)}function Be(n,e=0,t=0,i=0){return n.position.set(e,t,i),n}function qf(n){let e=n>>>0||1;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}const $u=2.4;function jf(n,e){const t=document.createElement("canvas");t.width=t.height=n,e(t.getContext("2d"),n);const i=new Mo(t);return i.wrapS=i.wrapT=fa,i.colorSpace=nn,i.anisotropy=8,i}function Yf(n,e){const t=new Xe(n),i={};return t.getHSL(i),t.setHSL(i.h,i.s,Math.min(1,Math.max(0,i.l+e))),`#${t.getHexString()}`}function Xu(n){return jf(1024,(e,t)=>{const i=qf(n.length*97+n.charCodeAt(3)),s=16,o=t/s;for(let l=0;l<s;l++){let r=-i()*t*.5;for(;r<t;){const a=t*(.35+i()*.35);e.fillStyle=Yf(n,(i()-.5)*.09),e.fillRect(r,l*o,a,o),e.fillStyle="rgba(0,0,0,0.28)",e.fillRect(r,l*o,1.5,o),e.strokeStyle="rgba(0,0,0,0.05)";for(let h=0;h<3;h++){const c=l*o+i()*o;e.beginPath(),e.moveTo(r,c),e.lineTo(r+a,c+(i()-.5)*3),e.stroke()}r+=a}e.fillStyle="rgba(0,0,0,0.3)",e.fillRect(0,l*o,t,1.5)}})}function qu(n,e,t){return jf(512,(i,s)=>{const o=qf(e*31+n.charCodeAt(2)),l=s/e;i.fillStyle=t,i.fillRect(0,0,s,s);for(let r=0;r<e;r++)for(let a=0;a<e;a++)i.fillStyle=Yf(n,(o()-.5)*.05),i.fillRect(r*l+2,a*l+2,l-4,l-4)})}const ju={oak:()=>Xu("#c7a47c"),walnut:()=>Xu("#94705a"),tile:()=>qu("#d5dade",4,"#aab0b8"),stone:()=>qu("#a2a7ae",3,"#7c828b")},qr=new Map;function yy(n){const e=ju[n]?n:"oak";return qr.has(e)||(qr.set(e,new Mi({map:ju[e](),roughness:e==="tile"||e==="stone"?.55:.75})),Xc.add(qr.get(e))),qr.get(e)}function My(n,e){const t=new ds(n.w,n.d);t.rotateX(-Math.PI/2),t.translate(n.x+n.w/2,0,n.z+n.d/2);const i=t.attributes.position,s=t.attributes.uv;for(let l=0;l<i.count;l++)s.setXY(l,i.getX(l)/$u,i.getZ(l)/$u);const o=new ft(t,yy(e));return o.receiveShadow=!0,o}const so=.2,Zf=.1,Yu=.14,io=1e-4,Zu=.15,Ku=.05,wy=.28,No=n=>Math.round(n*1e3);function by(n){const e=new Map,t=(r,a)=>{const h=`${r}:${No(a)}`;return e.has(h)||e.set(h,{axis:r,c:a,edges:[],openings:[]}),e.get(h)};for(const r of n.roomParts)t("x",r.z).edges.push({a:r.x,b:r.x+r.w,inside:1,room:r.id}),t("x",r.z+r.d).edges.push({a:r.x,b:r.x+r.w,inside:-1,room:r.id}),t("z",r.x).edges.push({a:r.z,b:r.z+r.d,inside:1,room:r.id}),t("z",r.x+r.w).edges.push({a:r.z,b:r.z+r.d,inside:-1,room:r.id});for(const r of n.openings){const a=r.from[1]===r.to[1],h=a?`x:${No(r.from[1])}`:`z:${No(r.from[0])}`,c=e.get(h);if(!c)continue;const u=a?[r.from[0],r.to[0]]:[r.from[1],r.to[1]];c.openings.push({...r,a:Math.min(...u),b:Math.max(...u)})}const i=[];for(const r of e.values()){const a=[...new Set([...r.edges,...r.openings].flatMap(c=>[No(c.a),No(c.b)]))].sort((c,u)=>c-u).map(c=>c/1e3),h=[];for(let c=0;c<a.length-1;c++){const u=(a[c]+a[c+1])/2,d=r.edges.filter(v=>v.a<u&&u<v.b);if(!d.length||d.length>1&&d.every(v=>v.room===d[0].room))continue;const f={axis:r.axis,c:r.c,a:a[c],b:a[c+1],kind:d.length>1?"interior":"exterior",inside:d[0].inside,opening:r.openings.find(v=>v.a<u&&u<v.b)||null},g=h[h.length-1];g&&Math.abs(g.b-f.a)<io&&g.kind===f.kind&&g.inside===f.inside&&g.opening===f.opening?g.b=f.b:h.push(f)}h.forEach((c,u)=>{c.freeA=!(h[u-1]&&Math.abs(h[u-1].b-c.a)<io),c.freeB=!(h[u+1]&&Math.abs(h[u+1].a-c.b)<io)}),i.push(...h)}const s=r=>!r.opening||r.opening.type==="window",o=r=>(r.kind==="exterior"?so:Zf)/2,l=(r,a)=>i.filter(h=>h.axis!==r.axis&&s(h)&&Math.abs(h.c-a)<io&&h.a-io<=r.c&&r.c<=h.b+io);for(const r of i)r.extA=r.freeA?Math.max(0,...l(r,r.a).map(o)):0,r.extB=r.freeB?Math.max(0,...l(r,r.b).map(o)):0;return i}function Sy(n){const e=[];for(const{x:i,z:s,w:o,d:l}of n){const r=[[i,s,i+o,s,"h",-1],[i,s+l,i+o,s+l,"h",1],[i,s,i,s+l,"v",-1],[i+o,s,i+o,s+l,"v",1]];for(const[a,h,c,u,d,f]of r){const g=d==="h"?h:a;let v=[[d==="h"?a:h,d==="h"?c:u]];for(const p of n){if(!(d==="h"?f<0?Math.abs(p.z+p.d-g)<1e-6:Math.abs(p.z-g)<1e-6:f<0?Math.abs(p.x+p.w-g)<1e-6:Math.abs(p.x-g)<1e-6))continue;const[w,x]=d==="h"?[p.x,p.x+p.w]:[p.z,p.z+p.d];v=v.flatMap(([C,I])=>[[C,Math.min(I,w)],[Math.max(C,x),I]].filter(([D,O])=>O-D>1e-6))}for(const[p,m]of v)e.push(d==="h"?[p,g,m,g]:[g,p,g,m])}}return e}function Ey(n,e=n.levels[0]){const t=new Pt,i=[],s=e.wallHeight,o=Math.min(n.interiorWallHeight,s),l=n.roomParts.filter(_=>_.level===e.id),r=n.openings.filter(_=>_.level===e.id),{minX:a,minZ:h,maxX:c,maxZ:u}=e.bounds;if(e.elevation===0){const _=dt(c-a+.7,.3,u-h+.7,ot("#141927",{rough:.9}),{r:.12});Be(_,(a+c)/2,-.305,(h+u)/2),_.receiveShadow=!0,t.add(_)}else{const _=ot("#1d2232",{rough:.9});for(const y of l){const E=dt(y.w+so,ha-.01,y.d+so,_,{r:0});Be(E,y.x+y.w/2,-ha,y.z+y.d/2),E.receiveShadow=!0,t.add(E)}}for(const _ of l){const y=My(_,_.floor);y.userData={kind:"room",id:_.id},i.push(y),t.add(y)}const d=new xi({color:"#03050b",transparent:!0,opacity:.6,depthWrite:!1,side:Jt}),f=o+.06;for(const _ of new Set(l.filter(y=>y.active===!1).map(y=>y.id))){const y=l.filter(E=>E.id===_);for(const E of y){const F=new ft(new ds(E.w,E.d),d);F.rotation.x=-Math.PI/2,F.position.set(E.x+E.w/2,f+.002,E.z+E.d/2),F.renderOrder=5,t.add(F)}for(const[E,F,K,z]of Sy(y)){const A=Math.hypot(K-E,z-F),S=new ft(new ds(A,f),d);S.position.set((E+K)/2,f/2+.002,(F+z)/2),F===z?S.rotation.y=0:S.rotation.y=Math.PI/2,S.renderOrder=5,t.add(S)}}const g=ot("#e7e3db",{rough:.95}),v=ot("#262b3a",{rough:.8}),p=[g,g,v,g,g,g],m=new xi({colorWrite:!1,depthWrite:!1}),w=new Mi({color:"#9cc0ff",roughness:.08,transparent:!0,opacity:.22,emissive:"#3d5fae",emissiveIntensity:.5}),x=ot("#2c3142",{rough:.6}),C=(_,y,E,F,K,z,A=p,S=t)=>{const M=E-y,L=_.axis==="x"?new Dn(M,K-F,z):new Dn(z,K-F,M),U=new ft(L,A),$=(y+E)/2;return U.position.set(_.axis==="x"?$:_.c,(F+K)/2,_.axis==="x"?_.c:$),U.castShadow=U.receiveShadow=!0,S.add(U),U},I=new Map,D=(_,y)=>{const E=`${_},${y}`;if(!I.has(E)){const F={nx:_,nz:y,tall:new Pt,curb:new Pt,near:null,up:1};t.add(F.tall,F.curb),I.set(E,F)}return I.get(E)};for(const _ of by({roomParts:l,openings:r})){const y=_.kind==="exterior",E=y?so:Zf,F=_.a-_.extA,K=_.b+_.extB,z=_.opening?.type;let A=t;if(y&&z!=="open"){const M=(L,U)=>{const $=C(_,F,K,L,U,E+.02,m,t);$.receiveShadow=!1};z==="window"?(M(0,_.opening.sill),M(Math.min(_.opening.head,s),s+.05)):M(0,s+.05)}if(y){const M=D(_.axis==="z"?-_.inside:0,_.axis==="x"?-_.inside:0);z!=="door"&&C(_,F,K,0,Yu,E,p,M.curb),A=M.tall}if(z==="door"||z==="open")continue;const S=y?s:o;if(z==="window"&&y){const{sill:M,head:L}=_.opening;C(_,F,K,0,M,E,p,A),C(_,F,K,Math.min(L,s),s,E,p,A);const U=C(_,F,K,M,L,.03,w,A);U.castShadow=!1;const $=.05,N=[[F,F+$,M,L],[K-$,K,M,L],[F,K,M,M+$],[F,K,L-$,L]];K-F>1.2&&N.push([(F+K)/2-$/2,(F+K)/2+$/2,M,L]);for(const[te,q,ie,de]of N)C(_,te,q,ie,de,.07,x,A);continue}z!=="window"&&(C(_,F,K,0,S,E,p,A),!y&&o<s&&(C(_,F,K,o,s,.04,m).receiveShadow=!1))}for(const _ of l){const y=new ft(new Dn(_.w+so,.06,_.d+so),m);y.position.set(_.x+_.w/2,s+.03,_.z+_.d/2),y.castShadow=!0,t.add(y)}const O=Yu/s,Q=_=>{const y=_.up===0;_.curb.visible=y,_.tall.visible=!y,_.tall.scale.y=O+(1-O)*_.up*_.up*(3-2*_.up)};return{group:t,floors:i,glass:w,view(_,y){for(const E of I.values()){const F=E.nx*_+E.nz*y;E.near===null?(E.near=F>Zu,E.up=E.near?0:1,Q(E)):E.near=F>Zu+(E.near?-Ku:Ku)}},update(_){let y=!1,E=!1;for(const F of I.values()){const K=F.near?0:1;if(F.up===K)continue;const z=_/wy;F.up=K>F.up?Math.min(K,F.up+z):Math.max(K,F.up-z),Q(F),F.up===K?E=!0:y=!0}return y?"moving":E?"stopped":null}}}const wl=new Map;function Ce(n,e={}){const t=n+JSON.stringify(e);if(!wl.has(t)){const i=new Mi({color:n,roughness:.7,...e});wl.set(t,i)}return wl.get(t)}function Ty(n){return()=>{n|=0,n=n+1831565813|0;let e=Math.imul(n^n>>>15,1|n);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}const Ay=n=>typeof n=="string"?Ce(n):n,fc=n=>(n.castShadow=n.receiveShadow=!0,n),yi=(n,e)=>fc(new ft(n,Ay(e))),Ht=(n,e=0,t=0,i=0)=>(n.rotation.set(e,t,i),n);function ce(n,e,t,i,s=0,o=0,l=0){const r=yi(new Dn(n,e,t),i);return r.position.set(s,o+e/2,l),r}function _e(n,e,t,i,s=0,o=0,l=0,r=.04){const a=yi(new Xf(n,e,t,3,Math.min(r,n/2-.001,e/2-.001,t/2-.001)),i);return a.position.set(s,o+e/2,l),a}function At(n,e,t,i,s=0,o=0,l=0,r=28){const a=yi(new yn(n,e,t,r),i);return a.position.set(s,o+t/2,l),a}function kn(n,e,t=0,i=0,s=0,o=40){const l=yi(new La(n.map(([r,a])=>new xe(Math.max(r,1e-4),a)),o),e);return l.position.set(t,i,s),l}function tn(n,e,t,i,s=t,o=12){const l=new V(...n),r=new V(...e),a=yi(new yn(s,t,l.distanceTo(r),o),i);return a.position.copy(l).add(r).multiplyScalar(.5),a.quaternion.setFromUnitVectors(new V(0,1,0),r.sub(l).normalize()),a}const xs=(n,e,t,i=40)=>yi(new Wc(new Nf(n.map(s=>new V(...s)),!1,"centripetal"),i,e,10),t);function xn(n,e,t,i,s=0,o=0,l=0,r=24){const a=yi(new Is(1,r,Math.round(r*.7)),i);return a.scale.set(n,e,t),a.position.set(s,o,l),a}function bl(n,e,t,i=0,s=0,o=0){const l=yi(new gi(n,e,10,48),t);return l.rotation.x=Math.PI/2,l.position.set(i,s,o),l}function Ju(n,e,t){const i=new Gc,s=-n/2,o=-e/2;return t=Math.min(t,n/2-.001,e/2-.001),i.moveTo(s+t,o),i.lineTo(s+n-t,o),i.quadraticCurveTo(s+n,o,s+n,o+t),i.lineTo(s+n,o+e-t),i.quadraticCurveTo(s+n,o+e,s+n-t,o+e),i.lineTo(s+t,o+e),i.quadraticCurveTo(s,o+e,s,o+e-t),i.lineTo(s,o+t),i.quadraticCurveTo(s,o,s+t,o),i}function Sl(n,e,t,i,s,o,l=0,r=0,a=0){const h=Ju(n,e,s);h.holes.push(Ju(n-2*i,e-2*i,Math.max(.004,s-i)));const c=new Da(h,{depth:t,bevelEnabled:!1,curveSegments:10});c.rotateX(-Math.PI/2);const u=yi(c,o);return u.position.set(l,r,a),u}const vn=(n,e=.8)=>"#"+new Xe(n).multiplyScalar(e).getHexString(),El=(n,e=.2)=>"#"+new Xe(n).lerp(new Xe("#ffffff"),e).getHexString(),jr=(n,e,t,i,s,o=.05,l=.02)=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([r,a])=>n.add(tn([r*(e/2-o),0,a*(t/2-o)],[r*(e/2-o),i,a*(t/2-o)],l*.7,s,l))),Cy=()=>Ce("#cfd2d4",{metalness:.9,roughness:.25}),ss=()=>Ce("#eef0f2",{metalness:1,roughness:.08}),pc=()=>Ce("#b9b3a8",{metalness:.85,roughness:.3}),Yr=()=>Ce("#2b2b2d",{metalness:.6,roughness:.4}),Qu=()=>Ce("#dfeaee",{metalness:.55,roughness:.06}),Si=(n={})=>Ce("#fbfbf9",{roughness:.12,...n}),Nt=n=>Ce(n,{roughness:.96}),Gt=n=>Ce(n,{roughness:.55}),os=(n="#1a2636")=>Ce("#0b0e13",{roughness:.1,metalness:.3,emissive:n,emissiveIntensity:.35}),Vi=(n="#fff4dc",e="#ffdca0",t=.5)=>Ce(n,{emissive:e,emissiveIntensity:t,roughness:.9,side:Jt});function rs(n,e,t,i,s,o){const l=pc(),r=new Pt;r.add(t?ce(.01,e,.01,l,0,-e/2,.028):ce(e,.01,.01,l,0,-.005,.028)),[-1,1].forEach(a=>r.add(t?ce(.008,.008,.028,l,0,a*(e/2-.015)-.004,.014):ce(.008,.008,.028,l,a*(e/2-.015),-.004,.014))),r.position.set(i,s,o),n.add(r)}function ed(n,e,t,i){const s=At(.011,.014,.02,pc(),e,t-.01,i+.01,16);s.rotation.x=Math.PI/2,n.add(s,xn(.014,.014,.008,pc(),e,t,i+.022,12))}function Nn(n,e,t,i,s,o,l,r,a,h="bar",c=null){const d=i/l,f=s/r,g=o+.018;n.add(ce(i,s,.002,"#2a2724",e+i/2,t,o+.001));for(let v=0;v<l;v++)for(let p=0;p<r;p++){const m=e+d*(v+.5),w=t+f*p,x=f<.4&&d>=f,C=_e(d-.005,f-.005,.018,a,m,w+.005/2,o+.009,.003);if(C.userData.actor="door",n.add(C),h==="none")continue;if(h==="edge"){n.add(ce(d-.05,.01,.006,"#3c3a37",m,w+f-.005-.018,g));continue}if(x){h==="knob"?ed(n,m,w+f/2,g):rs(n,Math.min(.3,d*.45),!1,m,w+f/2,g);continue}const I=Math.min(.45,f*.35),D=l===1?m+d/2-.045:v%2?m-d/2+.04:m+d/2-.04,O=Math.min(w+f-.05-I/2,Math.max(w+.05+I/2,c??w+f/2));h==="knob"?ed(n,D,O,g):rs(n,I,!0,D,O,g)}}const Ry=(n,e)=>[[0,0],[n*.65,0],[n,e*.32],[n*.92,e*.62],[n*.42,e*.86],[n*.5,e]];function Bi(n,e,t,i,s,o,l,r,a=!0){if(n.add(kn(Ry(s,o),Ce(l,{roughness:.35,side:Jt}),e,t,i,32)),!a)return;const h=["#f3e6d8","#e8b4a0","#f6d27a","#ffffff"];for(let c=0;c<5;c++){const u=c*1.26+r()*.4,d=.03+r()*.05,f=[e+Math.cos(u)*d,t+o+.12+r()*.14,i+Math.sin(u)*d];n.add(tn([e,t+o*.6,i],f,.003,"#6f8f4a",.003,6),xn(.022,.018,.022,h[c%4],...f,12))}}function Ly(n,e,t,i,s=1){n.add(kn([[0,0],[.06*s,0],[.075*s,.05*s],[.08*s,.12*s],[.055*s,.2*s],[.018*s,.25*s],[.012*s,.3*s]],Si({roughness:.3}),e,t,i,32)),n.add(kn([[.13*s,0],[.1*s,.18*s]],Vi("#f6ecd9","#ffdca0",.35),e,t+.26*s,i,40),xn(.03*s,.03*s,.03*s,Vi("#fff","#ffe2b0",1),e,t+.31*s,i,12))}const td=(n,e,t,i,s)=>n.add(kn([[0,0],[e*.6,0],[e*.72,.008],[e,.02]],Si({side:Jt}),t,i,s,32)),nd=n=>n/1e3,_n=(n,e)=>(n&&(n.userData.actor=e),n),Py=new ey({color:13625071,roughness:.05,transparent:!0,opacity:.28,depthWrite:!1,side:Jt}),Oo=Ce("#5d6166",{roughness:.5,metalness:.4});function Dy(n){const e=new Pt,t=nd(n.w),i=nd(n.d),s=n.color||"#ddd",o=-i/2,l=Ty(Math.round(n.w*7+n.d*13+n.cx+n.cy));switch(n.type){case"bed":{const r=Gt("#8d7258"),a=Nt(s),h=.3,c=.22,u=h+c,d=Math.max(3,Math.round(t/.28)),f=(t-.04)/d;e.add(ce(t-.12,.06,i-.14,"#4a3e33",0,0,.03),_e(t,h-.06,i-.08,r,0,.06,.04,.015)),e.add(_e(t,1.08,.06,r,0,0,o+.03,.012));for(let x=0;x<d;x++)e.add(_e(f-.006,.62,.06,Nt(vn(s,.8)),-t/2+.02+f*(x+.5),.42,o+.08,.025));const g=i-.13,v=g*.66,p=i/2-.015-v/2;e.add(_e(t-.06,c,g,"#f6f3ee",0,h,o+.11+g/2,.07)),e.add(_e(t+.02,.27,v,a,0,u-.2,p,.04),_e(t+.024,.06,.22,Nt("#fbfaf7"),0,u+.025,p-v/2+.11,.025)),e.add(_e(t+.05,.285,.42,Nt(vn(s,.62)),0,u-.205,i/2-.35,.03));const m=t>=1.3?2:1,w=(t-.16-(m-1)*.06)/m;for(let x=0;x<m;x++){const C=-t/2+.08+w/2+x*(w+.06);e.add(Ht(_e(w,.15,.42,Nt("#ffffff"),C,u-.01,o+.34,.07),-.28),Ht(_e(w*.62,.3,.1,Nt(x?"#efe7da":vn(s,.7)),C,u,o+.54,.045),-.3))}break}case"sofa":case"armchair":{const r=Nt(s),a=Nt(vn(s,.88)),h=Math.min(.18,t*.14),c=n.type==="armchair"?1:t>2.2?3:2,u=(t-2*h)/c,d=Math.min(.2,i*.24),f=.12,g=i-d-.02;jr(e,t,i,f,Gt("#3a3027"),.07,.018),e.add(_e(t,.16,i,a,0,f,0,.03),_e(t,.73,d,a,0,f,o+d/2,.06)),[-1,1].forEach(v=>e.add(_e(h,.5,i,a,v*(t/2-h/2),f,0,.07)));for(let v=0;v<c;v++){const p=-t/2+h+u/2+v*u;e.add(_e(u-.012,.15,g,r,p,f+.16,o+d+g/2,.055),Ht(_e(u-.03,.44,.16,r,p,f+.3,o+d+.08,.07),-.16))}c>1?[-1,1].forEach(v=>e.add(Ht(_e(.42,.42,.12,Nt(v<0?"#ece5d8":vn(s,.7)),v*(t/2-h-.26),f+.32,o+d+.22,.06),-.3,v*-.25))):e.add(Ht(_e(.4,.26,.1,Nt("#ece5d8"),0,f+.33,o+d+.2,.05),-.25));break}case"cornersofa":{const r=Math.min(.95,i*.56,t*.4),a=.2,h=Nt(s),c=Nt(vn(s,.88)),u=.1,d=(t-a-.2)/2;[[-t/2+.07,o+.07],[t/2-.07,o+.07],[t/2-.07,o+r-.07],[-t/2+.07,i/2-.07],[-t/2+r-.07,i/2-.07],[-t/2+r-.07,o+r-.07]].forEach(([v,p])=>e.add(tn([v,0,p],[v,u,p],.012,Gt("#3a3027"),.018))),e.add(_e(t,.18,r,c,0,u,o+r/2,.03),_e(r,.18,i-r+.02,c,-t/2+r/2,u,o+r+(i-r)/2-.01,.03)),e.add(_e(t,.72,a,c,0,u,o+a/2,.06),_e(a,.72,i,c,-t/2+a/2,u,0,.06),_e(.2,.5,r,c,t/2-.1,u,o+r/2,.07),_e(r,.5,.2,c,-t/2+r/2,u,i/2-.1,.07));for(let v=0;v<2;v++){const p=-t/2+a+d/2+v*d;e.add(_e(d-.012,.15,r-a-.02,h,p,u+.18,o+a+(r-a)/2,.055),Ht(_e(d-.04,.42,.16,h,p,u+.3,o+a+.07,.07),-.16))}e.add(_e(r-a-.02,.15,i-r-.22,h,-t/2+a+(r-a)/2,u+.18,o+r+(i-r-.2)/2,.055));const f=i-.2-a-.18,g=Math.max(1,Math.round(f/.75));for(let v=0;v<g;v++)e.add(Ht(_e(.16,.42,f/g-.03,h,-t/2+a+.07,u+.3,o+a+.18+f/g*(v+.5),.07),0,0,.16));e.add(Ht(_e(.42,.42,.12,Nt("#ece5d8"),-t/2+a+.3,u+.34,o+a+.24,.06),-.35,.6),Ht(_e(.4,.4,.12,Nt(vn(s,.7)),t/2-.5,u+.34,o+a+.2,.06),-.3,-.25));break}case"nightstand":{const r=Gt(s);jr(e,t,i,.1,Gt("#5a4a3b"),.04,.014),e.add(_e(t,.4,i-.02,r,0,.1,-.01,.012)),Nn(e,-t/2+.02,.12,t-.04,.36,i/2-.02,1,2,r,"bar"),Ly(e,-t*.12,.5,-i*.12),e.add(ce(.16,.025,.22,"#2f5d62",t*.24,.5,.04),ce(.14,.02,.2,"#e6dccd",t*.24,.525,.04));break}case"wardrobe":case"cabinet":case"shoecab":{const r=Ce(s,{roughness:.55}),a=i/2-.02;if(n.type==="wardrobe"){const c=Math.max(1,Math.round(t/.5));e.add(ce(t-.02,.08,i-.06,"#4a4641",0,0,-.03),ce(t,2.2-.08,i-.02,r,0,.08,-.01)),Nn(e,-t/2,.08,t,2.2-.1,a,c,1,r,"bar",1.05),e.add(ce(t,.02,i-.02,vn(s,.9),0,2.2-.02,-.01))}else if(n.type==="shoecab"){const u=Math.max(1,Math.round(t/.45));e.add(ce(t,1-.16,i-.02,r,0,.16,-.01),ce(t-.04,.01,.03,Vi("#fff7e6","#ffe9c4",.8),0,.16-.01,a-.06)),Nn(e,-t/2,.16,t,1-.16,a,u,1,r,"edge"),e.add(_e(t+.01,.025,i,Gt(vn(s,.8)),0,1,0,.006)),e.add(_e(.22,.015,.14,Gt("#6b543f"),-t*.25,1+.025,0,.006)),Bi(e,t*.28,1+.025,-.03,.05,.2,"#d8cfc2",l)}else{const c=Math.max(1,Math.round(t/.5));jr(e,t,i,.1,Gt("#3a3027"),.05,.016),e.add(ce(t,.85-.13,i-.02,r,0,.1,-.01)),Nn(e,-t/2,.62,t,.2,a,c,1,r,"bar"),Nn(e,-t/2,.1,t,.52,a,c,1,r,"bar",.52),e.add(_e(t+.02,.03,i+.01,Gt(vn(s,.78)),0,.85-.03,0,.008)),Bi(e,t*.3,.85,0,.07,.24,"#e9e2d6",l),e.add(Ht(ce(.3,.38,.02,Gt("#3a3027"),-t*.25,.85,o+.06),-.12),Ht(ce(.25,.33,.005,"#d9cfbf",-t*.25,.85+.03,o+.075),-.12)),e.add(kn([[0,0],[.05,0],[.12,.06],[.13,.07]],Ce("#b8a58c",{roughness:.5,side:Jt}),0,.85,.02,32));for(let u=0;u<3;u++)e.add(xn(.035,.035,.035,["#d98c4a","#c9ad4f","#b5463a"][u],Math.cos(u*2.1)*.04,.85+.045,.02+Math.sin(u*2.1)*.04,14))}break}case"dresser":{const r=Gt(s),a=Math.min(.34,t*.3);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([d,f])=>e.add(tn([d*(t/2-.04),0,f*(i/2-.04)],[d*(t/2-.05),.58,f*(i/2-.05)],.012,r,.02))),e.add(ce(t-.04,.14,i-.04,r,0,.58),_e(t,.03,i,r,0,.72,0,.008)),Nn(e,-t/2+.03,.585,t-.06,.13,i/2-.02,2,1,r,"knob");const h=new ft(new gi(a,.018,12,64),Gt(vn(s,.7)));h.position.set(0,.77+a,o+.04),fc(h);const c=new ft(new nr(a,64),Qu());c.position.set(0,.77+a,o+.035),e.add(h,c,ce(.08,.03,.06,Gt(vn(s,.7)),0,.75,o+.04)),[["#e7c9b5",.03,.09],["#b9d0d8",.025,.12],["#f0e3cf",.02,.07]].forEach(([d,f,g],v)=>e.add(At(f,f,g,Ce(d,{roughness:.15,transparent:!0,opacity:.8}),t*.25+v*.06,.75,.02))),e.add(_e(.16,.06,.1,Gt("#6b543f"),-t*.28,.75,.03,.01));const u=i/2+.25;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([d,f])=>e.add(tn([d*.13,0,u+f*.13],[d*.12,.4,u+f*.12],.01,r,.014))),e.add(_e(.34,.08,.34,Nt("#e8ddd0"),0,.4,u,.035));break}case"desk":{const r=Gt(s),a=Yr();e.add(_e(t,.025,i,r,0,.72,0,.006)),[-1,1].forEach(m=>{const w=m*(t/2-.06);e.add(ce(.03,.72,.03,a,w,0,i/2-.06),ce(.03,.72,.03,a,w,0,o+.06),ce(.03,.03,i-.1,a,w,0,0),ce(.03,.03,i-.1,a,w,.69,0))}),e.add(ce(t-.12,.04,.015,a,0,.66,o+.06),ce(.4,.09,i-.12,r,t/2-.32,.63,0)),rs(e,.16,!1,t/2-.32,.675,i/2-.06);const h=.7325,c=h+.0125,u=o+.15,d=.37,f=h+d/2+.004;e.add(_e(.22,.012,.16,a,0,c,u,.004),tn([0,c,u-.02],[0,f-.02,u-.03],.012,a)),e.add(_e(.62,d,.02,"#1d1d1f",0,f,u-.04,.006),ce(.6,.32,.002,os("#27405c"),0,f+.02,u-.029)),e.add(_e(.42,.015,.13,"#e8e8ea",0,c,.06,.004),_e(.4,.004,.11,"#d2d2d6",0,c+.014,.06,.002),xn(.03,.015,.05,"#e8e8ea",.3,c+.012,.07,16));const g=-t/2+.15,v=o+.12;e.add(At(.07,.075,.02,a,g,c,v,28),xs([[g,c+.02,v],[g,c+.3,v+.03],[g+.12,c+.42,v+.1]],.008,a));const p=At(.02,.06,.1,a,g+.14,c+.34,v+.12,24);p.rotation.x=.5,e.add(p),e.add(At(.04,.038,.09,Si({roughness:.3}),t/2-.15,c,.05,20),_e(.2,.015,.28,"#3b5566",-t/2+.3,c,.1,.004));break}case"chair":{const r=Gt("#6b543f"),a=Nt(s),h=.44;[[-1,1],[1,1]].forEach(([c])=>e.add(tn([c*(t/2-.04),0,i/2-.05],[c*(t/2-.05),h,i/2-.07],.012,r,.018))),[-1,1].forEach(c=>e.add(tn([c*(t/2-.04),0,o+.03],[c*(t/2-.05),.86,o+.07],.012,r,.018))),e.add(ce(t-.08,.025,.02,r,0,.15,i/2-.06),ce(t-.08,.025,.02,r,0,.15,o+.05)),[-1,1].forEach(c=>e.add(ce(.02,.025,i-.12,r,c*(t/2-.045),.18,0))),e.add(ce(t-.06,.04,i-.1,r,0,h-.03,0),_e(t-.04,.05,i-.08,a,0,h,.005,.022)),e.add(Ht(_e(t-.08,.15,.025,r,0,.66,o+.065,.012),-.12),Ht(ce(t-.08,.025,.02,r,0,.52,o+.055),-.12));break}case"bookshelf":{const c=Gt(s),u=(1.8-.06-.022)/5,d=["#b88a6a","#6f8f8a","#d9c08c","#9aa58c","#a8675e","#e6dccd","#7d8ea3","#c9bfae"];e.add(ce(t,1.8,.012,Gt(vn(s,.85)),0,0,o+.006),ce(.022,1.8,i,c,-t/2+.022/2),ce(.022,1.8,i,c,t/2-.022/2),ce(t-2*.022,.06,i-.03,c,0,0,0));for(let f=0;f<=5;f++){const g=f<5?.06+f*u:1.778;if(e.add(ce(t-2*.022,.022,i-.012,c,0,g,.006)),f===5)break;const v=g+.022,p=t/2-.022-.01;let m=-t/2+.022+.01,w=l()<.55?m+l()*(t-.45):99;for(;m<p-.03;){if(m>=w){if(w=99,l()<.5)Bi(e,m+.07,v,0,.045,.16,d[Math.floor(l()*8)],l,!1);else for(let D=0;D<3;D++)e.add(ce(.2-D*.02,.028,i*.7,Ce(d[Math.floor(l()*8)],{roughness:.8}),m+.1,v+D*.028,.01));m+=.2;continue}if(l()<.07){m+=.03+l()*.05;continue}const x=.018+l()*.03,C=Math.min(u-.022-.03,.17+l()*.13),I=i*(.62+l()*.22);if(m+x>p)break;e.add(ce(x,C,I,Ce(d[Math.floor(l()*8)],{roughness:.75}),m+x/2,v,i/2-.015-I/2)),m+=x+.002}}break}case"baycushion":e.add(_e(t,.08,i,Nt(s),0,.45,0,.03)),e.add(Ht(_e(t-.1,.34,.14,Nt("#ffffff"),0,.52,o+.14,.06),.25),Ht(_e(t-.1,.34,.14,Nt("#f0e6d6"),0,.52,i/2-.14,.06),-.25)),e.add(_e(t*.8,.04,.3,Nt(vn(s,.7)),0,.53,i*.12,.02),_e(.28,.015,.2,Gt("#8d7258"),0,.53,-i*.15,.006),At(.035,.03,.06,Si(),0,.545,-i*.15,20));break;case"coffeetable":{const r=Ce(s,{roughness:.35}),a=Gt("#3a3027");[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([h,c])=>e.add(tn([h*(t/2-.05),0,c*(i/2-.05)],[h*(t/2-.07),.365,c*(i/2-.07)],.012,a,.02))),e.add(_e(t,.035,i,r,0,.365,0,.015),_e(t-.12,.02,i-.12,Gt(vn(s,.85)),0,.12,0,.006)),e.add(ce(.3,.03,.22,"#2f5d62",t*.2,.14,0),ce(.26,.025,.19,"#d9b36c",t*.2,.17,.01)),e.add(_e(.38,.015,.24,Gt("#6b543f"),-t*.2,.4,0,.006),ce(.22,.025,.16,"#e6dccd",-t*.22,.415,0)),e.add(kn([[0,0],[.025,0],[.035,.07],[.034,.08]],Si({side:Jt}),-t*.12,.415,.06,20)),Bi(e,t*.24,.4,-.05,.055,.18,"#e9e2d6",l);break}case"tvstand":{const r=Ce(s,{roughness:.5}),a=Math.max(2,Math.round(t/.6));jr(e,t,i,.1,Yr(),.08,.012),e.add(_e(t,.4,i-.02,r,0,.1,-.01,.01)),Nn(e,-t/2+.005,.105,t-.01,.39,i/2-.02,a,1,r,"edge"),e.add(_e(1.45,.84,.025,Ce("#18181a",{roughness:.4,metalness:.3}),0,.95,o+.03,.004),ce(1.43,.81,.002,os(),0,.962,o+.0435)),e.add(_e(.9,.06,.09,"#2a2a2c",0,.5,-.02,.02),ce(.86,.045,.002,Nt("#3a3a3c"),0,.507,.026)),Bi(e,t/2-.25,.5,0,.06,.26,"#d8cfc2",l),e.add(ce(.25,.035,.18,"#a9433b",-t/2+.3,.5,0),ce(.22,.03,.16,"#e6dccd",-t/2+.3,.535,0));break}case"rug":[[t,i,.01,s,0],[t-.16,i-.16,.002,vn(s,.82),.01],[t-.26,i-.26,.002,El(s,.12),.0115]].forEach(([r,a,h,c,u])=>{const d=ce(r,h,a,Ce(c,{roughness:1}),0,u+.002);d.castShadow=!1,e.add(d)}),e.userData.flat=!0;break;case"plant":{const r=Math.min(t,i)/2,a=.9+r*1.6,h=Ce("#d9d2c5",{roughness:.6}),c=[Ce("#5f8f4e",{roughness:.6,side:Jt}),Ce("#79a862",{roughness:.6,side:Jt})];e.add(kn([[0,0],[r*.4,0],[r*.44,.02],[r*.54,.36],[r*.57,.4],[r*.52,.4],[r*.5,.37],[0,.37]],h,0,0,0,36),At(r*.49,r*.49,.005,"#4a3a2c",0,.368,0,28)),e.add(tn([0,.37,0],[.02,a*.62,-.01],.016,"#6b5540",.009));const u=20+Math.round(r*36),d=Math.sqrt(r/.25);for(let f=0;f<u;f++){const g=f/u,v=f*2.399+l()*.3,p=(.14+l()*.08)*(1.1-g*.4)*d,m=.03+l()*.08*d,w=new Pt;w.position.set(0,a*(.42+.58*g),0),w.rotation.set(0,-v,.1+g*.5+l()*.3,"YXZ");const x=xn(p/2,.005,p*.27,c[f%2],m+p/2,0,0,16);x.rotation.z=-.3,w.add(ce(m,.005,.005,"#6f8f4a",m/2,0,0),x),e.add(w)}break}case"table":{const r=Ce(s,{roughness:.4}),a=Gt(vn(s,.55)),h=Math.max(1,Math.round(t/.62)),c=.75;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([u,d])=>e.add(tn([u*(t/2-.08),0,d*(i/2-.08)],[u*(t/2-.1),.715,d*(i/2-.1)],.016,a,.026))),e.add(_e(t,.035,i,r,0,.715,0,.012),ce(t-.22,.07,i-.22,a,0,.645)),e.add(ce(t*.7,.003,.32,Nt("#b9a58c"),0,c,0));for(let u=0;u<h;u++)[-1,1].forEach(d=>{const f=-t/2+t/h*(u+.5),g=d*(i/2-.17);e.add(ce(.38,.003,.28,Nt("#e7dfd1"),f,c,g)),td(e,.12,f,c+.003,g),e.add(At(.03,.026,.1,Ce("#dfeef3",{transparent:!0,opacity:.35,roughness:.05}),f+.15,c+.003,g-d*.1,16))});Bi(e,0,c+.003,0,.06,.2,"#e9e2d6",l);break}case"roundtable":{const r=Math.min(.25,t*.3),a=Gt("#4a3e33"),h=.75;e.add(kn([[r,0],[r,.015],[r*.8,.035],[.06,.12],[.045,.35],[.05,.6],[.12,.69],[.18,.715]],a,0,0,0,40),At(t/2,t/2,.035,Ce(s,{roughness:.4}),0,.715,0,64));for(let c=0;c<4;c++){const u=c*Math.PI/2+.4,d=t/2-.17;td(e,.11,Math.cos(u)*d,h,Math.sin(u)*d)}Bi(e,0,h,0,.05,.18,"#e9e2d6",l);break}case"counter":{const r=Ce(s,{roughness:.45}),a=Ce("#dcd7cf",{roughness:.22}),h=Math.max(1,Math.round(t/.6)),c=i/2-.04;if(e.add(ce(t-.01,.1,i-.1,"#4a4641",0,0,-.05),ce(t,.72,i-.04,r,0,.1,-.02)),Nn(e,-t/2,.64,t,.18,c,h,1,r,"bar"),Nn(e,-t/2,.1,t,.54,c,h,1,r,"bar",.56),e.add(_e(t+.01,.04,i,a,0,.82,0,.004),ce(t,.62,.01,Ce("#efece6",{roughness:.3}),0,.86,o+.005)),e.add(ce(t,.7,.33,r,0,1.48,o+.165)),Nn(e,-t/2,1.48,t,.7,o+.33,h,1,r,"bar",1.56),e.add(ce(t-.04,.01,.02,Vi("#fff7e6","#ffe9c4",.8),0,1.47,o+.29)),t>=.8){e.add(_e(.36,.018,.25,Gt("#c9a27a"),-t/2+.3,.86,0,.005)),[.07,.06,.05].forEach((u,d)=>e.add(At(u,u,.16-d*.03,Ce(["#e9e2d6","#d6cfc3","#bfb6a8"][d],{roughness:.4}),t/2-.15-d*.15,.86,o+.1,24))),e.add(At(.05,.045,.14,Si({roughness:.3}),t/2-.6,.86,o+.1,20));for(let u=0;u<4;u++)e.add(tn([t/2-.6,.9,o+.1],[t/2-.6+(u-1.5)*.018,1.1,o+.1+(u%2-.5)*.02],.005,Gt("#8d7258"),.006,6))}break}case"stove":{const r=Ce("#b9bec3",{metalness:.8,roughness:.3});e.add(_e(t,.012,i,Ce("#0d0d0e",{roughness:.06,metalness:.3}),0,.862,0,.004)),(t/i>1.4?[[-t/4,0],[t/4,0]]:[[-t/4,-i/4],[t/4,-i/4],[-t/4,i/4],[t/4,i/4]]).forEach(([a,h])=>{e.add(At(.085,.09,.008,"#2b2b2b",a,.874,h,32),At(.045,.05,.014,Ce("#6b5a45",{metalness:.7,roughness:.35}),a,.874,h,28),At(.028,.028,.022,"#1a1a1a",a,.874,h,20));for(let c=0;c<5;c++){const u=c*Math.PI*2/5;e.add(Ht(ce(.07,.014,.012,"#1c1c1c",a+Math.cos(u)*.1,.874,h+Math.sin(u)*.1),0,-u))}e.add(At(.02,.022,.018,"#222",a,.874,i/2-.04,20))}),(t/i>1.4?[[-t/4,0],[t/4,0]]:[[-t/4,-i/4],[t/4,-i/4],[-t/4,i/4],[t/4,i/4]]).forEach(([a,h])=>{const c=new ft(new Hc(.055,.12,10,1,!0),Ce("#5ec8ff",{transparent:!0,opacity:.55,emissive:"#2f9bff",emissiveIntensity:1.6,depthWrite:!1}));c.position.set(a,.94,h),c.visible=!1,_n(c,"flame"),e.add(c)}),e.add(_e(t,.06,.5,r,0,1.55,o+.25,.01),ce(.3,.72,.26,r,0,1.61,o+.13)),e.add(Ht(ce(t-.02,.3,.008,Ce("#15181b",{roughness:.05,metalness:.5}),0,1.58,o+.38),-.9),ce(.16,.012,.003,Ce("#101214",{emissive:"#6fd0ff",emissiveIntensity:.6}),0,1.575,o+.502));break}case"ksink":{const r=Ce("#c7ccd1",{metalness:.85,roughness:.28}),a=Ce("#9aa1a8",{metalness:.8,roughness:.35}),h=t>=.75,c=h?t*.42:t*.7,u=i*.66;e.add(ce(t,.008,i,r,0,.862,0)),(h?[-t*.23,t*.23]:[0]).forEach(v=>e.add(Sl(c,u,.02,.015,.04,r,v,.862,.03),ce(c-.03,.002,u-.03,a,v,.87,.03),At(.03,.03,.003,ss(),v,.872,.03,20)));const d=h?0:t*.3,f=ss();e.add(At(.025,.028,.03,f,d,.87,o+.06,20),xs([[d,.9,o+.06],[d,1.12,o+.06],[d,1.17,o+.1],[d,1.14,o+.18],[d,1.08,o+.2]],.012,f)),e.add(Ht(ce(.012,.012,.09,f,d+.035,.98,o+.09),-.3));const g=At(.014,.018,.185,Ce("#cdeafd",{transparent:!0,opacity:.8,roughness:.05,metalness:.1,depthWrite:!1}),d,.968,o+.2,14);g.visible=!1,e.add(_n(g,"water"));break}case"fridge":{const r=Ce(s,{metalness:.45,roughness:.28}),a=1.8,h=i/2-.05;e.add(ce(t-.02,.06,i-.06,"#2a2c2e",0,0,-.03),_e(t,a-.06,i-.05,r,0,.06,-.025,.02),ce(t-.01,a-.07,.003,"#2a2c2e",0,.065,h+.0015)),t>.85?([-1,1].forEach(c=>{e.add(_n(_e(t/2-.004,a-.08,.04,r,c*t/4,.07,h+.023,.012),"door")),rs(e,.8,!0,c*.035,1.05,h+.043)}),e.add(ce(.1,.14,.003,os("#2a6f8f"),-t/4,1.25,h+.044),_n(ce(t-.12,.02,.012,Vi("#f2f8ff","#d8ecff",0),0,1.62,h-.06),"inner"))):(e.add(_n(_e(t-.006,1.06,.04,r,0,.72,h+.023,.012),"door"),_n(_e(t-.006,.64,.04,r,0,.07,h+.023,.012),"door")),rs(e,.5,!0,-t/2+.06,1.05,h+.043),rs(e,t*.5,!1,0,.64,h+.043),e.add(ce(.08,.1,.003,os("#2a6f8f"),t*.22,1.4,h+.044),_n(ce(t-.12,.02,.012,Vi("#f2f8ff","#d8ecff",0),0,1.62,h-.06),"inner")));break}case"toilet":{const r=Si(),a=t*.45,h=o+i*.62,c=i*.37/a,u=ss();e.add(_e(t*.88,.4,i*.24,r,0,.36,o+i*.12,.04),_e(t*.92,.03,i*.27,r,0,.76,o+i*.135,.012),At(.022,.022,.006,u,0,.79,o+i*.135,20));const d=kn([[0,0],[a*.62,0],[a*.66,.02],[a*.56,.12],[a*.62,.22],[a*.92,.33],[a,.37]],r,0,0,h,40),f=At(a*1.01,a*1.01,.022,Ce("#f4f4f2",{roughness:.2}),0,.37,h,40),g=At(a*.97,a*.99,.02,Ce("#f4f4f2",{roughness:.2}),0,.392,h,40);d.scale.z=f.scale.z=g.scale.z=c,e.add(d,f,g),[-1,1].forEach(v=>e.add(ce(.03,.02,.03,u,v*t*.18,.39,h-a*c-.005)));break}case"vanity":{const r=Ce(s,{roughness:.5}),a=Ce("#fafafa",{roughness:.18}),h=t>=1.1?2:1,c=i-.04,u=ss();e.add(_e(t,.45,c,r,0,.33,o+c/2,.008)),Nn(e,-t/2+.005,.335,t-.01,.44,i/2-.04,h,2,r,"edge"),e.add(_e(t,.03,i,a,0,.78,0,.006));const d=Math.min(.19,t/h*.36);for(let g=0;g<h;g++){const v=h===1?0:g?t/4:-t/4;e.add(kn([[0,0],[d*.55,0],[d*.85,.03],[d,.1],[d*.97,.12]],Si({side:Jt}),v,.81,.03,40),At(.018,.018,.003,u,v,.812,.03,16)),e.add(At(.02,.022,.02,u,v,.81,o+.06,16),xs([[v,.83,o+.06],[v,1.03,o+.06],[v,1.07,o+.11],[v,1.03,o+.15]],.01,u),Ht(ce(.01,.01,.06,u,v,1.05,o+.04),.4))}const f=Math.min(t*.9,h*.7);e.add(_e(f+.02,.82,.02,Vi("#fff7e6","#ffe9c4",.9),0,1.14,o+.01,.01),ce(f,.8,.01,Qu(),0,1.15,o+.025)),e.add(At(.028,.028,.12,Ce("#c8b8a6",{roughness:.3}),t/2-.08,.81,o+.1,16),_e(.18,.03,.12,Nt("#e9e2d6"),-t/2+.12,.81,.05,.012));break}case"shower":{const r=ss(),a=-t/4;e.add(_e(t,.05,i,Ce("#f4f4f2",{roughness:.3}),0,0,0,.01),ce(t*.6,.003,.05,Ce("#9aa1a8",{metalness:.8,roughness:.3}),0,.05,o+.08)),[[t,.01,0,i/2-.005],[.01,i,t/2-.005,0]].forEach(([h,c,u,d])=>{const f=ce(h,1.95,c,Py,u,.05,d);f.castShadow=!1,e.add(f)}),e.add(ce(.02,1.95,.02,Oo,t/2-.01,.05,i/2-.01),ce(.02,1.95,.03,Oo,-t/2+.01,.05,i/2-.005),ce(.03,1.95,.02,Oo,t/2-.005,.05,o+.01)),e.add(ce(t,.015,.02,Oo,0,1.985,i/2-.005),ce(.02,.015,i,Oo,t/2-.005,1.985,0)),e.add(_e(.14,.1,.04,r,a,1,o+.02,.01),tn([a,1.1,o+.03],[a,1.95,o+.03],.012,r)),e.add(xs([[a,1.95,o+.03],[a,2.02,o+.06],[a,2.03,o+.22]],.01,r),_e(.24,.012,.24,r,a,2.02,o+.25,.004)),e.add(Ht(At(.015,.02,.2,r,a+.1,1.25,o+.05,16),.25),xn(.03,.012,.03,r,a+.1,1.47,o+.08,16)),e.add(ce(.26,.012,.1,Si(),t/2-.2,1.2,o+.05)),[["#e6dccd",.03,.18],["#2f5d62",.025,.15],["#f4f4f2",.028,.12]].forEach(([h,c,u],d)=>e.add(At(c,c,u,Ce(h,{roughness:.3}),t/2-.28+d*.07,1.212,o+.05,16)));break}case"bathtub":{const r=Si(),a=.56,h=.07,c=ss();e.add(Sl(t,i,a,h,.14,r),ce(t-.1,.12,i-.1,r,0,0,0),ce(t-2*h+.004,.004,i-2*h+.004,Ce("#bfe0ea",{roughness:.03,transparent:!0,opacity:.6}),0,.4,0));const u=t/2-h/2;e.add(xs([[u,a-.02,0],[u,a+.1,0],[u-.06,a+.13,0],[u-.13,a+.09,0]],.014,c)),[-1,1].forEach(d=>e.add(At(.02,.02,.04,c,u,a,d*.1,16))),e.add(Ht(_e(.08,.16,.3,r,-t/2+h+.06,a-.12,0,.04),0,0,-.5),_e(.22,.05,.16,Nt("#e9e2d6"),u-.05,a,i/2-.1,.02));break}case"washer":case"dryer":{const r=Ce(s,{roughness:.35}),a=Math.min(t,i)*.25,h=i/2-.02;e.add(ce(t-.02,.04,i-.04,"#8f969b",0,0,-.02),_e(t,.81,i-.02,r,0,.04,-.01,.025)),e.add(ce(t-.04,.1,.006,El(s,.3),0,.72,h+.003),_e(.18,.07,.01,r,-t/2+.12,.735,h+.006,.004)),e.add(_n(ce(.12,.035,.003,os("#1f6f6a"),t*.14,.745,h+.007),"panel"));const c=At(.03,.03,.02,ss(),-t*.02,.75,h+.016,28);c.rotation.x=Math.PI/2,e.add(c);const u=new ft(new nr(a,40),Ce("#1b1f22",{roughness:.6}));u.position.set(0,.4,h+.004),e.add(_n(u,"drum"));const d=new Pt;d.position.set(0,.4,h+.006),[[0,0,"#d8d2c6"],[a*.4,.3,"#b9c6d1"],[-a*.35,-.25,"#cfc0b4"]].forEach(([p,m,w])=>d.add(xn(a*.22,a*.18,.02,Nt(w),p,m,0,14))),u.add(d);const f=new ft(new gi(a+.02,.022,14,48),Ce("#c7cfd5",{metalness:.7,roughness:.25}));f.position.set(0,.4,h+.016),fc(f),e.add(f);const g=a*1.42,v=new ft(new Is(g,32,12,0,Math.PI*2,0,.78),Ce(n.type==="dryer"?"#4a4038":"#26343d",{roughness:.04,metalness:.2,transparent:!0,opacity:.8}));v.rotation.x=Math.PI/2,v.position.set(0,.4,h+.012-g*Math.cos(.78)),e.add(v),e.add(ce(t-.06,.004,.003,"#b9c3ca",0,.08,h+.002));break}case"crib":{const r=Gt(s);e.add(_e(t-.09,.12,i-.09,Nt("#ffffff"),0,.3,0,.04),ce(t-.06,.025,i-.06,r,0,.28)),[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([c,u])=>e.add(_e(.045,.95,.045,r,c*(t/2-.022),0,u*(i/2-.022),.008),xn(.028,.028,.028,r,c*(t/2-.022),.97,u*(i/2-.022),14))),[-1,1].forEach(c=>{const u=c*(i/2-.022),d=c*(t/2-.022);e.add(_e(t-.05,.035,.03,r,0,.88,u,.008),_e(t-.05,.035,.03,r,0,.25,u,.008),_e(.03,.035,i-.05,r,d,.88,0,.008),_e(.03,.035,i-.05,r,d,.25,0,.008));for(let f=-t/2+.09;f<t/2-.05;f+=.075)e.add(tn([f,.28,u],[f,.88,u],.009,r,.009,8));for(let f=-i/2+.09;f<i/2-.05;f+=.075)e.add(tn([d,.28,f],[d,.88,f],.009,r,.009,8))}),e.add(_e(t*.5,.03,i-.14,Nt("#f3d9c9"),t*.12,.42,0,.015),_e(.3,.06,.2,Nt("#fbfaf7"),-t/2+.22,.42,0,.03));const a=-t*.3+.1,h="#c9a27a";e.add(xn(.05,.06,.045,h,a,.5,.12),xn(.045,.042,.04,h,a,.59,.12),xn(.016,.016,.01,h,a-.032,.625,.12),xn(.016,.016,.01,h,a+.032,.625,.12));break}case"beanbag":{const r=Ce(s,{roughness:.95});e.add(xn(t*.5,.3,i*.5,r,0,.3,0,40),xn(t*.42,.22,i*.22,r,0,.5,o+i*.26,32));break}case"sidetable":{const r=Math.min(t,i)/2,a=Yr();e.add(kn([[r*.55,0],[r*.55,.012],[.03,.035],[.018,.3],[.025,.5],[.08,.52]],a,0,0,0,40),At(r,r*.98,.025,Ce(s,{roughness:.35}),0,.52,0,48)),e.add(ce(.16,.02,.12,"#4f6b8a",-r*.25,.545,0)),Bi(e,r*.35,.545,-r*.1,.035,.12,"#e9e2d6",l,!1);break}case"floorlamp":{const r=Math.min(t,i)/2,a=Ce(s,{roughness:.35,metalness:.5});e.add(kn([[0,0],[r*.55,0],[r*.58,.012],[r*.5,.03],[.02,.035]],a,0,0,0,40),tn([0,.03,0],[0,1.36,0],.011,a)),e.add(_n(kn([[r*.85,0],[r*.55,.36]],Vi("#f6ecd9","#ffdca0",.45),0,1.22,0,48),"lamp"),_n(xn(.035,.035,.035,Vi("#fff","#ffe2b0",1.2),0,1.36,0,12),"lamp")),e.add(bl(r*.85,.004,a,0,1.22,0),bl(r*.55,.004,a,0,1.58,0));break}case"island":{const r=Ce(s,{roughness:.45}),a=Ce("#dcd7cf",{roughness:.2}),h=i-.3,c=Math.max(1,Math.round((t-.1)/.6)),u=new Pt,d=h/2-.03;u.add(ce(t-.12,.1,h-.08,"#4a4641",0,0,-.04),ce(t-.1,.74,h-.03,r,0,.1,-.015)),Nn(u,-t/2+.05,.64,t-.1,.2,d,c,1,r,"bar"),Nn(u,-t/2+.05,.1,t-.1,.54,d,c,1,r,"bar",.56),u.rotation.y=Math.PI,u.position.z=o+h/2,e.add(u),e.add(_e(t,.05,i,a,0,.84,0,.006)),[-1,1].forEach(f=>e.add(ce(.04,.84,i,a,f*(t/2-.02),0,0))),e.add(kn([[0,0],[.06,0],[.14,.06],[.15,.07]],Ce("#6b543f",{roughness:.5,side:Jt}),t*.22,.89,0,32));for(let f=0;f<4;f++)e.add(xn(.04,.04,.04,["#d98c4a","#9fbf5a","#b5463a","#e6c14f"][f],t*.22+Math.cos(f*1.6)*.05,.935+(f===3?.04:0),Math.sin(f*1.6)*.05,14));Bi(e,-t*.25,.89,-.05,.05,.22,"#e9e2d6",l);break}case"barstool":{const r=Math.min(t,i)/2,a=Yr(),h=.7;[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([c,u])=>e.add(tn([c*r*.72,0,u*r*.72],[c*r*.4,h,u*r*.4],.011,a))),e.add(bl(Math.SQRT2*r*(.72-.32*.4),.008,a,0,.28,0),At(r*.55,r*.55,.02,a,0,h-.01,0,32)),e.add(kn([[0,0],[r*.85,0],[r*.95,.02],[r*.97,.045],[r*.9,.07],[0,.075]],Ce(s,{roughness:.6}),0,h,0,40));break}case"waterheater":{const r=Math.min(i/2,.23),a=t-.06,h=1.95,c=o+r+.02,u=Ce(s,{roughness:.35}),d=Ce("#cfd4d8",{roughness:.4}),f=yi(new yn(r,r,a,40),u);f.rotation.z=Math.PI/2,f.position.set(0,h,c),e.add(f),[-1,1].forEach(g=>e.add(xn(.035,r*.99,r*.99,d,g*a/2,h,c,32),ce(.05,r*1.1,.02,"#9a9ea3",g*a*.3,h-r*.55,o+.01))),e.add(_e(.2,.09,.02,"#e7eaec",a*.18,h-.05,c+r*.93,.008),ce(.07,.03,.002,os("#2f8f7a"),a*.18-.04,h-.02,c+r*.93+.011)),[[-a*.3,"#3b7bbf"],[-a*.18,"#c0463a"]].forEach(([g,v])=>e.add(tn([g,h-r*.8,c],[g,1.3,c],.012,Cy()),At(.02,.02,.03,v,g,1.5,c,12)));break}case"tv":{const r=t*.5625,a=1.2-r/2,h=o+.03;e.add(_e(t*.6,r*.6,.03,"#222",0,a+r*.2,o+.015,.01));const c=_n(ce(t-.016,r-.022,.002,os("#1f2b3a"),0,a+.014,h+.0235),"screen");c.userData.screenW=t-.016,c.userData.screenH=r-.022,e.add(_e(t,r,.025,Ce("#18181a",{roughness:.4,metalness:.3}),0,a,h+.01,.004),c,ce(.04,.006,.002,"#8a8a8e",0,a+.004,h+.0235));break}case"aircon":{const r=Ce(s,{roughness:.3}),a=1.8,h=i/2-.005;e.add(_e(t,.06,i,"#cfd3d6",0,0,0,.015),_e(t-.01,a-.06,i-.01,r,0,.06,0,.06)),e.add(_e(t-.06,1,.01,Ce(El(s,.4),{roughness:.12}),0,.22,h,.005),ce(t-.1,.42,.01,"#3d4145",0,1.28,h));for(let c=0;c<8;c++)e.add(_n(Ht(ce(t-.11,.012,.03,"#e4e7ea",0,1.3+c*.05,h+.008),-.35),"flap"));e.add(_n(ce(.1,.035,.003,Ce("#101214",{emissive:"#4fb3a5",emissiveIntensity:.7}),0,1.12,h+.006),"panel"));for(let c=0;c<8;c++)e.add(ce(t-.12,.005,.004,"#b9bfc4",0,.09+c*.015,h+.002));break}case"acwall":{const a=Ce(s,{roughness:.3}),h=new Gc;h.moveTo(0,.02),h.lineTo(0,.3),h.lineTo(i*.75,.3),h.quadraticCurveTo(i,.3,i,.3*.55),h.quadraticCurveTo(i,0,i*.55,0),h.lineTo(.02,0),h.lineTo(0,.02);const c=new Da(h,{depth:t-.02,bevelEnabled:!0,bevelThickness:.01,bevelSize:.006,bevelSegments:3,curveSegments:16});c.rotateY(-Math.PI/2),c.translate((t-.02)/2,2.2,o),e.add(yi(c,a)),e.add(ce(t-.12,.004,.07,"#3a3d40",0,2.19,o+i*.55),_n(Ht(ce(t-.12,.008,.06,a,0,2.18,o+i*.72),.35),"flap")),e.add(_n(ce(.06,.018,.002,Ce("#101214",{emissive:"#4fb3a5",emissiveIntensity:.7}),t*.3,2.2+.3*.5,o+i+.007),"panel"));for(let u=0;u<6;u++)e.add(ce(t-.12,.003,.008,"#d5d9dc",0,2.2+.3+.006,o+.03+u*.022));break}case"dishwasher":{const r=Ce(s,{metalness:.55,roughness:.28}),a=i/2-.02;e.add(ce(t-.01,.08,i-.07,"#3a3834",0,0,-.035),ce(t-.005,.76,i-.03,"#8b9095",0,.08,-.015)),e.add(_n(_e(t-.006,.7,.02,r,0,.085,a,.004),"door"),ce(t-.006,.055,.02,"#26282a",0,.785,a));for(let h=0;h<4;h++)e.add(ce(.012,.006,.002,Ce("#101214",{emissive:h?"#6fd0ff":"#7fe08a",emissiveIntensity:.8}),t*.1+h*.03,.81,a+.011));rs(e,t*.6,!1,0,.74,a+.01);break}case"ovencol":{const r=Ce(s,{roughness:.5}),a=2.1,h=i/2-.02,c=Ce("#1c1d1f",{roughness:.3,metalness:.5}),u=Ce("#0b0c0d",{roughness:.03,metalness:.6});e.add(ce(t-.02,.08,i-.06,"#4a4641",0,0,-.03),ce(t,a-.08,i-.02,r,0,.08,-.01)),Nn(e,-t/2,.08,t,.6,h,1,2,r,"bar"),Nn(e,-t/2,1.78,t,a-1.8,h,1,1,r,"bar",1.84),[[.7,.58],[1.3,.46]].forEach(([d,f])=>{e.add(ce(t-.02,f-.01,.02,c,0,d,h+.01),ce(t-.1,f*.52,.003,u,0,d+f*.1,h+.021),ce(t-.04,.06,.003,"#2a2c2e",0,d+f-.075,h+.021)),e.add(ce(.08,.022,.002,Ce("#101214",{emissive:"#ff9a3c",emissiveIntensity:.7}),0,d+f-.056,h+.023)),rs(e,t*.7,!1,0,d+f*.72,h+.02)});break}case"purifier":{const r=Ce(s,{roughness:.45}),a=.72;e.add(_e(t,a,i,r,0,0,0,Math.min(t,i)*.2),_e(t-.05,.006,i-.05,"#8d959b",0,a-.002,0,.02));for(let c=0;c<7;c++)e.add(ce(t-.07,.004,.006,"#6f777d",0,a+.002,-i/2+.05+c*(i-.1)/6));e.add(_e(t-.06,.42,.006,Nt("#c8ccd0"),0,.06,i/2-.001,.01));const h=new ft(new gi(.03,.004,8,32),Ce("#101214",{emissive:"#4fb3a5",emissiveIntensity:.8}));h.position.set(0,.6,i/2+.002),e.add(_n(h,"panel"));break}case"officechair":{const r=Math.min(t,i)*.46,a=vn(s,.75),h=Ce("#2b2b2d",{roughness:.45}),c=ss();for(let d=0;d<5;d++){const f=d*Math.PI*2/5,g=Math.sin(f)*r*.95,v=Math.cos(f)*r*.95;e.add(tn([0,.1,0],[g,.07,v],.022,h,.014,10),At(.008,.008,.03,h,g,.04,v,8),Ht(At(.026,.026,.03,"#111",g,.026-.015,v,16),0,f,Math.PI/2))}e.add(At(.05,.06,.05,h,0,.08,0,20),At(.025,.025,.22,c,0,.12,0,16),At(.036,.036,.12,h,0,.12,0,16),_e(.22,.05,.22,h,0,.34,.02,.01)),e.add(_e(t*.78,.03,i*.72,h,0,.38,.04,.01),_e(t*.8,.08,i*.74,Nt(s),0,.4,.05,.035)),e.add(xs([[0,.36,0],[0,.38,o+.12],[0,.6,o+.07]],.02,h));const u=Sl(t*.72,.6,.03,.025,.08,h);u.rotation.x=Math.PI/2-.12,u.position.set(0,.88,o+.06),e.add(u),e.add(Ht(ce(t*.68,.56,.006,Ce(a,{roughness:.85,transparent:!0,opacity:.88,side:Jt}),0,.6,o+.085),-.12),Ht(_e(t*.5,.08,.03,Nt(s),0,.66,o+.11,.015),-.12)),e.add(tn([-.05,1.14,o+.025],[-.05,1.22,o+.015],.008,h),tn([.05,1.14,o+.025],[.05,1.22,o+.015],.008,h),_e(t*.45,.12,.05,Nt(a),0,1.2,o+.02,.025)),[-1,1].forEach(d=>e.add(ce(.035,.22,.035,h,d*t*.4,.42,.04),_e(.07,.03,i*.4,h,d*t*.4,.63,.04,.012)));break}case"piano":{const r=Ce(s,{roughness:.12,metalness:.1}),a=i*.5,h=o+a,c=1.25,u=i*.22-.03,d=Ce("#faf8f3",{roughness:.3}),f=Ce("#111",{roughness:.25}),g=(t-.12)/52;e.add(ce(t,c,a,r,0,0,o+a/2),_e(t+.02,.03,a+.03,r,0,c,o+a/2+.01,.008)),[-1,1].forEach(p=>e.add(_e(.06,.13,u+.06,r,p*(t/2-.03),.6,h+(u+.06)/2,.01),ce(.05,.6,.05,r,p*(t/2-.08),0,h+u+.01),ce(.06,.04,i-a,r,p*(t/2-.08),0,h+(i-a)/2))),e.add(ce(t-.12,.08,u+.05,r,0,.6,h+(u+.05)/2),ce(t-.12,.1,.03,r,0,.68,h+.015));for(let p=0;p<52;p++){const m=-t/2+.06+g*(p+.5);e.add(ce(g-.0015,.022,u,d,m,.68,h+.03+u/2)),p<51&&"ACDFG".includes("ABCDEFG"[p%7])&&e.add(ce(g*.58,.02,u*.62,f,m+g/2,.7,h+.03+u*.31))}e.add(Ht(ce(t*.42,.18,.012,r,0,.84,h+.012),-.25)),[-.06,0,.06].forEach(p=>e.add(ce(.025,.012,.07,Ce("#c9a35a",{metalness:.9,roughness:.3}),p,.05,h+.03)));const v=At(0,.05,.2,Gt("#5a3e2b"),t*.3,c+.03,o+a/2,4);v.rotation.y=Math.PI/4,e.add(v),e.add(Ht(ce(.14,.18,.015,Gt("#c9a27a"),-t*.3,c+.03,o+.06),-.15),Ht(ce(.11,.14,.002,"#9fb3c2",-t*.3,c+.05,o+.07),-.15));break}case"treadmill":{const r=Ce(s,{roughness:.55}),a=Ce("#2a2a2c",{roughness:.5}),h=Ce("#9a9ea3",{metalness:.6,roughness:.4});e.add(_e(t,.14,i-.25,r,0,.03,.125,.03),ce(t-.16,.006,i-.5,"#141414",0,.17,.15)),[-1,1].forEach(u=>e.add(ce(.07,.008,i-.45,h,u*(t/2-.05),.17,.15))),[o+.06,i/2-.06].forEach(u=>[-1,1].forEach(d=>e.add(ce(.06,.03,.06,a,d*(t/2-.06),0,u)))),e.add(_e(t,.22,.32,r,0,0,o+.16,.05)),[-1,1].forEach(u=>e.add(tn([u*(t/2-.06),.15,o+.2],[u*(t/2-.06),1.15,o+.3],.025,a,.022),xs([[u*(t/2-.06),1,o+.28],[u*(t/2-.06),1,o+.5],[u*(t/2-.07),.97,o+.62]],.018,a)));const c=new Pt;c.position.set(0,1.2,o+.31),c.rotation.x=-.5,c.add(_e(t*.8,.2,.08,a,0,-.1,0,.02),ce(t*.4,.11,.004,os("#2a5d8f"),0,-.055,.041)),e.add(c);break}default:e.add(ce(t,.8,i,s))}return e}const Kf={rug:"rug",sofa:"sofa",armchair:"armchair",coffeeTable:"coffeetable",tv:"tv",tvStand:"tvstand",sideboard:"cabinet",diningSet:"table",island:"island",kitchen:"counter",fridge:"fridge",bed:"bed",nightstand:"nightstand",dresser:"dresser",plant:"plant",vanity:"vanity",bathtub:"bathtub",toilet:"toilet",desk:"desk",wardrobe:"wardrobe",bookshelf:"bookshelf",stairs:null},Iy=n=>Kf[n]??null,Uy={rug:{w:2,d:1.4,sizeOnly:!0},sofa:{w:2.2,d:.95},armchair:{w:.92,d:.88,fixed:!0},coffeeTable:{w:1.1,d:.58},tv:{w:1.7,d:.4},tvStand:{w:1.5,d:.4},sideboard:{w:1.6,d:.42},diningSet:{w:1.8,d:1.9},island:{w:2,d:1.1},kitchen:{w:3,d:.62},fridge:{w:.7,d:.68,fixed:!0},bed:{w:1.6,d:2.14,adjust:.1},nightstand:{w:.46,d:.4,fixed:!0},dresser:{w:1.3,d:.45},plant:{w:.45,d:.45,fixed:!0},vanity:{w:1,d:.5},bathtub:{w:1.7,d:.78,fixed:!0},toilet:{w:.4,d:.66,fixed:!0},desk:{w:1.4,d:.65},wardrobe:{w:1.6,d:.6},bookshelf:{w:1,d:.32},stairs:{w:1,d:2.8,depthFrom:"depth"}},Ny={w:.6,d:.6};function Oy(n){return Uy[n]??Ny}function Jf(n){const e=Oy(n?.type);if(Array.isArray(n?.size)&&n.size.length===2&&n.size.every(Number.isFinite))return[n.size[0],n.size[1]];if(e.sizeOnly||e.fixed)return[e.w,e.d];const t=Number.isFinite(n?.width)&&n.width>0?n.width:e.w,i=e.depthFrom&&Number.isFinite(n?.[e.depthFrom])&&n[e.depthFrom]>0?n[e.depthFrom]:e.d;return[t+(e.adjust??0),i]}const Fy="#1b1c21",ky="#a98459";function zy({width:n=1,depth:e=2.8,height:t=2.9}){const i=Math.max(3,Math.round(t/.18)),s=t/i,o=e/i,l=ot("#d9d4cb",{rough:.9}),r=ot(ky,{rough:.6}),a=new Pt;for(let f=0;f<i;f++){const g=e/2-o*(f+.5);a.add(Be(dt(n,s*f+s-.03,o,l,{r:0}),0,0,g)),a.add(Be(dt(n+.02,.03,o+.02,r,{r:.008}),0,s*(f+1)-.03,g))}const h=ot(Fy,{rough:.5}),c=Math.atan2(t,e),u=Math.hypot(t,e),d=Be(dt(.04,.04,u,h,{r:.015}),n/2-.03,t/2+.9,0);d.rotation.x=c,a.add(d);for(const f of[.1,.5,.9])a.add(Be(dt(.025,.9,.025,h,{r:0}),n/2-.03,t*f,e/2-e*f));return a}const By={stairs:zy},wa=Object.keys(Kf);function Hy(n){return Jf(n)}function Gy(n){const e=By[n.type];if(e)return e(n);const t=Iy(n.type);if(!t)return null;const[i,s]=Jf(n);return Dy({id:n.id,type:t,name:n.type,cx:Math.round(n.pos[0]*1e3),cy:Math.round(n.pos[1]*1e3),w:Math.round(i*1e3),d:Math.round(s*1e3),color:n.color})}function Vy(n){const e=new Pt;for(const t of n){if(!Array.isArray(t.pos)){console.warn(`[plan] skipping furniture without a position: "${t.type}"`);continue}const i=Gy(t);if(!i){console.warn(`[plan] skipping furniture of unknown type "${t.type}"`);continue}i.position.set(t.pos[0],t.y||0,t.pos[1]),i.rotation.y=ji.degToRad(t.rot||0);const s=i.userData.flat;i.traverse(o=>{o.isMesh&&(o.castShadow=!s,o.receiveShadow=!0)}),e.add(i)}return e}const Qf=new Set(["title","aria-label","placeholder","alt","label"]),id={Off:"关闭",On:"开启","On · light and fan":"开启 · 灯和风扇",OFF:"关闭",idle:"待机","room temp":"室温","On · light only":"开启 · 只有灯","On · fan only":"开启 · 只有风扇","On · strings off":"开启 · 拉绳全关","On (blades turn when powered)":"开启（通电后扇叶转）","On (light runs when powered)":"开启（通电后灯亮）","Off (blades stay still)":"关闭（扇叶不转）","Off (light stays dark)":"关闭（灯不亮）",Idle:"待机",Charging:"充电中","Not charging":"未充电",Cool:"制冷",Heat:"制热",Dry:"除湿",Fan:"送风",Auto:"自动",Low:"低",Medium:"中",High:"高",Turbo:"强劲",Cooler:"降温",Warmer:"升温",Swing:"摆风",L1:"L1",L2:"L2",L3:"L3",L4:"L4",L5:"L5",Warm:"暖",Warmth:"色温",White:"白光",Colour:"颜色","LED colour":"灯泡颜色","Colour temperature":"色温","white temperature":"白光色温","Default 3000 K":"默认 3000 K","Warmth (K) — 2200 candle-warm · 6500 daylight":"色温 (K) — 2200 烛光暖 · 6500 日光白","Colour (hex, optional)":"颜色（hex，可选）","Or a colour (a tinted bulb or shade)":"或指定颜色（彩色灯泡或灯罩）","All on":"全部开启","All off":"全部关闭","All lights (default)":"所有灯（默认）","All ACs":"所有空调","Lights off":"关灯","Lights on":"开灯","lights on":"盏灯亮着","Everything on / off":"全部开关",Apply:"应用","Apply selected":"应用所选",Cancel:"取消",Close:"关闭","Close details":"收起详情",Done:"完成",Save:"保存","Save & apply":"保存并应用","Save and close":"保存并关闭","Save & fetch devices":"保存并读取设备","Keep editing":"继续编辑","Discard changes":"放弃修改","Leave as is":"保持原样","Load floor plan…":"载入户型…","Import…":"导入…","Export…":"导出…","Plan imported — review it and press “Save & apply”":"户型已导入——检查后按“保存并应用”","Plan exported":"户型已导出","Save and close":"保存并关闭","Nothing new.":"没有新东西。","Nothing selected":"没有选中任何东西",Selected:"已选中",Copy:"复制",Copied:"已复制","Copy for a chat":"复制给聊天助手",Remove:"移除","Remove this floor":"删除这一层",Add:"添加","Add a floor":"加一层","Add a room":"加一个房间","Add a room first":"先加一个房间","Add a room to start.":"先加一个房间开始吧。","Add to the plan":"加进户型","Add from gallery":"从相册添加","Add what you want:":"想加什么就写什么：",Duplicate:"复制一份",Duplicated:"已复制",Next:"下一步",Previous:"上一步",Back:"返回","Back to the dashboard":"回到仪表盘",Open:"打开","Open the guide":"打开说明","Open Connections":"打开连接","Open passage":"通道","Try again":"重试","Look again":"再看看","Ask before turning on":"开启前先问","Ask before turning off":"关闭前先问","Ask before turning on or off":"开关前先问","Start AI Access":"启动 AI 接入","Stop AI Access":"停止 AI 接入","AI access…":"AI 接入…","AI Access":"AI 接入","AI access":"AI 接入","AI Access failed to start":"AI 接入启动失败","AI Access stopped":"AI 接入已停止","Start AI Access to get the address":"启动 AI 接入以获取地址","Start AI Access to get the link":"启动 AI 接入以获取链接","New link":"新链接","Your private link":"你的专属链接","Link is live":"链接已生效",Stopped:"已停止","Stopped — the link no longer works":"已停止——链接不再有效","Stop ends it at once — the address itself stops existing. Each start makes a new one.":"停止会立刻结束它——这个地址也就不存在了。每次启动都会生成一个新的。","Stop the link automatically":"自动停止链接","An AI assistant has access — click to manage":"有 AI 助手已接入——点击管理","Connect an assistant":"连接一个助手",Connecting:"连接中","Connecting…":"连接中…",Connected:"已连接","Connected to":"已连接到","Connected, but no lamps, air conditioners or temperature sensors were found.":"已连接，但没有找到灯、空调或温度传感器。","Connected, but this account has no devices yet.":"已连接，但这个账号还没有设备。","Nothing yet. Start AI Access, give the link to an assistant, and watch it work here.":"还没有动静。启动 AI 接入，把链接给助手，就能在这儿看到它的动作。","Waiting for your assistant. What it reads and does shows up here, live.":"等你的助手。它读了什么、做了什么，都会实时显示在这里。","How it works":"怎么用","Private by design":"私密是设计出来的","Rebuild rooms from photos, move furniture, add devices — always undoable":"照照片重画房间、挪家具、加设备——随时能撤销","Open at login":"开机时打开","Open at login — allow in Settings…":"开机时打开——需要在设置里允许…","Quit House Control":"退出 House Control","Settings…":"设置…","Edit home…":"编辑这个家…","Reveal plan file":"显示户型文件","Refresh dashboard (load updates)":"刷新仪表盘（加载更新）","Refresh devices":"刷新设备","Reload the dashboard on this device to apply":"在这台设备上重载仪表盘以生效","Edit the plan and its devices":"编辑户型和设备","Home settings":"家设置","Global settings of this plan":"这个户型的全局设置","My home":"我的家","Whole home":"整个家","Your 3D home":"你的 3D 家","This Home Assistant":"这个 Home Assistant","House Control":"House Control","Home Assistant":"Home Assistant","Home name":"家的名字","Name it":"起个名字",Name:"名称",Name:"名称",Lamp:"灯",Light:"灯",Lights:"灯","Lights and plugs":"灯和插座","Ceiling fan":"吊扇","Floor fan":"落地扇",Fan:"风扇","Air conditioner":"空调","Air conditioners":"空调",Thermostat:"温控器","Thermostat (wall screen)":"温控器（壁挂屏）","Wall air conditioner":"壁挂空调","Presence sensor":"人体传感器","Temperature sensors":"温度传感器",Bike:"自行车",Outlet:"插座","Wall switch":"墙壁开关","Switch or outlet":"开关或插座","Switch (input_boolean)":"开关（input_boolean）","On/off button":"开关按钮","Real device":"真实设备","Real devices":"真实设备","Linked to a real device":"已连到真实设备","Not linked — simulated":"未连接——模拟","Not active: dimmed in 3D (its furniture still shows) and left out of the dashboard’s room filter.":"未启用：在 3D 里变暗（家具照常显示），也不进仪表盘的房间筛选。","Active (part of the smart home)":"启用（属于智能家居）","Show human (presence sensors)":"显示人形（人体传感器）","Someone there (occupancy)":"有人（占用）","In bed (optional)":"在床上（可选）","Mounted on wall":"装在墙上","Has a light":"带灯",Fixture:"灯具","Fan pull-string":"风扇拉绳","Light pull-string":"灯拉绳","Part of room":"属于房间","Decoration only":"纯装饰","Device default":"设备默认",Device:"设备",Items:"物件",Room:"房间",Rooms:"房间","Room temperature":"室温","Room on this device":"这台设备上的房间",Scene:"场景",Scenes:"场景","New scene":"新场景","New light":"新灯","New room":"新房间",Group:"分组","Group · ":"分组 · ","Lights, climate and scenes":"灯光、空调与场景","Where your real lamps and air conditioners live":"你真实的灯和空调住的地方","Its lamps, air conditioners and thermometers appear here. Link them like any other device.":"它的灯、空调和温度计会出现在这里。像连别的设备一样连上就行。","No devices in this room yet":"这个房间还没有设备","Everything it runs: Zigbee, Matter, Nest, Xiaomi, Sonoff…":"它能带的东西：Zigbee、Matter、Nest、小米、Sonoff…","Tuya, Smart Life and the many brands built on them":"涂鸦 / Smart Life，以及建在它们上面的众多品牌","One close photo of every lamp, switch, outlet and device.":"每盏灯、每个开关插座和设备，都拍一张近照。","Only a Home Assistant admin can upload scans.":"只有 Home Assistant 管理员才能上传扫描。","Open this page from Home Assistant to upload.":"从 Home Assistant 打开这个页面才能上传。","Open this page from Home Assistant to link real devices (this is the browser preview).":"从 Home Assistant 打开这个页面才能连真实设备（现在是浏览器预览）。","Auto-off":"自动关闭","Auto-off is off":"自动关闭未启用","Turn off in":"将在","Turns off in":"将在","No timer running":"没有计时器在跑","Switched off by an automation after a while":"被自动化过一会儿关掉了","the plug switches itself off after a while":"这个插座过一会儿自己关","Auto-off ":"自动关闭 ","after it comes on":"亮起后","after ":"在 ","as fast as it can":"能多快就多快"," s + sampling":" 秒 + 采样","top ":"顶部 "," %":" %","Colour sampled every":"颜色采样间隔","Colour follows":"颜色跟随","Light that follows":"跟随的灯","follows the picture":"跟随画面","its colour comes from the top of the TV screen":"它的颜色取自电视画面顶部","takes the colour of the top of the screen":"取屏幕顶部的颜色","Backlight from the picture":"背光跟随画面","Follow the TV picture":"跟随电视画面","Top band of the picture":"画面顶部区域",Fade:"渐变",Instant:"立刻",White:"白光","Room ":"室温 ",inside:"内",Idle:"待机",Measured:"实测","None — estimated":"无——估算","Distance (optional)":"距离（可选）","Moving (optional)":"移动（可选）",Power:"电源","Powered by":"供电来自","is powered by ":"供电来自 ","not a plain switch":"不是普通开关","(a plain switch)":"（普通开关）","is a plain switch":"是普通开关","No switch or outlet set for it yet (editor → Powered by)":"还没给它设开关或插座（编辑器 → 供电来自）","Nothing under it: it stands at its own height.":"底下没有东西：它按自己的高度立着。","Over a ":"架在 ",", but placed by its own height.":" 上，但按自己的高度摆放。",Display:"显示","Display settings":"显示设置","Display: layout, graphics, refresh":"显示：布局、画质、刷新",Layout:"布局",Performance:"性能",Quality:"画质","Controls: full height or half":"控件：全高或半高","Side by side":"并排","Flat controls":"扁平控件","Whole floor · zoom in / out":"整层 · 放大/缩小","Move around":"环视","Move around · zoom":"环视 · 缩放","Scroll · ⌘ scroll or pinch":"滚动 · ⌘ 滚轮或双指","Scroll · Ctrl+scroll":"滚动 · Ctrl+滚轮","Ctrl+scroll":"Ctrl+滚轮","Touch: hold it + twist a second finger":"触摸：按住并转动第二根手指","Reset view":"重置视角","Show the whole floor":"显示整层","Full screen":"全屏","Full screen off":"退出全屏","Full screen on this device":"这台设备全屏","Full screen on this device · tap again to leave":"这台设备全屏·再点一次退出",Brightness:"亮度","Resolution when still (pixels per screen point)":"静止时的分辨率（每屏幕点像素数）","Resolution while moving":"移动时的分辨率","Lock to 60 fps":"锁定 60 fps","Sharpen after moving":"停下后锐化","Light budget":"灯光预算","Light culling":"灯光剔除","Light shadows":"灯光阴影","Lamps casting shadows, at most":"投影的灯，最多","Sun shadows":"太阳阴影","Sun shadow detail":"太阳阴影精度","Fast lamp shadows":"快速灯光阴影","Smooth edges":"平滑边缘","Merge static parts":"合并静态部件","Bloom around lit lamps":"亮灯周围的辉光","Lean glow":"精简辉光",Glow:"辉光","a quarter-resolution bloom instead of the full one":"用四分之一分辨率的辉光代替完整辉光","draws at most 60 times a second, even on 90 / 120 Hz screens: smoother and cooler":"每秒最多画 60 次，90/120 Hz 屏也一样：更顺滑也更省电","the costliest: each lamp re-checks shadows every frame":"最贵的一项：每盏灯每帧都要重算阴影","while moving at ":"移动时 ","× (":"×（",fps:"fps"," draws":" 次绘制","CPU ":"CPU "," ms":" 毫秒","p90 ":"p90 ","fast shaders ":"快速着色器 ","GPU unknown":"GPU 未知","Graphics on this device":"这台设备的显卡","low power":"低功耗","Low power":"低功耗","Low power (old tablets)":"低功耗（旧平板）","Full (glow, lamp shadows)":"完整（辉光、灯光阴影）",Full:"完整","measuring for 4 s…":"测量中，约 4 秒…","Frame rate":"帧率","Graphics fallback: ":"图形回退：",". Refresh to try again.":"。刷新页面重试。","drawing ":"正在以 "," at ":" × 绘制（屏幕 ","×)":"×）",Sharpen:"锐化",Bloom:"辉光","Screen off":"关屏","Screen off, like its timeout":"像超时一样关屏","Screen off, like its timeout (tap to wake)":"像超时一样关屏（点一下唤醒）","This screen is not set up in Browser Mod":"Browser Mod 里没登记这块屏","Screen off: ":"关屏失败：","Bedside Lamp":"床头灯",Reset:"重置","Demo mode":"演示模式","On your network":"在你的局域网里","Over the internet":"通过互联网","This Mac only":"只限这台电脑","Use this Mac only":"只在这台电脑上用","This Mac":"这台电脑","On your network":"在你的局域网里",Internet:"互联网",Connect:"连接",Pair:"配对",Pairing:"配对中","Signed in":"已登录","Signed in as you, through the dashboard":"通过仪表盘以你的身份登录","Sign out":"退出登录","Sign in with the Smart Life app":"用 Smart Life App 登录","Talking to Smart Life…":"正在和 Smart Life 通信…","Asking for the devices…":"正在询问设备…","Loading your devices…":"正在读取你的设备…","Looking for Home Assistant…":"正在寻找 Home Assistant…","Looking for Hue Bridges…":"正在寻找 Hue 网关…","Not connected":"未连接",Offline:"离线",Online:"在线","(offline)":"（离线）","Nothing new.":"没有新东西。","No photos yet":"还没有照片","Take a photo":"拍张照","How to shoot":"怎么拍","15–25 photos is plenty.":"15–25 张就够了。","Stand in each corner and shoot toward the opposite corner.":"站在每个角落，朝对角拍。","Walk along each wall, a photo every metre, each overlapping the last by half.":"沿着每面墙走，每米拍一张，每张和上一张重叠一半。","Use the normal 1× lens, landscape, lights on.":"用普通 1× 镜头，横拍，开着灯。","From your iPhone":"用你的 iPhone","From X":"从 X","To X":"到 X","From Z":"从 Z","To Z":"到 Z","Upload & build plan":"上传并生成户型","Queuing the scan…":"扫描排队中…","Recent scans":"最近的扫描","Scan a room":"扫描一个房间","Scan a room with photos":"用照片扫描房间","Scan proposal":"扫描提案","Review in editor":"在编辑器里看","Could not load the scan proposal: ":"读不出扫描提案：","Add from gallery":"从相册添加","Uploading ":"正在上传 "," of ":" / ","…":"…"," upload failed (HTTP ":" 上传失败（HTTP ","): ":"）：","Nothing new.":"没有新东西。","Could not read the file: ":"读不出这个文件：","Could not find Home Assistant’s bars here (open it from the House 3D dashboard)":"这里找不到 Home Assistant（请从 House 3D 仪表盘打开）","Could not open this home":"打不开这个家","3D view failed to start":"3D 视图启动失败","Editor failed to start":"编辑器启动失败","Scan page failed to start":"扫描页启动失败","AI Access failed to start":"AI 接入启动失败","Something went wrong.":"出了点问题。","Not found":"没找到","Found, not on the plan":"找到了，但不在户型里","This device was not found in its platform right now.":"这台设备现在在它的平台里找不到。","no functions reported":"没有报告任何功能","Not connected":"未连接","Remembered for this browser only":"只在这个浏览器里记住","Remind me":"提醒我",Yes:"是",No:"否",OK:"好","Turn on":"开启","Turn off":"关闭","Turn 90°":"转 90°","Duplicate · turn 90° · turn 15°":"复制 · 转 90° · 转 15°","Turn it (sticks at 15° steps)":"旋转它（15° 一档）","Right-drag":"右键拖动","Nudge 5 cm · 50 cm":"微调 5 厘米 · 50 厘米","Tap again to remove":"再点一次移除","Tap to select · drag what is selected · drag its round handle to turn it · pinch to zoom":"点选 · 拖动选中的东西 · 拖它的圆把手来旋转 · 双指缩放","Drag the empty plan · middle-drag · Space+drag":"拖动空白处平移 · 中键拖动 · 空格+拖动","Tap a room, a lamp or anything else on the plan.":"点户型上的房间、灯或任何东西。",N:"北",X:"东",Z:"南","Position, m":"位置，米","Position & size, m":"位置与尺寸，米","Width, m":"宽度，米",Depth:"深度",Height:"高度","Height (auto if empty)":"高度（留空自动）","Rotation, °":"旋转，度","Length, m":"长度，米","Strip length, m":"灯带长度，米","Head, m":"头部高度，米","Sill, m":"窗台高，米","Wall height, m":"墙高，米","Ceiling height, m":"层高，米","Inner walls shown, m":"显示内墙，米","Outdoor temperature, °C":"室外温度，°C",Orientation:"朝向","Azimuth, °":"方位角，度","Elevation, °":"仰角，度","True north, ° (clockwise from the plan’s up)":"真北，度（从户型上方顺时针）","The short line on the plan marks the front. Rotation 0° faces south (towards the bottom of the plan).":"户型上的短线是正面。旋转 0° 朝南（朝向户型下方）。","Walls facing the camera are cut away, so the azimuth decides which side of the home is open.":"朝向镜头的墙会被切掉，所以方位角决定哪一面是敞开的。",Door:"门","Doors & windows":"门与窗",Window:"窗","A gap or a window in a wall":"墙上的一道口子或一扇窗","Open passage":"通道",Flooring:"地板",Floor:"楼层",Floors:"楼层","Floor above":"上一层","Floor above · below":"上层 · 下层","On floor":"位于楼层","Ground floor":"一层",Basement:"地下室","First floor":"二层","Second floor":"三层","Third floor":"四层","Fourth floor":"五层","Fifth floor":"六层",Building:"楼栋",Furniture:"家具",Arrange:"整理",Moves:"移动","Move up":"上移","Move down":"下移","Deselect · remove":"取消选择 · 移除","No snapping":"不吸附","Dragging the unit on the plan snaps it to the nearest wall of its room.":"在户型上拖动时会吸附到房间最近的墙。","Sit on the furniture under it":"坐在它下面的家具上",Critical:"关键设备","Critical: All on/off, scenes and groups leave it alone":"关键设备：全部开关、场景和分组都不碰它","Critical: bulk actions leave it alone":"关键设备：批量操作不碰它","Critical: never switched by All on / All off, scenes or groups":"关键设备：全部开关、场景、分组都不会切换它","Critical: All on/off, scenes and groups leave it alone":"关键设备：全部开关、场景和分组都不碰它","a Hue Bridge on this network. No account needed":"局域网里的一个 Hue 网关。不需要账号","Hue Bridge":"Hue 网关","the Hue Bridge":"这个 Hue 网关",Bridge:"网关","Bridge address":"网关地址","Press the round button on the bridge":"按网关上的圆按钮","None found by itself. Type its address below.":"没自动找到。在下面填它的地址。","No bridge found by itself. Type its address below (the Hue app shows it under Settings → My Hue system).":"没自动找到网关。在下面填地址（Hue App 里在 设置 → 我的 Hue 系统）。","A Hue Bridge on this network. No account needed":"局域网里的一个 Hue 网关。不需要账号","Access token":"访问令牌","Access ID":"Access ID","Access ID / Client ID":"Access ID / Client ID","Access Secret":"Access Secret","Access Secret / Client Secret":"Access Secret / Client Secret","Long-lived access token":"长期访问令牌","User Code":"用户码","Show QR code":"显示二维码","Smart Life login QR code":"Smart Life 登录二维码","Smart Life account":"Smart Life 账号","Type it here and press “Show QR code”.":"填在这里，然后按“显示二维码”。","Scan the code with the Smart Life app and confirm.":"用 Smart Life App 扫这个码并确认。","Scan this code with the Smart Life app (the scan icon on the Home tab) and confirm the login. Waiting…":"用 Smart Life App 扫这个码（首页的扫一扫图标）并确认登录。等待中…","Requesting a login code…":"正在申请登录码…","The code expired. Press “Show QR code” again.":"码过期了。再按一次“显示二维码”。","Advanced: Tuya Cloud project instead":"高级：改用涂鸦云项目","Set it up on your iPhone":"在你的 iPhone 上设置","Set up on your iPhone":"在你的 iPhone 上设置","On the iPhone: House Control → Settings → Apple Home → Connect, and allow access to your Home data.":"在 iPhone 上：House Control → 设置 → Apple 家庭 → 连接，并允许访问你的家庭数据。","Pair your iPhone with this Mac: right-click the menu bar icon → Pair Phone….":"把你的 iPhone 和这台电脑配对：右键菜单栏图标 → 配对 iPhone…。","HomeKit and Matter accessories, through your iPhone":"通过你的 iPhone 接入 HomeKit 和 Matter 配件","In Home Assistant, open your profile (your name at the bottom left) → Security.":"在 Home Assistant 里打开你的资料（左下角你的名字）→ 安全。","Under “Long-lived access tokens” press Create token, name it “House Control”, copy it here.":"在“长期访问令牌”下面按 Create token，命名为“House Control”，复制到这里。","In ChatGPT open":"在 ChatGPT 里打开","In Claude open":"在 Claude 里打开","Settings → Apps & Connectors → Advanced":"设置 → 应用与连接器 → 高级","Settings → Connectors → Add custom connector":"设置 → 连接器 → 添加自定义连接器","In a chat choose Developer mode, add House Control, and talk to your home.":"在聊天里选开发者模式，添加 House Control，然后就能跟你的家说话了。","In a chat, turn it on from the tools menu and ask away — or attach photos:":"在聊天里从工具菜单打开它，然后随便问——也可以附上照片：","a connector named":"一个名为","with this MCP address and no authentication:":"的连接器，填这个 MCP 地址，不用认证：","GET …/api/tools":"GET …/api/tools","POST …/api/<tool>":"POST …/api/<tool>",", run one:":"，调用一个：",", OpenAPI:":"，OpenAPI：","…/openapi.json":"…/openapi.json","— plain HTTP with JSON. Tools:":"—— 普通 HTTP 加 JSON。工具：","Any agent or script":"任何 agent 或脚本","Any chat":"任意聊天","Cursor, Windsurf, VS Code and other MCP clients":"Cursor、Windsurf、VS Code 和其它 MCP 客户端","Code & agents":"代码与 agent",Claude:"Claude","Claude Code":"Claude Code",ChatGPT:"ChatGPT",Copilot:"Copilot",Gemini:"Gemini",Perplexity:"Perplexity",Grok:"Grok","and paste this address:":"并粘贴这个地址：","and paste it into a new conversation.":"并粘贴到新的对话里。","above and paste it into a new conversation.":"上面，并粘贴到新的对话里。","Paste it into any assistant with your request —":"把它和你的请求一起粘给任意助手——","“here is my living room, rebuild it in 3D”":"“这是我的客厅，用 3D 重画一下”","“dim the living room to 30% and cool the bedroom to 22°”":"“把客厅调到 30%，卧室制冷到 22°”","“turn off every light except the bedroom”":"“关掉除卧室外所有的灯”","Works with assistants that can open web pages: ChatGPT, Claude, Gemini, Perplexity, Grok.":"适用于能打开网页的助手：ChatGPT、Claude、Gemini、Perplexity、Grok。","No developer mode? “Copy for a chat” works in any ChatGPT conversation that can browse.":"没有开发者模式？“复制给聊天助手”在任何能浏览的 ChatGPT 对话里都能用。","Only apps on this Mac can open it: Claude Code, Cursor, VS Code, LM Studio, your own scripts. See":"只有这台电脑上的应用能打开它：Claude Code、Cursor、VS Code、LM Studio、你自己的脚本。见","Runs on this Mac. No House Control server, no account, nothing stored anywhere else.":"跑在这台电脑上。没有 House Control 服务器，没有账号，别处也不存。","Device IDs and sign-ins never leave the Mac. Cloudflare only relays the encrypted connection.":"设备 ID 和登录信息从不离开这台电脑。Cloudflare 只转发加密连接。","The link holds a 128-bit secret. Without it every address answers “not found”.":"链接里藏着一个 128 位密钥。没有它，任何地址都只会回答“未找到”。","Over the internet, your Mac is reached through Cloudflare’s free quick tunnel (":"通过互联网时，你的电脑走 Cloudflare 的免费快速隧道（",", about 20 MB, from Cloudflare’s GitHub). No Cloudflare account is needed.":"，约 20 MB，从 Cloudflare 的 GitHub 下载。不需要 Cloudflare 账号。","Get Cloudflare’s tunnel once":"一次性获取 Cloudflare 隧道","Opening a private tunnel…":"正在开启私有隧道…","Or in Terminal:":"或者在终端里：","brew install cloudflared":"brew install cloudflared","The assistant reads the guide behind the link and opens the matching action links. Watch them land below.":"助手会读链接后面的说明，并打开对应的动作链接。看它们落在这里。","Rebuild rooms from photos, move furniture, add devices — always undoable":"照照片重画房间、挪家具、加设备——随时能撤销","Everything already sits where the photos show it.":"东西都已经放在照片里的位置了。","What it can do":"它能做什么","What it may do":"它可以做什么","Do what the user asks, nothing more.":"只做用户要求的，别多做。","Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.":"插在普通智能插座上的灯，这三项都关掉：它就只是个简单开关。",Plan:"户型",Rooms:"房间",Room:"房间","New room":"新房间",Furniture:"家具",Devices:"设备",Lights:"灯",Scenes:"场景",Floors:"楼层",Floor:"楼层","One big room":"一整个大房间","Split in two":"一分为二","Split in two, with a door between":"一分为二，中间加一道门","Too small to split":"太小，分不开","Copy the rooms of ":"复制 "," rooms":" 的房间",", or start with one room as big as it and divide it up.":"，或者先画一个一样大的房间再自己分。","Takes its ":"带走它的 "," rooms with their lamps, ACs, furniture, doors and windows.":" 个房间，连灯、空调、家具、门窗一起。","rooms copied from ":" 个房间，复制自 "," rooms · floor ":" 个房间 · 楼层 "," of ":" / "," is empty":" 是空的"," rooms":" 个房间","shows faintly under this floor, with its stairs, so walls and stairs line up.":"在这层下面淡淡地显示，带它的楼梯，这样墙和楼梯对得上。",Undo:"撤销","Undo · redo":"撤销 · 重做",Redo:"重做","Redo (":"重做（","Undo (":"撤销（","Unsaved changes":"有未保存的改动","Unsaved changes — press again to leave without saving":"有未保存的改动——再点一次就离开，不保存","· unsaved changes":"· 有未保存的改动","Save them before closing? Saved plans reach your paired computer too.":"关之前先保存吗？保存的户型也会同步到你配对的那台电脑。",Saved:"已保存","Saved to Home Assistant":"已保存到 Home Assistant","Saved — the menu bar panel now shows this home":"已保存——菜单栏面板现在显示这个家","Nothing new.":"没有新东西。",Reset:"重置","Forget this list":"忘掉这份清单",Close:"关闭",Cancel:"取消",Done:"完成",Save:"保存","Save & apply":"保存并应用",Apply:"应用","Apply selected":"应用所选",Delete:"删除",Remove:"移除",Duplicate:"复制",Duplicated:"已复制",Name:"名称","Name it":"起个名字",Type:"类型",Icon:"图标",Details:"详情","Move up":"上移","Move down":"下移","Move around":"环视",Rotate:"旋转","Turn 90°":"转 90°","Duplicate · turn 90° · turn 15°":"复制 · 转 90° · 转 15°","Turn it (sticks at 15° steps)":"旋转它（15° 一档）","Tap again to remove":"再点一次移除","Nudge 5 cm · 50 cm":"微调 5 厘米 · 50 厘米","Nothing selected":"没有选中任何东西","Deselect · remove":"取消选择 · 移除",Delete:"删除",Copy:"复制",Copied:"已复制",Paste:"粘贴",Cut:"剪切","Undo home edit":"撤销这次编辑","Undid the last floor plan change":"已撤销上一次户型改动","Nothing new.":"没有新东西。","Edit the plan and its devices":"编辑户型和设备","Home settings":"家设置","Global settings of this plan":"这个户型的全局设置","Rooms and furniture":"房间和家具","Devices and scenes":"设备和场景","Real device":"真实设备","Smart Life device":"Smart Life 设备","Pick a lamp or an AC on the plan, choose its device under “Smart Life device”, then press “Save & apply”.":"在户型上选一盏灯或一台空调，在“Smart Life 设备”里选它的设备，然后按“保存并应用”。","Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.":"插在普通智能插座上的灯，这三项都关掉：它就只是个简单开关。","On/off sends the linked Smart Life Tap-to-Run IR commands. Power state is estimated.":"开关会发送关联的 Smart Life Tap-to-Run 红外指令。电源状态是估算的。","This lamp cannot change colour itself, so pick what its bulb looks like: the 3D view and its tile glow in this colour.":"这盏灯自己不能变色，所以选一个它灯泡的样子：3D 视图和它的方块会用这个颜色发光。","its colour comes from the top of the TV screen":"它的颜色取自电视画面顶部","Leave all three off for a lamp on a plain smart plug: it is then a simple on/off switch.":"插在普通智能插座上的灯，这三项都关掉：它就只是个简单开关。",Wait:"等一下","Waiting for your assistant. What it reads and does shows up here, live.":"等你的助手。它读了什么、做了什么，都会实时显示在这里。","Not a valid plan: ":"不是合法的户型：","The floor plan could not be loaded. Fix the file and reload, or pick another plan from the menu bar icon.":"户型读不出来。修好文件再重载，或者从菜单栏图标换一个户型。","Browser preview: the plan was downloaded instead of applied":"浏览器预览：户型被下载了，没有真的应用","Plan exported":"户型已导出","Plan imported — review it and press “Save & apply”":"户型已导入——检查后按“保存并应用”","Import…":"导入…","Export…":"导出…","Everything already sits where the photos show it.":"东西都已经放在照片里的位置了。","Copy the rooms of ":"复制 ",", or start with one room as big as it and divide it up.":"，或者先画一个一样大的房间再自己分。","rooms copied from ":" 个房间，复制自 ","Drawn as floor of “":"画作 “","”: no wall where they touch, and its lamps count as that room's.":"” 的地板：相接处不画墙，它的灯算那个房间的。","rooms · floor ":" 个房间 · 楼层 "," of ":" / ","click for its settings":"点击打开设置","drag across a light tile to dim it, or ":"在灯的方块上横拖可以调光，或者"," the lamp in the 3D view to toggle.":"在 3D 视图里点灯来开关。","Tap to select · drag what is selected · drag its round handle to turn it · pinch to zoom":"点选 · 拖动选中的东西 · 拖它的圆把手来旋转 · 双指缩放","Drag the empty plan · middle-drag · Space+drag":"拖动空白处平移 · 中键拖动 · 空格+拖动","Ctrl+scroll":"Ctrl+滚轮","Scroll · Ctrl+scroll":"滚动 · Ctrl+滚轮","No snapping":"不吸附",Snap:"吸附","Dragging the unit on the plan snaps it to the nearest wall of its room.":"在户型上拖动时会吸附到房间最近的墙。","Sitting on the furniture under it":"坐在它下面的家具上","Sit on the furniture under it":"坐在它下面的家具上","Auto-off ":"自动关闭 "," after it comes on":" 亮起后","Switched off by an automation after a while":"被自动化过一会儿关掉了","the plug switches itself off after a while":"这个插座过一会儿自己关","Has a light":"带灯","Mounted on wall":"装在墙上","Fan pull-string":"风扇拉绳","Light pull-string":"灯拉绳","Decoration only":"纯装饰","Device default":"设备默认","Powered by":"供电来自","no switch or outlet set for it yet (editor → Powered by)":"还没给它设开关或插座（编辑器 → 供电来自）","Nothing under it: it stands at its own height.":"底下没有东西：它按自己的高度立着。","Over a ":"架在 ",", but placed by its own height.":" 上，但按自己的高度摆放。","Sill, m":"窗台高，米","Head, m":"头部高度，米","Strip length, m":"灯带长度，米","Wall height, m":"墙高，米","Ceiling height, m":"层高，米","Inner walls shown, m":"显示内墙，米","Outdoor temperature, °C":"室外温度，°C","Home name":"家的名字","Wall switch":"墙壁开关",Outlet:"插座","On/off button":"开关按钮","Switch (input_boolean)":"开关（input_boolean）","Switch or outlet":"开关或插座","Presence sensor":"人体传感器","Show human (presence sensors)":"显示人形（人体传感器）","In bed (optional)":"在床上（可选）","Distance (optional)":"距离（可选）","Moving (optional)":"移动（可选）","Active (part of the smart home)":"启用（属于智能家居）","Not active: dimmed in 3D (its furniture still shows) and left out of the dashboard’s room filter.":"未启用：在 3D 里变暗（家具照常显示），也不进仪表盘的房间筛选。",Critical:"关键设备","Critical: All on/off, scenes and groups leave it alone":"关键设备：全部开关、场景和分组都不碰它","Critical: never switched by All on / All off, scenes or groups":"关键设备：全部开关、场景、分组都不会切换它","Default 3000 K":"默认 3000 K","LED colour":"灯泡颜色","Colour (hex, optional)":"颜色（hex，可选）","Or a colour (a tinted bulb or shade)":"或指定颜色（彩色灯泡或灯罩）","Colour temperature":"色温","Warmth (K) — 2200 candle-warm · 6500 daylight":"色温 (K) — 2200 烛光暖 · 6500 日光白","is a plain switch":"是普通开关","(a plain switch)":"（普通开关）",Enter:"回车",Escape:"Esc",Backspace:"退格",Arrow:"方向键",ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→","Page Up · Page Down":"Page Up · Page Down",PageUp:"PageUp",PageDown:"PageDown","Shift+":"Shift+","Ctrl+":"Ctrl+",Alt:"Alt",Space:"空格","Undo (⌘Z)":"撤销（⌘Z）","Redo (⇧⌘Z)":"重做（⇧⌘Z）","New room":"新房间","New light":"新灯","New scene":"新场景","New link":"新链接",Rooms:"房间",Furniture:"家具",Devices:"设备",Lights:"灯",Scenes:"场景",Floors:"楼层",Floor:"楼层","Ground floor":"一层",Basement:"地下室","First floor":"二层","Second floor":"三层","Third floor":"四层","Fourth floor":"五层","Fifth floor":"六层","Floor above":"上一层","Floor above · below":"上层 · 下层","On floor":"位于楼层",Building:"楼栋","Add a floor":"加一层","Remove this floor":"删除这一层",Below:"下面","below.":"下面。",Arrangement:"排布",Arrange:"整理",Moves:"移动","Scan a room":"扫描一个房间","Take a photo":"拍张照","Add from gallery":"从相册添加","Upload & build plan":"上传并生成户型","How to shoot":"怎么拍","15–25 photos is plenty.":"15–25 张就够了。","Stand in each corner and shoot toward the opposite corner.":"站在每个角落，朝对角拍。","Walk along each wall, a photo every metre, each overlapping the last by half.":"沿着每面墙走，每米拍一张，每张和上一张重叠一半。","Use the normal 1× lens, landscape, lights on.":"用普通 1× 镜头，横拍，开着灯。","No photos yet":"还没有照片","Recent scans":"最近的扫描","Review in editor":"在编辑器里看","Scan proposal":"扫描提案","Queuing the scan…":"扫描排队中…","Could not load the scan proposal: ":"读不出扫描提案：","Only a Home Assistant admin can upload scans.":"只有 Home Assistant 管理员才能上传扫描。","Open this page from Home Assistant to upload.":"从 Home Assistant 打开这个页面才能上传。",photo:"张照片",photos:"张照片"," m · seen in ":" 米 · 在 "," photo":" 张照片里看到","Automatic (now ":"自动（当前 ","Connected to":"已连接到","Paired with":"已配对","Matched what it can do: ":"匹配到它能做的：","Matched: an on/off switch":"匹配到：普通开关",device:"个设备",devices:"个设备","devices from ":"个设备，来自 ","devices in your account":"你账号里的设备","devices · sent ":"个设备 · 已发送 ",connected:"已连接",disconnected:"未连接",copied:"已复制",copy:"复制","removed · ":"已移除 · "," brings it back":" 把它带回来",added:"已添加","is empty":" 是空的",rules:"规则",Rules:"规则","Started from ":"起始于 "," · started ":" · 开始于 ","waiting ":"等待 "," s":" 秒",found:"已找到","not found now":"现在没找到","linked to real devices":"连到真实设备",room:"房间",rooms:"房间",floors:"楼层",lights:"盏灯",ACs:"台空调","Move around · zoom":"环视 · 缩放","Whole floor · zoom in / out":"整层 · 放大/缩小","Reset view":"重置视角",Widget:"小组件",Kiosk:"看板模式","The controls open on it and come back to it after 2 minutes without a touch.":"控件会打开它，2 分钟没人碰就回到它。","Touch and hold a light for brightness and colour":"按住灯可以调亮度和颜色","No devices in this room yet":"这个房间还没有设备","Switch and dim lights, set air conditioners, run scenes":"开关调光灯、设置空调、运行场景",Connections:"连接",Connect:"连接",Disconnect:"断开","Open Connections":"打开连接",Connected:"已连接","Not connected":"未连接","Signing in…":"登录中…","Signed in":"已登录","Sign out":"退出登录",Server:"服务器",Address:"地址","Client ID":"Client ID","Client secret":"Client secret",Username:"用户名",Password:"密码",Token:"令牌","Home Assistant":"Home Assistant","Philips Hue":"Philips Hue","Apple Home":"Apple 家庭","Smart Life":"Smart Life",Tuya:"涂鸦",Local:"本地","Local address":"本地地址","e.g. 10.0.0.20":"例如 10.0.0.20","e.g. aB12cD3":"例如 aB12cD3","2-digit":"两位",Search:"搜索",Filter:"筛选",Refresh:"刷新",Test:"测试","Looks good":"没问题","Try again":"重试","Test connection":"测试连接","How to connect":"怎么连接","Settings → Apps & Connectors → Advanced":"设置 → 应用与连接器 → 高级","off in":"后关闭",muted:"静音","No timer running":"没有计时器在跑",Full:"完整",Auto:"自动",Default:"默认",All:"全部","Whole home":"整个家",Switch:"开关",Door:"门",Window:"窗",Stairs:"楼梯",Furniture:"家具",AC:"空调",Home:"整个家","← Dashboard":"← 仪表盘","Add room":"加房间","Add lamp":"加灯","Add light":"加灯","Add switch":"加开关","Add outlet":"加插座","Add device":"加设备","Add air conditioner":"加空调","Add door":"加门","Add window":"加窗","Add stairs":"加楼梯","Add furniture":"加家具","Add opening":"加开口","Add scene":"加场景","Add ac":"加空调","Add to rooms":"加到房间","Add to lights":"加到灯","Add to air conditioners":"加到空调","Add to furniture":"加到家具","Add to doors & windows":"加到门窗","Add to scenes":"加到场景",tvStand:"电视柜",rug:"地毯",sofa:"沙发",coffeeTable:"茶几",armchair:"扶手椅",plant:"绿植",bed:"床",nightstand:"床头柜",dresser:"斗柜",wardrobe:"衣柜",desk:"书桌",bathtub:"浴缸",toilet:"马桶",vanity:"洗手台",kitchen:"厨房",sideboard:"餐边柜",diningSet:"餐桌椅",stairs:"楼梯",door:"门",open:"通道口",window:"窗",Orientation:"朝向",Building:"建筑","Default camera":"默认视角",Shortcuts:"快捷键","True north, ° (clockwise from the plan’s up)":"正北，°（从户型图上方顺时针）","Azimuth, °":"方位角，°","Elevation, °":"仰角，°","Automatic (now full)":"自动（当前是完整）","Automatic (now low power)":"自动（当前是低功耗）","Turns the sunlight: the 3D view follows Home Assistant’s sun (sun.sun) from this heading. The red N on the plan and on the 3D model’s base shows it.":"决定阳光方向：3D 视图按这个朝向跟随 Home Assistant 的太阳（sun.sun）。户型图和 3D 模型底座上那个红色的 N 就是它。","Walls facing the camera are cut away, so the azimuth decides which side of the home is open.":"朝向镜头的墙会被切掉，所以方位角决定你从哪一侧看进这个家。","Pick anything on the plan or in the list to edit it. “Save & apply” writes the plan to disk and reloads the menu bar panel. Coordinates are metres: x grows to the right (east), z grows downwards (south).":"在户型图或列表里点任何东西就能编辑。“保存并应用”会把户型写进磁盘并重载菜单栏面板。坐标单位是米：x 向右（东）增大，z 向下（南）增大。","Tap anything on the plan, or find it under Items, to edit it. “Save” keeps the plan on this iPhone and sends it to your paired computer. Coordinates are metres: x grows to the right (east), z grows downwards (south).":"在户型图上点任何东西，或者到“物件”里找它，就能编辑。“保存”会把户型留在这台 iPhone 上，并发给你配对的电脑。坐标单位是米：x 向右（东）增大，z 向下（南）增大。","Up to the floor above":"通向上一层","Real devices":"真实设备","Drag the empty plan · middle-drag · Space+drag":"拖空白户型图 · 中键拖动 · 空格+拖动","Right-drag":"右键拖动","Alt while dragging":"拖动时按住 Alt","Zoom in":"放大","Zoom out":"缩小","Turn it (15° steps; hold Alt: free)":"旋转（每步 15°；按住 Alt 自由转）","Turn it (sticks at 15° steps)":"旋转（按 15° 一档卡住）","Nudge 5 cm · 50 cm":"微调 5 厘米 · 50 厘米","No snapping":"不吸附","Floor above · below":"上一层 · 下一层","Deselect · remove":"取消选中 · 删除","Duplicate · turn 90° · turn 15°":"复制 · 转 90° · 转 15°","Let ChatGPT, Claude or any AI assistant see and run your home — through a private link that lives only as long as you want it to.":"让 ChatGPT、Claude 或任何 AI 助手看见并操控你的家——通过一条私密链接，你想让它活多久就活多久。","For photos of your rooms and edits to the 3D model, connect it as a connector (Claude, ChatGPT) instead — that needs more than opening links.":"想让你助手上传房间照片、改 3D 模型，请改用连接器方式接入（Claude、ChatGPT）——光开链接不够。","Make a new link; the current one stops working":"新建一条链接；当前这条会失效",Activity:"活动",Never:"从不"},Wy=[[/^(\d+)h(\d{2})$/,n=>`${n[1]}时${n[2]}分`],[/^(\d+)m$/,n=>`${n[1]}分`],[/^(\d+)s$/,n=>`${n[1]}秒`],[/^(\d+) h (\d+) min$/,n=>`${n[1]} 小时 ${n[2]} 分钟`],[/^(\d+) h$/,n=>`${n[1]} 小时`],[/^(\d+) min$/,n=>`${n[1]} 分钟`],[/^0 min$/,n=>"0 分钟"],[/^(.*) · off in (.+)$/,n=>`${n[1]} · ${hn(n[2])} 后关闭`],[/^(.*) · Room (.+)°$/,n=>`${n[1]} · 室温 ${n[2]}°`],[/^Room (.+)°$/,n=>`室温 ${n[1]}°`],[/^(.*) · Idle$/,n=>`${n[1]} · 待机`],[/^Turn (.+) off\?$/,n=>`要关掉${n[1]}吗？`],[/^“(.*)” switches it off (.+) after it comes on\.$/,n=>`“${n[1]}”会在亮起 ${hn(n[2])} 后关掉它。`],[/^Auto-off (.+) after it comes on$/,n=>`亮起 ${hn(n[1])} 后自动关闭`],[/^(.+) follows the picture$/,n=>`${n[1]} 跟随画面`],[/^(.+) is not in Home Assistant right now$/,n=>`${n[1]}现在不在 Home Assistant 里`],[/^(.+) is powered by (.+)$/,n=>`${n[1]} 的供电来自 ${n[2]}`],[/^Group · (.+) lamps$/,n=>`分组 · ${n[1]} 盏灯`],[/^(.+) · started (.+) \((.+)\)$/,n=>`${n[1]} · 开始于 ${n[2]==="low power"?"低功耗":n[2]==="full"?"完整":n[2]}（${n[3]}）`],[/^(.+) h (.+) min left$/,n=>`${n[1]} 小时 ${n[2]} 分`],[/^(.+) min left$/,n=>`${n[1]} 分钟`],[/^after (.+)$/,n=>`${hn(n[1])} 后`],[/^(.+) · input (.+)$/,n=>`${n[1]} · 输入 ${n[2]}`],[/^(.+) settings$/,n=>`${n[1]} 设置`],[/^(.+) power$/,n=>`${n[1]} 的电源`],[/^Remote: (.+)$/,n=>`遥控器：${n[1]}`],[/^Volume: (.+)$/,n=>`音量：${n[1]}`],[/^Mute: (.+)$/,n=>`静音：${n[1]}`],[/^Screen off: (.+)$/,n=>`关屏失败：${n[1]}`],[/^Graphics fallback: (.+)\. Refresh to try again\.$/,n=>`图形回退：${n[1]}。刷新页面重试。`],[/^top (.+) %$/,n=>`顶部 ${n[1]} %`],[/^(.+) s \+ sampling$/,n=>`${n[1]} 秒 + 采样`],[/^(\d+) of (\d+)$/,n=>`${n[1]} / ${n[2]}`],[/^(\d+) of (\d+) on$/,n=>`${n[1]} / ${n[2]} 亮着`],[/^· (\d+) of (\d+) on$/,n=>`· ${n[1]} / ${n[2]} 亮着`],[/^(.+) · (\d+) of (\d+) on$/,n=>`${n[1]} · ${n[2]} / ${n[3]} 亮着`],[/^(.+) lights$/,n=>`${n[1]} 的灯`],[/^lights on · AC (.+)°$/,n=>`盏灯亮着 · 空调 ${n[1]}°`],[/^(.+) rooms · floor (.+) of (.+)$/,n=>`${n[1]} 个房间 · 第 ${n[2]} 层，共 ${n[3]} 层`],[/^(.+) rooms copied from (.+)$/,n=>`${n[1]} 个房间，复制自 ${n[2]}`],[/^(.+) m · seen in (.+) photo/,n=>`${n[1]} 米 · 在 ${n[2]} 张照片里看到`],[/^(.+): (.+) devices · tap to switch, press and hold for brightness and colour$/,n=>`${n[1]}：${n[2]} 个设备 · 点一下开关，按住调亮度和颜色`],[/^(.+) photos$/,n=>`${n[1]} 张照片`],[/^(.+) m$/,n=>`${n[1]} 米`],[/^Undo \((.+)\)$/,n=>`撤销（${n[1]}）`],[/^Redo \((.+)\)$/,n=>`重做（${n[1]}）`],[/^Zoom in \((.+)\)$/,n=>`放大（${n[1]}）`],[/^Show the whole floor \((.+)\)$/,n=>`显示整层（${n[1]}）`],[/^Remove (.+)$/,n=>`移除${hn(n[1])}`],[/^(\d+) connected$/,n=>`${n[1]} 个已连接`],[/^(\d+) rooms$/,n=>`${n[1]} 个房间`],[/^(\d+) rules$/,n=>`${n[1]} 条规则`],[/^(\d+) floors$/,n=>`${n[1]} 层`],[/^(\d+) hours?$/,n=>`${n[1]} 小时`],[/^(\d+) mins?$/,n=>`${n[1]} 分钟`],[/^(.+) rooms · (.+) lights · (.+) ACs ·$/,n=>`${n[1]} 个房间 · ${n[2]} 盏灯 · ${n[3]} 台空调 ·`],[/^(.+) linked to real devices$/,n=>`${n[1]} 个连到真实设备`],[/^Takes its (\d+) rooms with their lamps, ACs, furniture, doors and windows\.$/,n=>`带上它的 ${n[1]} 个房间，以及房间里的灯、空调、家具、门窗。`],[/^This device's graphics chip: (.+)\. Low power draws at normal resolution without the glow effect and lamp shadows \(the sun still casts them\)\. Stored on this device only\.$/,n=>`这台设备的显卡：${n[1]}。低功耗用普通分辨率绘制，没有辉光和灯光阴影（太阳依然会投影）。只保存在这台设备上。`],[/^(Heat|Cool|Dry|Fan|Auto) · (.+)° inside$/,n=>`${hn(n[1])} · 室内 ${n[2]}°`]];function hn(n){if(typeof n!="string"||!n)return n;const e=id[n];if(e!==void 0)return e;const t=n.trim();if(!t)return n;const i=n.slice(0,n.length-n.trimStart().length),s=n.slice(n.trimEnd().length),o=id[t];if(o!==void 0)return i+o+s;for(const[l,r]of Wy){const a=l.exec(t);if(a)return i+r(a)+s}return n}let sd=!1;function $y(){if(sd||typeof Node>"u")return;sd=!0;const n=s=>typeof s=="string"?hn(s):s,e=Object.getOwnPropertyDescriptor(Node.prototype,"textContent");e&&e.set&&Object.defineProperty(Node.prototype,"textContent",{configurable:!0,get:e.get,set(s){e.set.call(this,n(s))}});for(const s of[globalThis.Element?.prototype,globalThis.DocumentFragment?.prototype,globalThis.Node?.prototype])if(s)for(const o of["append","prepend","replaceChildren"]){const l=s[o];typeof l=="function"&&Object.defineProperty(s,o,{configurable:!0,writable:!0,value:function(...r){return l.apply(this,r.map(n))}})}const t=globalThis.Element?.prototype,i=t&&t.setAttribute;typeof i=="function"&&Object.defineProperty(t,"setAttribute",{configurable:!0,writable:!0,value:function(s,o){return i.call(this,s,Qf.has(s)?n(o):o)}})}$y();const Tl=n=>n==null?[]:Array.isArray(n)?n:[n],Al=n=>n.split(".")[1]||"",Xy=n=>!!n&&!["off","unavailable","unknown","standby"].includes(n.state),qy={s:1,sec:1,min:60,h:3600};function od(n){if(n==null)return null;if(typeof n=="number")return n;if(typeof n=="string"){if(n.includes("{"))return null;const e=n.split(":").map(Number);return e.some(t=>!Number.isFinite(t))?null:e.length===3?e[0]*3600+e[1]*60+e[2]:e.length===2?e[0]*3600+e[1]*60:e[0]}if(typeof n=="object"){const e=t=>Number(n[t])||0;return e("days")*86400+e("hours")*3600+e("minutes")*60+e("seconds")+e("milliseconds")/1e3}return null}async function jy(n){const e=An(),t=new Map;if(!e?.states)return t;const i=e.states,s=e.entities||{},o=new Map;for(const[p,m]of Object.entries(s))m?.device_id&&o.set(m.device_id,[...o.get(m.device_id)||[],p]);const l=p=>s[p]?.device_id?o.get(s[p].device_id)||[]:[],r=p=>s[p]?.translation_key,a=new Map,h=Object.keys(i).filter(p=>p.startsWith("automation.")),c=await Promise.all(h.map(p=>e.callWS?.({type:"automation/config",entity_id:p}).then(m=>[p,m?.config],()=>[p,null])));let u=null;if(c.some(([,p])=>p&&JSON.stringify(p).includes('"device_id"')))try{u=new Map((await e.callWS({type:"config/entity_registry/list"})).map(p=>[p.id,p.entity_id]))}catch{u=new Map}const f=p=>typeof p!="string"?null:p.includes(".")?p:u?.get(p)||null,g=p=>Tl(p).map(f).filter(Boolean),v=(p,m)=>{const w=p.action??p.service;return typeof w=="string"&&/\.turn_off$/.test(w)?[...g(p.target?.entity_id),...g(p.entity_id),...g(p.data?.entity_id)].includes(m):p.type==="turn_off"&&f(p.entity_id)===m};for(const[p,m]of c){if(!m)continue;const w=Tl(m.actions??m.action).filter(x=>x&&x.enabled!==!1);for(const x of Tl(m.triggers??m.trigger)){if(!x||x.enabled===!1)continue;const C=x.trigger??x.platform;if(C==="state"&&String(x.to)==="on"||C==="device"&&x.type==="turned_on")for(const D of g(x.entity_id)){const O=w.findIndex(y=>v(y,D));if(O<0)continue;const Q=od(x.for);let _=null;if(Q)_={mode:"for",delay:Q};else{const y=w.slice(0,O).filter(E=>E.delay!=null).reduce((E,F)=>E+(od(F.delay)??NaN),0);y>0&&(_={mode:"delay",delay:y})}_&&a.set(D,[...a.get(D)||[],{..._,automation:p,name:i[p]?.attributes?.friendly_name||m.alias||p}])}}}for(const p of n.lights){const m=p.link?.service==="homeassistant"?p.link.id:null;if(!m)continue;const w=l(m),x=Al(m),C=(y,E)=>w.find(F=>r(F)===y)||(i[E]?E:null),I={entity:m,autos:a.get(m)||[]},D=C("auto_off_at",`sensor.${x}_auto_off_at`);D&&(I.tplink={at:D,enabled:C("auto_off_enabled",`switch.${x}_auto_off_enabled`),minutes:C("auto_off_minutes",`number.${x}_turn_off_in`)});const O=w.filter(y=>y.startsWith("number.")&&/timer|countdown/i.test(`${y} ${s[y]?.name||""}`)),Q=(y,E)=>{let F=0;for(;F<y.length&&y[F]===E[F];)F++;return F},_=O.sort((y,E)=>Q(Al(E),x)-Q(Al(y),x))[0];_&&(I.countdown=_),(I.tplink||I.countdown||I.autos.length)&&t.set(p.id,I)}return t}function Yy(n,e,t=Date.now(),i=new Map){const s=e[n.entity];if(!Xy(s))return null;const o=[];if(n.tplink&&(!n.tplink.enabled||e[n.tplink.enabled]?.state==="on")){const a=Date.parse(e[n.tplink.at]?.state),h=Number(e[n.tplink.minutes]?.state);a>t&&o.push({ends:a,total:Number.isFinite(h)&&h>0?h*60:0,how:"Auto-off"})}if(n.countdown){const a=e[n.countdown],h=Number(a?.state)*(qy[a?.attributes?.unit_of_measurement]||1);if(h>0){const c=Date.parse(a.last_updated)+h*1e3,u=i.get(n.countdown),d=u&&u.since===s.last_changed?Math.max(u.total,h):h;i.set(n.countdown,{since:s.last_changed,total:d}),c>t&&o.push({ends:c,total:d,how:"Timer"})}}for(const a of n.autos){const h=e[a.automation];if(!h||h.state!=="on")continue;let c=null;if(a.mode==="for")c=Date.parse(s.last_changed)+a.delay*1e3;else if(h.attributes?.current>0){const u=Date.parse(h.attributes.last_triggered);u>=Date.parse(s.last_changed)-1e4&&(c=u+a.delay*1e3)}c>t&&o.push({ends:c,total:a.delay,how:a.name})}if(!o.length)return null;const l=o.sort((a,h)=>a.ends-h.ends)[0],r=(l.ends-t)/1e3;return{left:r,total:Math.max(l.total,r),how:l.how}}function Zy(n){return n=Math.max(0,Math.ceil(n)),n>=3600?hn(`${Math.floor(n/3600)}h${String(Math.floor(n%3600/60)).padStart(2,"0")}`):n>=60?hn(`${Math.ceil(n/60)}m`):hn(`${n}s`)}function Ky(n){return n=Math.max(0,Math.ceil(n)),n<60?hn(`${n}s`):hn(`${Math.ceil(n/60)}m`)}function Jy(n){n=Math.max(0,Math.ceil(n));const e=Math.floor(n/3600),t=Math.floor(n%3600/60),i=n%60,s=o=>String(o).padStart(2,"0");return e?`${e}:${s(t)}:${s(i)}`:`${t}:${s(i)}`}function Cl(n){const e=Math.floor(n/3600),t=Math.round(n%3600/60);return hn([e?`${e} h`:"",t?`${t} min`:""].filter(Boolean).join(" ")||"0 min")}function Qy(n,{sources:e,tick:t},{interval:i=1e3}={}){let s=new Map;const o=new Map;let l=!1;const r=async()=>{try{s=await jy(n)}catch{s=new Map}l||e?.(s)};r();const a=setInterval(r,600*1e3),h=setInterval(()=>{const c=An()?.states;if(!c||!s.size)return;const u=new Map;for(const[d,f]of s){const g=Yy(f,c,Date.now(),o);g&&u.set(d,g)}t?.(u)},i);return()=>{l=!0,clearInterval(h),clearInterval(a)}}const Zr=128,e2=.024;function t2(){const n=document.createElement("canvas");n.width=n.height=Zr;const e=n.getContext("2d"),t=new Mo(n);t.colorSpace=nn;const i=new ya(new tr({map:t,transparent:!0,depthTest:!1,depthWrite:!1,sizeAttenuation:!1}));i.scale.setScalar(e2),i.renderOrder=11,i.visible=!1;let s="";function o(l){const r=Math.max(0,Math.min(1,l.left/(l.total||l.left||1))),a=Ky(l.left),h=l.left<60,c=`${a}|${Math.round(r*240)}|${h}`;if(c===s)return!1;s=c;const u=Zr/2;return e.clearRect(0,0,Zr,Zr),e.beginPath(),e.arc(u,u,60,0,Math.PI*2),e.fillStyle="rgba(12, 16, 24, 0.82)",e.fill(),e.lineWidth=9,e.lineCap="round",e.beginPath(),e.arc(u,u,50,0,Math.PI*2),e.strokeStyle="rgba(255, 255, 255, 0.16)",e.stroke(),e.beginPath(),e.arc(u,u,50,-Math.PI/2,-Math.PI/2+Math.PI*2*r),e.strokeStyle=h?"#ff8a5c":"#ffc24d",e.stroke(),e.fillStyle="#fff",e.textAlign="center",e.textBaseline="middle",e.font=`700 ${a.length>4?24:a.length>3?30:36}px system-ui, sans-serif`,e.fillText(a,u,u-6),e.font="600 17px system-ui, sans-serif",e.globalAlpha=.7,e.fillText(hn("off in"),u,u+24),e.globalAlpha=1,t.needsUpdate=!0,!0}return{sprite:i,set:o}}const Fo=[[2200,new Xe("#ff9438")],[3e3,new Xe("#ffbd7a")],[4200,new Xe("#ffe2c2")],[6500,new Xe("#dfe9ff")]];function n2(n,e=new Xe){const t=Math.min(6500,Math.max(2200,n));for(let i=0;i<Fo.length-1;i++){const[s,o]=Fo[i],[l,r]=Fo[i+1];if(t<=l)return e.copy(o).lerp(r,(t-s)/(l-s))}return e.copy(Fo[Fo.length-1][1])}function la(n,e=new Xe){return n.color?e.set(n.color):n2(n.temp,e)}const Hi="#23262e";function En(){return new Mi({color:"#8d8f96",roughness:.6,emissive:"#000000",emissiveIntensity:1})}function Rl(n,e){const t=new Wf(16777215,0,0,1.2,.75,2);return t.position.set(0,e,0),t.target.position.set(0,e-1,0),t.castShadow=!0,t.shadow.mapSize.set(1024,1024),t.shadow.camera.near=.15,t.shadow.camera.far=9,t.shadow.bias=-6e-4,t.shadow.normalBias=.03,t.shadow.radius=5,t.userData.max=n,t.userData.canShadow=!0,t}function ko(n,e,{shadow:t=!0,distance:i=0,x:s=0,z:o=0}={}){const l=new Ua(16777215,0,i,2);return l.position.set(s,e,o),t&&(l.castShadow=!0,l.shadow.mapSize.set(512,512),l.shadow.camera.near=.08,l.shadow.camera.far=9,l.shadow.bias=-.003,l.shadow.normalBias=.03,l.shadow.radius=4),l.userData.max=n,l.userData.canShadow=l.castShadow,l}const i2={ceiling(n,e){const t=n.y??e-.14;return{parts:[Be(en(.012,.012,e-t-.05,ot(Hi),8),0,t+.05,0)],glow:[Be(en(.27,.27,.055,En(),40),0,t,0)],lights:[Rl(n.intensity??20,t-.02)],hit:[.75,.5,.75,t]}},pendant(n,e){const t=n.y??1.8,i=new ft(new Is(.17,32,20),En());return i.position.set(0,t,0),{parts:[Be(en(.006,.006,e-t-.15,ot(Hi),6),0,t+.15,0),Be(en(.04,.05,.05,ot(Hi,{rough:.4,metal:.6}),16),0,t+.14,0)],glow:[i],lights:[Rl(n.intensity??9,t-.05)],hit:[.6,.7,.6,t]}},spots(n,e){const t=n.y??e-.16,i=[-.32,0,.32].map(s=>Be(en(.055,.045,.1,En(),20),s,t-.05,0));return{parts:[Be(dt(.95,.03,.05,ot(Hi,{rough:.5}),{r:.01}),0,t+.05,0)],glow:i,lights:[Rl(n.intensity??20,t-.08)],hit:[1.1,.45,.5,t]}},floor(n){const e=en(.14,.19,.3,En(),32);return{parts:[Be(en(.15,.16,.025,ot(Hi,{rough:.4,metal:.5})),0,0,0),Be(en(.011,.011,1.3,ot(Hi,{rough:.4,metal:.5}),8),0,.02,0)],glow:[Be(e,0,1.28,0)],lights:[ko(n.intensity??3.4,1.46)],hit:[.6,1.7,.6,.85]}},table(n){const e=n.y??.5;return{parts:[Be(en(.065,.075,.02,ot(Hi,{rough:.4,metal:.5})),0,e,0),Be(en(.01,.01,.18,ot(Hi,{rough:.4,metal:.5}),8),0,e+.02,0)],glow:[Be(en(.085,.125,.17,En(),28),0,e+.18,0)],lights:[ko(n.intensity??1.5,e+.3)],hit:[.5,.6,.5,e+.2]}},strip(n){const e=n.y??1,t=n.length??1,i=Math.max(1,Math.round(t/1)),s=[];for(let o=0;o<i;o++){const l=-t/2+t/i*(o+.5);s.push(ko((n.intensity??1.6)/i,e,{shadow:!1,distance:3.2,x:l,z:.05}))}return{parts:[],glow:[Be(dt(t,.022,.022,En(),{r:.008}),0,e-.011,0)],lights:s,hit:[t+.2,.4,.4,e]}},switch(n){const e=n.y??1.2;return{parts:[Be(dt(.085,.125,.012,ot("#ecebe6",{rough:.5}),{r:.006}),0,e-.0625,.11)],glow:[Be(dt(.032,.062,.014,En(),{r:.004}),0,e-.031,.12)],lights:[],hit:[.32,.34,.32,e]}},outlet(n){const e=n.y??.3,t=ot("#3a3d44",{rough:.6});return{parts:[Be(dt(.075,.12,.012,ot("#ecebe6",{rough:.5}),{r:.006}),0,e-.06,.11),Be(dt(.03,.028,.004,t,{r:.003}),0,e+.014,.118),Be(dt(.03,.028,.004,t,{r:.003}),0,e-.042,.118)],glow:[Be(dt(.012,.012,.006,En(),{r:.002}),.026,e+.042,.12)],lights:[],hit:[.3,.32,.3,e]}},ceilingFan(n,e){const t=n.y??e-.42,i=ot("#9aa0a8",{rough:.35,metal:.7}),s=new Pt;for(let o=0;o<4;o++){const l=Be(dt(.62,.012,.13,ot("#d8d4cc",{rough:.7}),{r:.01}),.42,0,0),r=new Pt;r.add(l),r.rotation.y=o*Math.PI/2,s.add(r)}return s.position.y=t+.08,{parts:[Be(en(.012,.012,e-t-.12,i,8),0,t+.12,0),Be(en(.11,.13,.1,i,24),0,t+.04,0),s],glow:n.hasLight===!1?[]:[Be(new ft(new Is(.1,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),En()),0,t+.04,0)],lights:n.hasLight===!1?[]:[ko(n.intensity??6,t-.1)],spin:s,hit:[1.2,.5,1.2,t+.05]}},floorFan(n){const e=n.y??0,t=e+.2,i=.16,s=ot("#1c1e22",{rough:.55}),o=ot("#2c3036",{rough:.45,metal:.3}),l=(v,p,m,w,x)=>{const C=new ft(v,p);return C.position.set(m,w,x),C},r=(v,p,m,w=o)=>l(new gi(v,p,6,48),w,0,t,m),a=l(new yn(i,i,.11,48,1,!0),s,0,t,0);a.rotation.x=Math.PI/2,a.material=s.clone(),a.material.side=Jt;const h=v=>Array.from({length:8},(p,m)=>{const w=l(new yn(.0025,.0025,i*2-.01,4),o,0,t,v);return w.rotation.z=m*Math.PI/8,w}),c=l(new yn(.065,.075,.07,28),s,0,t,-.085);c.rotation.x=Math.PI/2;const u=l(new yn(.035,.035,.008,24),ot("#3a3e46",{rough:.4,metal:.4}),0,t,.06);u.rotation.x=Math.PI/2;const d=new Pt;for(let v=0;v<3;v++){const p=new Pt;p.add(Be(dt(.12,.075,.006,ot("#2a2d33",{rough:.5}),{r:.003}),.075,-.0375,0)),p.rotation.z=v*Math.PI*2/3,d.add(p)}d.position.set(0,t,.012);const f=v=>Be(dt(.022,t-e+.01,.035,s,{r:.008}),v,e+.02,0),g=v=>{const p=l(new yn(.026,.026,.02,20),o,v,t,0);return p.rotation.z=Math.PI/2,p};return{parts:[Be(dt(.38,.035,.2,s,{r:.016}),0,e,-.01),Be(en(.022,.022,.014,o,20),.12,e+.035,.05),f(-i-.014),f(i+.014),g(-i-.03),g(i+.03),a,c,u,d,r(i,.008,.055),r(.12,.003,.055),r(.085,.003,.055),r(.05,.003,.055),...h(.055),r(i,.008,-.055),r(.11,.003,-.055),...h(-.055)],glow:[],lights:[],spin:d,spinAxis:"z",hit:[.45,.45,.35,t]}},fan(n){const e=ot(Hi,{rough:.5,metal:.3}),t=new Pt;for(let i=0;i<3;i++){const s=new Pt;s.add(Be(dt(.16,.06,.01,ot("#cfd4da",{rough:.5})),.09,-.03,0)),s.rotation.z=i*Math.PI*2/3,t.add(s)}return t.position.set(0,1.05,.08),{parts:[Be(en(.16,.18,.03,e,24),0,0,0),Be(en(.015,.015,.97,e,8),0,.03,0),Be(en(.07,.07,.12,e,20),0,1,0),Be(new ft(new gi(.2,.008,6,40),e),0,1.05,.09),t],glow:[Be(dt(.02,.02,.01,En()),0,.98,.07)],lights:[],spin:t,spinAxis:"z",hit:[.6,1.3,.6,.65]}},tv(n){const e=n.y??.95,t=n.length??1.25,i=new Mi({color:"#0b0d12",roughness:.3,emissive:"#000000",emissiveIntensity:1});return{parts:[Be(dt(t+.03,t*.58,.04,ot("#15171c",{rough:.4}),{r:.01}),0,e-t*.29,0),...n.surface?[Be(dt(.3,.02,.18,ot("#15171c",{rough:.4}),{r:.006}),0,e-t*.29-.03,.02),Be(dt(.06,.03,.03,ot("#15171c",{rough:.4})),0,e-t*.29-.03,0)]:[]],glow:[Be(dt(t,t*.55,.01,i,{r:.004}),0,e-t*.275,.022)],glowScale:.3,lights:[ko(n.intensity??1.2,e,{shadow:!1,distance:3,z:.4})],hit:[t+.2,t*.65,.4,e]}},soundbar(n){const e=n.y??.55,t=n.length??1.2;return{parts:[Be(dt(t,.065,.12,ot("#16181d",{rough:.55}),{r:.025}),0,e-.0325,0),Be(dt(t-.04,.045,.004,ot("#23262d",{rough:.9}),{r:.01}),0,e-.022,.061)],glow:[Be(dt(.05,.008,.004,En(),{r:.002}),t*.3,e-.014,.064)],lights:[],hit:[t+.2,.35,.4,e+.03]}},speaker(n){const e=n.y??.9,t=ot("#1a1c21",{rough:.6});return{parts:[...n.surface?[]:[Be(en(.11,.12,.02,t,20),0,0,0),Be(en(.012,.012,e-.1,t,8),0,.02,0)],Be(dt(.14,.2,.13,t,{r:.015}),0,e-.1,0),Be(en(.045,.045,.006,ot("#4a4f5a",{rough:.8}),24).rotateX(Math.PI/2),0,e-.03,.066),Be(en(.018,.018,.006,ot("#5a606c",{rough:.5}),16).rotateX(Math.PI/2),0,e+.045,.066)],glow:[Be(dt(.012,.012,.004,En()),.045,e+.08,.066)],lights:[],hit:[.4,e+.3,.4,(e+.3)/2]}},washer(n){return rd(n,"#9cc8ff")},fridge(){const n=ot("#c5c9d0",{rough:.35,metal:.5}),e=ot("#70747c",{metal:.7,rough:.3});return{parts:[Be(dt(.7,1.92,.68,n,{r:.025}),0,0,0),Be(dt(.66,.008,.005,ot("#7c8088"),{r:0}),0,1.25,.34),Be(dt(.02,.5,.03,e,{r:.008}),-.26,1.34,.35),Be(dt(.02,.4,.03,e,{r:.008}),-.26,.76,.35)],glow:[Be(dt(.06,.02,.006,En(),{r:.003}),.2,1.55,.343)],lights:[],hit:[.85,2,.85,.96]}},dryer(n){return rd(n,"#ffc48a")},presence(n){const e=n.y??1;return{parts:[Be(dt(.07,.05,.025,ot("#e9ebee",{rough:.5}),{r:.008}),0,e-.025,0)],glow:[Be(dt(.012,.012,.004,En(),{r:.002}),.02,e+.008,.014)],lights:[],hit:[.35,.35,.35,e]}},bike(){const n=ot("#2b3038",{rough:.35,metal:.6}),e=ot("#15171b",{rough:.8}),t=ot("#aeb3bb",{rough:.3,metal:.8}),i=.33,s=.36,o=.57,l=(D,O,Q=.022,_=n)=>{const y=new V(0,D[0],D[1]),E=new V(0,O[0],O[1]),F=new ft(new yn(Q,Q,y.distanceTo(E),12),_);return F.position.copy(y).add(E).multiplyScalar(.5),F.quaternion.setFromUnitVectors(new V(0,1,0),E.clone().sub(y).normalize()),F},r=D=>{const O=[],Q=new ft(new gi(i,.03,10,48),e),_=new ft(new gi(i-.035,.011,8,48),t);for(const E of[Q,_])E.rotation.y=Math.PI/2,E.position.set(0,s,D),O.push(E);for(let E=0;E<8;E++){const F=new ft(new yn(.003,.003,(i-.04)*2,4),t);F.rotation.x=E*Math.PI/8,F.position.set(0,s,D),O.push(F)}const y=new ft(new yn(.03,.03,.1,16),t);return y.rotation.z=Math.PI/2,y.position.set(0,s,D),O.push(y),O},a=[.3,-.05],h=[.8,-.2],c=[.9,.4],u=[.7,.46],d=new ft(new yn(.075,.075,.07,24),ot("#3a3f48",{rough:.5,metal:.4}));d.rotation.z=Math.PI/2,d.position.set(0,s,-o);const f=new ft(new yn(.09,.09,.008,28),t);f.rotation.z=Math.PI/2,f.position.set(.05,a[0],a[1]);const g=l([a[0]+.16,a[1]+.03],[a[0]-.16,a[1]-.03],.012,t);g.position.x=.07;const v=Math.atan2(u[1]-a[1],u[0]-a[0]),p=[(a[0]+u[0])/2,(a[1]+u[1])/2],m=[Math.sin(v)*.06,-Math.cos(v)*.06],w=new ft(new Dn(.09,.4,.085),ot("#1d2026",{rough:.45}));w.rotation.x=v,w.position.set(0,p[0]+m[0]*.9,p[1]+m[1]*.9);const x=new ft(new Dn(.094,.16,.012),En());x.rotation.x=v,x.position.set(0,p[0]+m[0]*1.55,p[1]+m[1]*1.55);const C=Be(dt(.15,.05,.26,e,{r:.02}),0,.93,-.28),I=new ft(new yn(.014,.014,.62,12),e);return I.rotation.z=Math.PI/2,I.position.set(0,1.02,.34),{parts:[...r(-o),...r(o),d,f,g,w,C,I,l(a,u,.03),l(a,h,.024),l(h,c,.022),l(u,c,.03),l(a,[s,-o],.015),l([h[0]-.03,h[1]-.01],[s,-o],.014),l(u,[s,o],.018),l(h,[.93,-.25],.014,t),l(c,[1.02,.34],.016)],glow:[x],lights:[],hit:[.7,1.1,1.85,.55]}},appliance(n){const e=n.length??.4,t=n.y??0;return{parts:[Be(dt(e,e,e,ot("#c9ccd2",{rough:.6}),{r:.03}),0,t,0)],glow:[Be(dt(.03,.03,.006,En()),e*.3,t+e*.8,e/2+.003)],lights:[],hit:[e+.2,e+.2,e+.2,t+e/2]}}};function rd(n,e){const o=ot("#eef0f2",{rough:.45}),l=ot("#b9bec7",{rough:.25,metal:.8}),r=ot("#2a2e36",{rough:.5}),a=new Pt,h=new Mi({color:"#1b2230",roughness:.15,emissive:e,emissiveIntensity:0}),c=Be(new ft(new nr(.14,32),h),0,.4,.6/2+.01);for(let d=0;d<3;d++){const f=Be(dt(.025,.1,.01,ot("#c9ced6",{rough:.4}),{r:.004}),0,.03,.006),g=new Pt;g.add(f),g.rotation.z=d*Math.PI*2/3,a.add(g)}a.position.set(0,.4,.6/2+.012);const u=new ft(new gi(.17,.022,10,40),l);return u.position.set(0,.4,.6/2+.012),{parts:[Be(dt(.6,.85,.6,o,{r:.03}),0,0,0),Be(dt(.6-.04,.1,.01,r,{r:.006}),0,.85-.13,.6/2+.002),Be(en(.03,.03,.02,l,20).rotateX(Math.PI/2),.6*.3,.85-.08,.6/2+.012),u,a],glow:[c,Be(dt(.03,.012,.006,En(),{r:.002}),-.6*.32,.85-.086,.6/2+.01)],lights:[],spin:a,spinAxis:"z",hit:[.6+.15,.85+.1,.6+.15,.85/2]}}let zo=null;function s2(){if(zo)return zo;const n=document.createElement("canvas");n.width=n.height=128;const e=n.getContext("2d");return e.strokeStyle="#ffffff",e.lineWidth=10,e.beginPath(),e.arc(64,64,50,0,Math.PI*2),e.stroke(),e.globalAlpha=.35,e.lineWidth=22,e.beginPath(),e.arc(64,64,50,0,Math.PI*2),e.stroke(),zo=new Mo(n),zo.userData.shared=!0,zo}const ad=new Xe,ld={switch:.14,outlet:.14};class o2{constructor(e,t){this.cfg=e,this.id=e.id;const i=i2[e.type](e,t);this.group=new Pt,this.group.position.set(e.pos[0],0,e.pos[1]),this.group.rotation.y=ji.degToRad(e.rot||0),this.model=new Pt,this.pivotY=i.hit[3],this.model.position.y=this.pivotY;for(const a of[...i.parts,...i.glow])a.position.y-=this.pivotY,a.castShadow=!1,a.receiveShadow=!1,this.model.add(a);this.group.add(this.model),this.glow=i.glow.map(a=>a.material),this.model.userData.anim=!0,i.spin&&(i.spin.userData.anim=!0);for(const a of this.glow)a.userData.live=!0;this.lights=i.lights,this.spin=i.spin||null,this.spinOn=e.fanString!=="off",this.lightOn=!(e.type==="ceilingFan"&&e.lightString==="off"),this.glowScale=i.glowScale??1,this.spinAxis=i.spinAxis||"y",this.flash=0,this.ring=new ya(new tr({map:s2(),color:"#59a8ff",transparent:!0,opacity:0,depthTest:!1})),this.ring.renderOrder=10,this.ring.visible=!1,this.ring.position.set(0,i.hit[3],ld[e.type]??0),this.badgeAt=[i.hit[3]+i.hit[1]/2+.12,ld[e.type]??0],this.badge=null,this.timerLeft=0,this.group.add(this.ring);for(const a of this.lights)this.group.add(a),a.target&&this.group.add(a.target);const[s,o,l,r]=i.hit;this.hit=new ft(new Dn(s,o,l),new xi),this.hit.position.y=r,this.hit.visible=!1,this.hit.userData={kind:"light",id:e.id},this.group.add(this.hit),this.level=0,this.goal=0,this.color=new Xe("#ffbd7a"),this.goalColor=this.color.clone(),this.hover=0,this.hoverGoal=0,this.pulse=0,this.delay=0,this.write()}anchor(e){return e.set(0,this.pivotY+.25,0).applyMatrix4(this.group.matrixWorld)}apply(e,{instant:t=!1,delay:i=0}={}){const s=this.cfg.capabilities.includes("brightness");this.goal=e.on?s?e.brightness:1:0,la(e,this.goalColor),this.delay=i,t?(this.level=this.goal,this.color.copy(this.goalColor),this.write()):this.level<.01&&this.color.copy(this.goalColor)}bump(){this.pulse=1}setTimer(e){if(!e)return this.badge?.sprite.visible?(this.badge.sprite.visible=!1,!0):!1;this.badge||(this.badge=t2(),this.badge.sprite.position.set(0,this.badgeAt[0],this.badgeAt[1]),this.group.add(this.badge.sprite)),this.timerLeft=e.left;const t=!this.badge.sprite.visible;return this.badge.sprite.visible=!0,this.badge.set(e)||t}highlight(e=4){this.flash=e,this.ring.visible=!0}update(e){let t=!1;if(this.flash>0){this.flash=Math.max(0,this.flash-e);const i=this.flash,s=Math.min(1,i/.4);this.ring.material.opacity=s*(.55+.45*Math.sin(i*9)),this.ring.scale.setScalar(.55+.12*Math.sin(i*9)),i===0&&(this.ring.visible=!1),t=!0}return this.badge?.sprite.visible&&this.timerLeft<60?(this.timerClock=(this.timerClock||0)+e,this.badge.sprite.scale.setScalar(.024*(1+.08*Math.sin(this.timerClock*6))),t=!0):this.badge&&this.badge.sprite.scale.setScalar(.024),this.spin&&this.spinOn&&this.level>.02&&(this.spin.rotation[this.spinAxis]+=e*9*this.level,t=!0),this.step(e)||t}step(e){if(this.delay>0)return this.delay-=e,!0;const t=1-Math.exp(-e*(this.goal>this.level?7:5)),i=this.goal-this.level,s=this.hoverGoal-this.hover,o=Math.abs(this.color.r-this.goalColor.r)+Math.abs(this.color.g-this.goalColor.g)+Math.abs(this.color.b-this.goalColor.b);return Math.abs(i)>.002||Math.abs(s)>.004||o>.004||this.pulse>.004?(this.level+=i*t,this.hover+=s*(1-Math.exp(-e*14)),this.pulse*=Math.exp(-e*7),this.color.lerp(this.goalColor,1-Math.exp(-e*6)),this.write(),!0):this.level!==this.goal||this.hover!==this.hoverGoal||this.pulse!==0?(this.level=this.goal,this.hover=this.hoverGoal,this.pulse=0,this.color.copy(this.goalColor),this.write(),!0):!1}write(){const e=this.lightOn?Math.pow(this.level,1.5):0;for(const s of this.lights)s.intensity=s.userData.max*e,s.color.copy(this.color);const t=this.level>.001&&this.lightOn?(.8+1.7*Math.pow(this.level,.7))*this.glowScale:0;for(const s of this.glow)s.emissive.copy(this.color),s.emissiveIntensity=t+this.hover*.5,this.level<.001&&s.emissive.copy(ad.set("#5b6b93")),s.color.copy(ad.set("#8d8f96")).lerp(this.color,this.lightOn?Math.min(1,this.level*2):0);const i=1+this.hover*.14+Math.sin(this.pulse*Math.PI)*.22;this.model.scale.setScalar(i)}}const cd=new _i,Kr=new V;class ep extends oy{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],t=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],i=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(i),this.setAttribute("position",new Lt(e,3)),this.setAttribute("uv",new Lt(t,2))}applyMatrix4(e){const t=this.attributes.instanceStart,i=this.attributes.instanceEnd;return t!==void 0&&(t.applyMatrix4(e),i.applyMatrix4(e),t.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));const i=new uc(t,6,1);return this.setAttribute("instanceStart",new Ri(i,3,0)),this.setAttribute("instanceEnd",new Ri(i,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let t;e instanceof Float32Array?t=e:Array.isArray(e)&&(t=new Float32Array(e));const i=new uc(t,6,1);return this.setAttribute("instanceColorStart",new Ri(i,3,0)),this.setAttribute("instanceColorEnd",new Ri(i,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Jx(e.geometry)),this}fromLineSegments(e){const t=e.geometry;return this.setPositions(t.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _i);const e=this.attributes.instanceStart,t=this.attributes.instanceEnd;e!==void 0&&t!==void 0&&(this.boundingBox.setFromBufferAttribute(e),cd.setFromBufferAttribute(t),this.boundingBox.union(cd))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ar),this.boundingBox===null&&this.computeBoundingBox();const e=this.attributes.instanceStart,t=this.attributes.instanceEnd;if(e!==void 0&&t!==void 0){const i=this.boundingSphere.center;this.boundingBox.getCenter(i);let s=0;for(let o=0,l=e.count;o<l;o++)Kr.fromBufferAttribute(e,o),s=Math.max(s,i.distanceToSquared(Kr)),Kr.fromBufferAttribute(t,o),s=Math.max(s,i.distanceToSquared(Kr));this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(e){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(e)}}Pe.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new xe(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};qn.line={uniforms:Ps.merge([Pe.common,Pe.fog,Pe.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			float alpha = opacity;

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class tp extends Mn{constructor(e){super({type:"LineMaterial",uniforms:Ps.clone(qn.line.uniforms),vertexShader:qn.line.vertexShader,fragmentShader:qn.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?(this.defines.USE_ALPHA_TO_COVERAGE="",this.extensions.derivatives=!0):(delete this.defines.USE_ALPHA_TO_COVERAGE,this.extensions.derivatives=!1))}}const hd=new V,ud=new V,bn=new $t,Sn=new $t,wi=new $t,Ll=new V,Pl=new Zt,Tn=new ly,dd=new V,Jr=new _i,Qr=new ar,bi=new $t;let Ai,Rs;function fd(n,e,t){return bi.set(0,0,-e,1).applyMatrix4(n.projectionMatrix),bi.multiplyScalar(1/bi.w),bi.x=Rs/t.width,bi.y=Rs/t.height,bi.applyMatrix4(n.projectionMatrixInverse),bi.multiplyScalar(1/bi.w),Math.abs(Math.max(bi.x,bi.y))}function r2(n,e){const t=n.matrixWorld,i=n.geometry,s=i.attributes.instanceStart,o=i.attributes.instanceEnd,l=Math.min(i.instanceCount,s.count);for(let r=0,a=l;r<a;r++){Tn.start.fromBufferAttribute(s,r),Tn.end.fromBufferAttribute(o,r),Tn.applyMatrix4(t);const h=new V,c=new V;Ai.distanceSqToSegment(Tn.start,Tn.end,c,h),c.distanceTo(h)<Rs*.5&&e.push({point:c,pointOnLine:h,distance:Ai.origin.distanceTo(c),object:n,face:null,faceIndex:r,uv:null,uv1:null})}}function a2(n,e,t){const i=e.projectionMatrix,o=n.material.resolution,l=n.matrixWorld,r=n.geometry,a=r.attributes.instanceStart,h=r.attributes.instanceEnd,c=Math.min(r.instanceCount,a.count),u=-e.near;Ai.at(1,wi),wi.w=1,wi.applyMatrix4(e.matrixWorldInverse),wi.applyMatrix4(i),wi.multiplyScalar(1/wi.w),wi.x*=o.x/2,wi.y*=o.y/2,wi.z=0,Ll.copy(wi),Pl.multiplyMatrices(e.matrixWorldInverse,l);for(let d=0,f=c;d<f;d++){if(bn.fromBufferAttribute(a,d),Sn.fromBufferAttribute(h,d),bn.w=1,Sn.w=1,bn.applyMatrix4(Pl),Sn.applyMatrix4(Pl),bn.z>u&&Sn.z>u)continue;if(bn.z>u){const x=bn.z-Sn.z,C=(bn.z-u)/x;bn.lerp(Sn,C)}else if(Sn.z>u){const x=Sn.z-bn.z,C=(Sn.z-u)/x;Sn.lerp(bn,C)}bn.applyMatrix4(i),Sn.applyMatrix4(i),bn.multiplyScalar(1/bn.w),Sn.multiplyScalar(1/Sn.w),bn.x*=o.x/2,bn.y*=o.y/2,Sn.x*=o.x/2,Sn.y*=o.y/2,Tn.start.copy(bn),Tn.start.z=0,Tn.end.copy(Sn),Tn.end.z=0;const v=Tn.closestPointToPointParameter(Ll,!0);Tn.at(v,dd);const p=ji.lerp(bn.z,Sn.z,v),m=p>=-1&&p<=1,w=Ll.distanceTo(dd)<Rs*.5;if(m&&w){Tn.start.fromBufferAttribute(a,d),Tn.end.fromBufferAttribute(h,d),Tn.start.applyMatrix4(l),Tn.end.applyMatrix4(l);const x=new V,C=new V;Ai.distanceSqToSegment(Tn.start,Tn.end,C,x),t.push({point:C,pointOnLine:x,distance:Ai.origin.distanceTo(C),object:n,face:null,faceIndex:d,uv:null,uv1:null})}}}class l2 extends ft{constructor(e=new ep,t=new tp({color:Math.random()*16777215})){super(e,t),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const e=this.geometry,t=e.attributes.instanceStart,i=e.attributes.instanceEnd,s=new Float32Array(2*t.count);for(let l=0,r=0,a=t.count;l<a;l++,r+=2)hd.fromBufferAttribute(t,l),ud.fromBufferAttribute(i,l),s[r]=r===0?0:s[r-1],s[r+1]=s[r]+hd.distanceTo(ud);const o=new uc(s,2,1);return e.setAttribute("instanceDistanceStart",new Ri(o,1,0)),e.setAttribute("instanceDistanceEnd",new Ri(o,1,1)),this}raycast(e,t){const i=this.material.worldUnits,s=e.camera;s===null&&!i&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const o=e.params.Line2!==void 0&&e.params.Line2.threshold||0;Ai=e.ray;const l=this.matrixWorld,r=this.geometry,a=this.material;Rs=a.linewidth+o,r.boundingSphere===null&&r.computeBoundingSphere(),Qr.copy(r.boundingSphere).applyMatrix4(l);let h;if(i)h=Rs*.5;else{const u=Math.max(s.near,Qr.distanceToPoint(Ai.origin));h=fd(s,u,a.resolution)}if(Qr.radius+=h,Ai.intersectsSphere(Qr)===!1)return;r.boundingBox===null&&r.computeBoundingBox(),Jr.copy(r.boundingBox).applyMatrix4(l);let c;if(i)c=Rs*.5;else{const u=Math.max(s.near,Jr.distanceToPoint(Ai.origin));c=fd(s,u,a.resolution)}Jr.expandByScalar(c),Ai.intersectsBox(Jr)!==!1&&(i?r2(this,t):a2(this,s,t))}}const pd={cool:"制冷",heat:"制热",dry:"除湿",fan:"送风",auto:"自动"},Qn={cool:"#5db2ff",heat:"#ff8c3a",dry:"#62e0cf",fan:"#cfdcff",auto:"#9bd28a"},Dl={auto:.42,low:.26,medium:.42,high:.62,turbo:.9},c2={l1:12,l2:24,l3:38,l4:52,l5:66,off:38},np={north:0,south:Math.PI,west:Math.PI/2,east:-Math.PI/2},ea=72,h2=2.5,u2=.02;class d2{constructor(e){this.cfg=e,this.id=e.id,this.group=new Pt,this.group.position.set(e.pos[0],e.y,e.pos[1]),this.group.rotation.y=np[e.wall];const t=new Pt;t.position.z=.1+.105;const i=ot("#f3f4f6",{rough:.35});this.led=new Mi({color:"#30343c",emissive:"#000000",roughness:.4}),this.flap=dt(.8,.012,.075,ot("#e3e5e9",{rough:.35}),{r:.004}),this.flapPivot=new Pt,this.flapPivot.position.set(0,-.145,.03),this.flap.position.set(0,-.006,.0375),this.flapPivot.add(this.flap),t.add(Be(dt(.94,.29,.21,i,{r:.05}),0,-.145,0),Be(dt(.82,.03,.09,ot("#17191d",{rough:.6}),{r:.006}),0,-.16,.055),Be(dt(.9,.004,.006,ot("#c9ccd2"),{r:0}),0,.02,.105),Be(dt(.085,.022,.006,this.led,{r:.003}),.34,-.06,.105),this.flapPivot),t.traverse(o=>{o.isMesh&&(o.castShadow=!0,o.receiveShadow=!0)}),this.group.add(t),this.body=t,t.userData.anim=!0,this.flapPivot.userData.anim=!0,this.led.userData.live=!0,this.wash=new Ua(16777215,0,3.4,2),this.wash.position.set(0,-.5,.75),this.group.add(this.wash);const s=new ep;s.setPositions(new Float32Array(ea*6)),s.setColors(new Float32Array(ea*6)),this.flowPos=s.attributes.instanceStart.data,this.flowCol=s.attributes.instanceColorStart.data,this.flowPos.setUsage(Gh),this.flowCol.setUsage(Gh),this.flow=new l2(s,new tp({linewidth:2.4,vertexColors:!0,blending:ua,depthWrite:!1,transparent:!0,toneMapped:!1})),this.flow.frustumCulled=!1,this.flow.position.z=.1+.15,this.flow.position.y=-.17,this.floorY=u2-(e.y+this.flow.position.y),this.flow.visible=!1,this.flow.userData.anim=!0,this.group.add(this.flow),this.seeds=Array.from({length:ea},(o,l)=>({phase:l*.618034%1,u:l*.381966%1*2-1,speed:.8+l*.7548%1*.5,wobble:l*2.399%(Math.PI*2)})),this.hit=new ft(new Dn(1.2,.6,.6),new xi),this.hit.position.set(0,-.15,.25),this.hit.visible=!1,this.hit.userData={kind:"ac",id:e.id},this.group.add(this.hit),this.power=0,this.goal=0,this.color=new Xe(Qn.cool),this.goalColor=this.color.clone(),this.speed=Dl.auto,this.swing="swing",this.angle=38,this.clock=0,this.hover=0,this.hoverGoal=0}anchor(e){return e.set(0,.12,.2).applyMatrix4(this.group.matrixWorld)}apply(e,{instant:t=!1}={}){this.goal=e.on&&!e.idle?1:0,this.goalColor.set(Qn[e.mode]||Qn.cool),this.speed=Dl[e.fan]??Dl.auto,e.sleep&&(this.speed*=.6),this.swing=e.swing,t&&(this.power=this.goal,this.color.copy(this.goalColor))}update(e){this.power+=(this.goal-this.power)*(1-Math.exp(-e*3.5)),Math.abs(this.goal-this.power)<.002&&(this.power=this.goal),this.color.lerp(this.goalColor,1-Math.exp(-e*5)),this.hover+=(this.hoverGoal-this.hover)*(1-Math.exp(-e*14)),this.clock+=e;const t=this.swing==="swing"?38+Math.sin(this.clock*.9)*26:c2[this.swing]??38;this.angle+=(t-this.angle)*(1-Math.exp(-e*4)),this.flapPivot.rotation.x=ji.degToRad(this.angle*.9+10)*this.power,this.led.emissive.copy(this.color),this.led.emissiveIntensity=this.power*3,this.wash.color.copy(this.color),this.wash.intensity=this.power*1.4,this.body.scale.setScalar(1+this.hover*.06);const i=this.power>.004;return this.flow.visible=i,i&&this.writeFlow(),i||Math.abs(this.hoverGoal-this.hover)>.004||this.goal!==this.power}writeFlow(){const e=this.flowPos,t=this.flowCol,i=ji.degToRad(this.angle),s=Math.sin(i),o=Math.cos(i),{r:l,g:r,b:a}=this.color,h=(c,u,d,f)=>{const g=h2*u,v=.36+.5*u,p=Math.sin(this.clock*1.6+c.wobble+u*5)*.035*u,m=-s*g-.35*u*u,w=Math.max(0,this.floorY-m);d[f]=c.u*(v+w*.5)+p,d[f+1]=m+w,d[f+2]=o*g+w*.6};for(let c=0;c<ea;c++){const u=this.seeds[c],d=(u.phase+this.clock*this.speed*u.speed)%1,f=Math.max(0,d-.085);h(u,d,e.array,c*6),h(u,f,e.array,c*6+3);const g=Math.pow(Math.sin(Math.PI*d),.7)*this.power*1.25;t.array[c*6]=l*g,t.array[c*6+1]=r*g,t.array[c*6+2]=a*g,t.array[c*6+3]=l*g*.1,t.array[c*6+4]=r*g*.1,t.array[c*6+5]=a*g*.1}e.needsUpdate=!0,t.needsUpdate=!0}}class f2{constructor(e){this.cfg=e,this.id=e.id,this.group=new Pt,this.group.position.set(e.pos[0],e.y,e.pos[1]),this.group.rotation.y=np[e.wall],this.canvas=document.createElement("canvas"),this.canvas.width=128,this.canvas.height=160,this.tex=new Mo(this.canvas),this.tex.colorSpace=nn;const t=new Pt;t.position.z=.11,this.led=new Mi({color:"#30343c",emissive:"#000000",roughness:.4}),t.add(Be(dt(.11,.14,.022,ot("#f1f2f4",{rough:.4}),{r:.012}),0,-.07,0),Be(new ft(new ds(.084,.105),new xi({map:this.tex,toneMapped:!1})),0,.008,.0125),Be(dt(.06,.004,.004,this.led,{r:.001}),0,-.06,.012)),this.group.add(t),this.body=t,t.userData.anim=!0,this.led.userData.live=!0,t.traverse(i=>{i.material?.map===this.tex&&(i.material.userData.live=!0)}),this.wash=new Ua(16777215,0,1.2,2),this.wash.position.set(0,0,.3),this.group.add(this.wash),this.hit=new ft(new Dn(.45,.45,.4),new xi),this.hit.position.set(0,0,.2),this.hit.visible=!1,this.hit.userData={kind:"ac",id:e.id},this.group.add(this.hit),this.power=0,this.goal=0,this.color=new Xe(Qn.heat),this.hover=0,this.hoverGoal=0,this.shown=null,this.draw({on:!1,target:22,mode:"heat"})}anchor(e){return e.set(0,.1,.15).applyMatrix4(this.group.matrixWorld)}draw(e){const t=`${e.on}|${e.idle}|${e.mode}|${Math.round(e.target??0)}|${e.roomTemp==null?"":Math.round(e.roomTemp)}`;if(t===this.shown)return;this.shown=t;const i=this.canvas.getContext("2d"),s=`#${new Xe(Qn[e.mode]||Qn.heat).getHexString()}`;i.fillStyle="#0d1016",i.fillRect(0,0,128,160),i.textAlign="center",i.fillStyle=e.on?"#ffffff":"#8c93a1",i.font="bold 64px system-ui, sans-serif",i.fillText(e.on?`${Math.round(e.target)}°`:hn("OFF"),64,86),i.font="22px system-ui, sans-serif",i.fillStyle=e.on?s:"#5d6472",i.fillText(e.on?e.idle?`${pd[e.mode]||e.mode} · ${hn("idle")}`:pd[e.mode]||e.mode:"",64,118),e.roomTemp!=null&&(i.fillStyle="#8c93a1",i.fillText(hn("room temp")+` ${Math.round(e.roomTemp)}°`,64,146)),this.tex.needsUpdate=!0}apply(e,{instant:t=!1}={}){this.goal=e.on&&!e.idle?1:0,this.color.set(Qn[e.mode]||Qn.heat),this.draw(e),t&&(this.power=this.goal)}update(e){return this.power+=(this.goal-this.power)*(1-Math.exp(-e*3.5)),Math.abs(this.goal-this.power)<.002&&(this.power=this.goal),this.hover+=(this.hoverGoal-this.hover)*(1-Math.exp(-e*14)),this.led.emissive.copy(this.color),this.led.emissiveIntensity=this.power*3,this.wash.color.copy(this.color),this.wash.intensity=this.power*.25,this.body.scale.setScalar(1.6*(1+this.hover*.25)),Math.abs(this.hoverGoal-this.hover)>.004||this.goal!==this.power}}const p2=n=>n.type==="thermostat"?new f2(n):new d2(n),ba=["#3dd6c6","#a78bfa","#f472b6","#60a5fa","#a3e635","#fbbf24"],Ln=.04,m2=1/0,g2=.45,md=.6;function gd(n,e,t,i){const s=2*i+1;let o=Float32Array.from(n);const l=new Float32Array(e*t);for(let r=0;r<3;r++){for(let a=0;a<t;a++){const h=a*e;let c=0;for(let u=0;u<=i&&u<e;u++)c+=o[h+u];for(let u=0;u<e;u++)l[h+u]=c/s,u+i+1<e&&(c+=o[h+u+i+1]),u-i>=0&&(c-=o[h+u-i])}for(let a=0;a<e;a++){let h=0;for(let c=0;c<=i&&c<t;c++)h+=l[c*e+a];for(let c=0;c<t;c++)o[c*e+a]=h/s,c+i+1<t&&(h+=l[(c+i+1)*e+a]),c-i>=0&&(h-=l[(c-i)*e+a])}}return o}const vd=(n,e,t)=>{const i=Math.min(1,Math.max(0,(t-n)/(e-n)));return i*i*(3-2*i)};function v2(n,e,t){const i=new Pt,s=new Map,{minX:o,minZ:l,maxX:r,maxZ:a}=t.bounds,h=Math.max(1,Math.ceil((r-o)/Ln)),c=Math.max(1,Math.ceil((a-l)/Ln)),u=n.roomParts.filter(I=>I.level===t.id),d=[...new Set(u.map(I=>I.id))],f=new Int16Array(h*c).fill(-1);for(const I of u){const D=d.indexOf(I.id),O=Math.max(0,Math.floor((I.x-o)/Ln)),Q=Math.min(h,Math.ceil((I.x+I.w-o)/Ln)),_=Math.max(0,Math.floor((I.z-l)/Ln)),y=Math.min(c,Math.ceil((I.z+I.d-l)/Ln));for(let E=_;E<y;E++)f.fill(D,E*h+O,E*h+Q)}const g=new Set(e.flatMap(I=>I.members)),v=n.lights.filter(I=>I.level===t.id&&!I.plate&&(g.has(I.id)||!I.dumb&&!I.device));if(!v.length)return{group:i,meshes:s};const p=v.map(I=>d.indexOf(I.room)),m=d.map((I,D)=>v.map((O,Q)=>Q).filter(O=>p[O]===D)),w=new Int16Array(h*c).fill(-1),x=new Float32Array(h*c).fill(1/0);for(let I=0;I<c;I++){const D=l+(I+.5)*Ln;for(let O=0;O<h;O++){const Q=f[I*h+O];if(Q<0)continue;const _=o+(O+.5)*Ln;let y=1/0,E=-1;for(const F of m[Q]){const K=_-v[F].pos[0],z=D-v[F].pos[1],A=K*K+z*z;A<y&&(y=A,E=F)}w[I*h+O]=E,x[I*h+O]=Math.sqrt(y)}}const C=Math.max(1,Math.round(g2/Ln));return e.forEach((I,D)=>{const O=new Set(v.map((se,oe)=>I.members.includes(se.id)?oe:-1).filter(se=>se>=0));if(!O.size)return;const Q=new Set([...O].map(se=>d.indexOf(v[se].room)));let _=0;const y=[...O];for(let se=0;se<y.length;se++)for(let oe=se+1;oe<y.length;oe++)_=Math.max(_,Math.hypot(v[y[se]].pos[0]-v[y[oe]].pos[0],v[y[se]].pos[1]-v[y[oe]].pos[1]));const E=Math.max(md+.3,Math.min(m2,1.05*_/2)),F=new Float32Array(h*c);for(let se=0;se<h*c;se++)O.has(w[se])&&x[se]<E&&Q.has(f[se])&&(F[se]=1);for(const se of O){const[oe,Ge]=v[se].pos,De=Math.ceil(md/Ln),Je=Math.round((oe-o)/Ln),j=Math.round((Ge-l)/Ln);for(let Se=Math.max(0,j-De);Se<Math.min(c,j+De+1);Se++)for(let ae=Math.max(0,Je-De);ae<Math.min(h,Je+De+1);ae++)(ae-Je)**2+(Se-j)**2<=De*De&&Q.has(f[Se*h+ae])&&(F[Se*h+ae]=1)}const K=new Float32Array(h*c);for(let se=0;se<h*c;se++)Q.has(f[se])&&(K[se]=1);const z=gd(F,h,c,C),A=gd(K,h,c,C),S=new Float32Array(h*c);for(let se=0;se<h*c;se++)S[se]=K[se]&&A[se]>.001?z[se]/A[se]:0;const M=document.createElement("canvas");M.width=h,M.height=c;const L=M.getContext("2d"),U=L.createImageData(h,c),$=new Xe(I.color||ba[D%ba.length]),[N,te,q]=[$.r*255,$.g*255,$.b*255];for(let se=0;se<h*c;se++){const oe=S[se],Ge=vd(.4,.5,oe),De=Ge*(1-vd(.5,.62,oe)),Je=Ge*.32+De*.68;U.data[se*4]=N,U.data[se*4+1]=te,U.data[se*4+2]=q,U.data[se*4+3]=Math.round(Je*255)}L.putImageData(U,0,0);const ie=new Mo(M);ie.colorSpace=nn;const de=new ft(new ds(h*Ln,c*Ln),new xi({map:ie,transparent:!0,opacity:0,depthWrite:!1,toneMapped:!1}));de.rotation.x=-Math.PI/2,de.position.set(o+h*Ln/2,.008+(e.length-D)*.002,l+c*Ln/2),de.renderOrder=2+e.length-D;const we=new Uint8Array(h*c);for(let se=0;se<h*c;se++)we[se]=S[se]>.45?1:0;de.userData={kind:"zone",id:I.id,level:0,goal:0,mask:we,W:h,H:c},i.add(de),s.set(I.id,de)}),{group:i,meshes:s}}const _2=4;function x2(){const n=new Mi({color:"#7fd4ff",emissive:"#3aa8e0",emissiveIntensity:.55,roughness:.5,transparent:!0,opacity:0,depthWrite:!1}),e=new ft(new Bc(.16,.78,6,16),n);e.position.y=.16+.39+.04;const t=new ft(new Is(.12,20,14),n);t.position.y=1.08+.12;const i=new Pt;i.add(e,t);const s=new ft(new Vc(.22,.3,40),new xi({color:"#7fd4ff",transparent:!0,opacity:0,depthWrite:!1,side:Jt}));s.rotation.x=-Math.PI/2,s.position.y=.01;const o=new Pt;return o.add(i,s),o.visible=!1,{g:o,person:i,mat:n,ring:s}}function y2(n,e){const t=new Map,i=n.furniture.filter(a=>a.type==="bed"&&Array.isArray(a.pos)),s=a=>n.roomParts.filter(h=>h.id===a),o=new Set(n.rooms.filter(a=>a.showHuman===!1).map(a=>a.id)),l=(a,h,c)=>a.find(u=>h>=u.x&&h<=u.x+u.w&&c>=u.z&&c<=u.z+u.d);for(const a of n.lights.filter(h=>h.type==="presence")){const h=x2();e(a.level)?.add(h.g),t.set(a.id,{cfg:a,...h,state:null,level:0,goal:0,clock:0,target:new V,lying:!1})}function r(a,h){const{cfg:c}=a,u=s(c.room);if(h.inBed){const p=i.filter(m=>l(u,m.pos[0],m.pos[1])).sort((m,w)=>Math.hypot(m.pos[0]-c.pos[0],m.pos[1]-c.pos[1])-Math.hypot(w.pos[0]-c.pos[0],w.pos[1]-c.pos[1]))[0];if(p)return a.lying=!0,a.target.set(p.pos[0],.5,p.pos[1]),a.yaw=ji.degToRad(p.rot||0),!0}a.lying=!1;const d=ji.degToRad(c.rot||0);let f,g;if(Number.isFinite(h.distance)&&h.distance>0)f=c.pos[0]+Math.sin(d)*h.distance,g=c.pos[1]+Math.cos(d)*h.distance;else{const p=u[0];f=p?p.x+p.w/2:c.pos[0],g=p?p.z+p.d/2:c.pos[1]}let v=null;for(const p of u){const m=Math.min(Math.max(f,p.x+.3),p.x+p.w-.3),w=Math.min(Math.max(g,p.z+.3),p.z+p.d-.3),x=Math.hypot(m-f,w-g);(!v||x<v.d)&&(v={d:x,cx:m,cz:w})}return v&&(f=v.cx,g=v.cz),a.target.set(f,0,g),a.yaw=Math.atan2(c.pos[0]-f,c.pos[1]-g),!0}return{figures:t,set(a,h){const c=t.get(a);if(!c)return;c.state=h;const u=!o.has(c.cfg.room)&&!!(h&&(h.present||h.inBed))&&r(c,h);c.goal=u?1:0,u&&c.level<.01&&c.g.position.copy(c.target)},update(a){let h=!1;for(const c of t.values()){const u=1-Math.exp(-a*_2);if(Math.abs(c.goal-c.level)>.003?(c.level+=(c.goal-c.level)*u,h=!0):c.level=c.goal,c.g.visible=c.level>.01,!c.g.visible)continue;c.mat.opacity=.85*c.level,c.ring.material.opacity=(c.lying?0:.55)*c.level;const d=c.target.clone().sub(c.g.position);d.length()>.005&&(c.g.position.addScaledVector(d,1-Math.exp(-a*3)),h=!0),c.g.rotation.y=c.yaw||0,c.person.rotation.x=c.lying?-Math.PI/2:0,c.person.position.set(0,c.lying?.18:0,c.lying?.66:0),c.state?.moving&&!c.lying?(c.clock+=a,c.person.rotation.z=Math.sin(c.clock*3.2)*.06,c.person.position.y=Math.abs(Math.sin(c.clock*3.2))*.03,h=!0):c.person.rotation.z=0}return h}}}const ip=["map","normalMap","roughnessMap","metalnessMap","emissiveMap","aoMap","alphaMap","bumpMap","lightMap"],M2=n=>ip.some(e=>n[e]),w2=n=>n.userData?.live===!0;function sp(n){return!w2(n)&&!n.transparent&&n.colorWrite!==!1&&!!n.color&&(n.isMeshStandardMaterial||n.isMeshBasicMaterial||n.isMeshLambertMaterial||n.isMeshPhongMaterial)}function b2(n){return sp(n)?["bake",n.type,...ip.map(e=>n[e]?.uuid||""),n.roughness,n.metalness,n.emissive?.getHexString(),n.emissiveIntensity,n.side,n.flatShading,n.alphaTest,n.depthWrite,n.depthTest,n.toneMapped,n.fog,n.wireframe,n.polygonOffset,n.polygonOffsetFactor,n.polygonOffsetUnits,n.vertexColors].join("|"):`id|${n.uuid}`}function Il(n,{isScope:e=()=>!1,skip:t=()=>!1}={}){n.updateWorldMatrix(!0,!0);const i=d=>{for(let f=d.parent;f;f=f.parent)if(f===n||e(f))return f;return n},s=(d,f)=>{for(let g=d;g&&g!==f;g=g.parent)if(!g.visible)return!1;return!0},o=[];n.traverse(d=>{d.isMesh&&!d.isInstancedMesh&&!d.isSkinnedMesh&&!d.isBatchedMesh&&!d.morphTargetInfluences&&o.push(d)});const l=new Map,r=[],a=[],h=new Zt;for(const d of o){if(e(d)||t(d)||d.userData.batched)continue;const f=i(d);if(!s(d,f))continue;const g=d.geometry;if(!g?.attributes?.position||g.attributes.position.itemSize!==3||g.isInstancedBufferGeometry)continue;const v=g.index?g.toNonIndexed():g.clone();a.push(v),v.attributes.normal||v.computeVertexNormals(),h.copy(f.matrixWorld).invert().multiply(d.matrixWorld),v.applyMatrix4(h);const p=h.determinant()<0,m=v.attributes.position.count,w=[].concat(d.material),x=Array.isArray(d.material)&&v.groups.length?v.groups:[{start:0,count:m,materialIndex:0}];let C=!1;for(const I of x){const D=w[I.materialIndex];if(!D)continue;const O=Math.min(I.count,m-I.start);if(O<=0)continue;const Q=`${b2(D)}|${d.castShadow}|${d.receiveShadow}|${d.renderOrder}|${d.layers.mask}`;l.has(f)||l.set(f,new Map);const _=l.get(f);_.has(Q)||_.set(Q,{mat:D,bake:sp(D),cast:d.castShadow,recv:d.receiveShadow,order:d.renderOrder,layers:d.layers.mask,parts:[]}),_.get(Q).parts.push({g:v,start:I.start,count:O,color:D.color,vc:D.vertexColors,flip:p}),C=!0}C&&r.push(d)}const c=[],u=[];for(const[d,f]of l)for(const g of f.values()){const v=g.parts.reduce((_,y)=>_+y.count,0),p=M2(g.mat),m=new Float32Array(v*3),w=new Float32Array(v*3),x=p?new Float32Array(v*2):null,C=g.bake?new Float32Array(v*3):null;let I=0;for(const _ of g.parts){const y=_.g.attributes.position,E=_.g.attributes.normal,F=_.g.attributes.uv,K=_.g.attributes.color;for(let z=0;z<_.count;z++){let A=_.start+z;if(_.flip){const M=z%3;M&&(A+=M===1?1:-1)}const S=I+z;if(m[S*3]=y.getX(A),m[S*3+1]=y.getY(A),m[S*3+2]=y.getZ(A),w[S*3]=E.getX(A),w[S*3+1]=E.getY(A),w[S*3+2]=E.getZ(A),x&&(x[S*2]=F?F.getX(A):0,x[S*2+1]=F?F.getY(A):0),C){let M=_.color.r,L=_.color.g,U=_.color.b;_.vc&&K&&(M*=K.getX(A),L*=K.getY(A),U*=K.getZ(A)),C[S*3]=M,C[S*3+1]=L,C[S*3+2]=U}}I+=_.count}const D=new dn;D.setAttribute("position",new Hn(m,3)),D.setAttribute("normal",new Hn(w,3)),x&&D.setAttribute("uv",new Hn(x,2)),C&&D.setAttribute("color",new Hn(C,3)),D.computeBoundingSphere(),D.computeBoundingBox(),u.push(D);let O=g.mat;g.bake&&(O=g.mat.clone(),O.vertexColors=!0,O.color.setRGB(1,1,1),u.push(O));const Q=new ft(D,O);Q.castShadow=g.cast,Q.receiveShadow=g.recv,Q.renderOrder=g.order,Q.layers.mask=g.layers,Q.userData.batched=!0,g.mat.colorWrite===!1&&(Q.userData.blocker=!0),Q.matrixAutoUpdate=!1,d.add(Q),c.push(Q)}for(const d of a)d.dispose();for(const d of r)d.visible=!1,d.matrixAutoUpdate=!1,d.matrixWorldAutoUpdate=!1;return{made:c,originals:r,dispose(){for(const d of c)d.removeFromParent();for(const d of r)d.visible=!0,d.matrixAutoUpdate=!0,d.matrixWorldAutoUpdate=!0;for(const d of u)d.dispose();c.length=0}}}const Ul=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,S2=`
uniform sampler2D tex;
uniform vec2 texel;
uniform float threshold;
uniform float knee;
varying vec2 vUv;
void main() {
  vec3 c = 0.25 * (texture2D(tex, vUv + texel * vec2(-1.0, -1.0)).rgb + texture2D(tex, vUv + texel * vec2(1.0, -1.0)).rgb
                 + texture2D(tex, vUv + texel * vec2(-1.0, 1.0)).rgb + texture2D(tex, vUv + texel * vec2(1.0, 1.0)).rgb);
  if (threshold > 0.0) {
    float l = max(c.r, max(c.g, c.b));
    float s = clamp(l - threshold + knee, 0.0, 2.0 * knee);
    s = s * s / (4.0 * knee + 1e-4);
    c *= max(s, l - threshold) / max(l, 1e-4);
  }
  gl_FragColor = vec4(c, 1.0);
}`,E2=`
uniform sampler2D tex;
uniform vec2 dir;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tex, vUv).rgb * 0.2270270270;
  c += (texture2D(tex, vUv + dir * 1.3846153846).rgb + texture2D(tex, vUv - dir * 1.3846153846).rgb) * 0.3162162162;
  c += (texture2D(tex, vUv + dir * 3.2307692308).rgb + texture2D(tex, vUv - dir * 3.2307692308).rgb) * 0.0702702703;
  gl_FragColor = vec4(c, 1.0);
}`,T2=`
uniform sampler2D tScene;
uniform sampler2D tPrev;  // house3d: the last soft (moving) frame, faded out after a sharp redraw
uniform float mixAmt;     // 0 = tPrev, 1 = tScene
uniform sampler2D tGlow0;
uniform sampler2D tGlow1;
uniform sampler2D tGlow2;
uniform float strength;
varying vec2 vUv;
void main() {
  vec3 glow = texture2D(tGlow0, vUv).rgb + texture2D(tGlow1, vUv).rgb + texture2D(tGlow2, vUv).rgb;
  vec3 base = mix(texture2D(tPrev, vUv).rgb, texture2D(tScene, vUv).rgb, mixAmt);
  gl_FragColor = vec4(base + strength * glow, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,ta=(n,e,t={})=>new ei(Math.max(1,n),Math.max(1,e),{type:vi,minFilter:$n,magFilter:$n,depthBuffer:!1,...t});class A2{constructor(e,{strength:t=.34*.6*1.6,threshold:i=1,knee:s=.5,samples:o=0}={}){this.renderer=e,this.samples=o,this.sceneA=ta(4,4,{depthBuffer:!0,samples:o}),this.sceneB=ta(4,4,{depthBuffer:!0,samples:o}),this.scene=this.sceneA,this.prev=null,this.fadeStart=0,this.fadeMs=0,this.levels=[0,1,2].map(()=>({a:ta(4,4),b:ta(4,4)})),this.down=new Mn({uniforms:{tex:{value:null},texel:{value:new xe},threshold:{value:i},knee:{value:s}},vertexShader:Ul,fragmentShader:S2,depthTest:!1,depthWrite:!1,toneMapped:!1}),this.blur=new Mn({uniforms:{tex:{value:null},dir:{value:new xe}},vertexShader:Ul,fragmentShader:E2,depthTest:!1,depthWrite:!1,toneMapped:!1}),this.comp=new Mn({uniforms:{tScene:{value:this.scene.texture},tPrev:{value:this.scene.texture},mixAmt:{value:1},strength:{value:t},tGlow0:{value:this.levels[0].a.texture},tGlow1:{value:this.levels[1].a.texture},tGlow2:{value:this.levels[2].a.texture}},vertexShader:Ul,fragmentShader:T2,depthTest:!1,depthWrite:!1}),this.threshold=i,this.quad=new Na(null)}setSize(e,t,i=!1){e=Math.max(1,Math.round(e)),t=Math.max(1,Math.round(t)),i?(this.prev=this.scene,this.scene=this.scene===this.sceneA?this.sceneB:this.sceneA):this.prev=null,this.scene.setSize(e,t),this.comp.uniforms.tScene.value=this.scene.texture;let s=Math.ceil(e/4),o=Math.ceil(t/4);for(const l of this.levels)l.a.setSize(s,o),l.b.setSize(s,o),s=Math.max(1,Math.ceil(s/2)),o=Math.max(1,Math.ceil(o/2))}pass(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.quad.render(this.renderer)}startFade(e){if(!this.prev||!(e>0)){this.prev=null;return}this.fadeStart=performance.now(),this.fadeMs=e}get fading(){return!!this.prev&&performance.now()-this.fadeStart<this.fadeMs}render(e,t){const i=this.renderer,s=i.getRenderTarget();i.setRenderTarget(this.scene),i.render(e,t);const o=this.down.uniforms,l=this.blur.uniforms;for(let h=0;h<this.levels.length;h++){const c=this.levels[h],u=h===0?this.scene:this.levels[h-1].a;o.tex.value=u.texture,o.texel.value.set(1/u.width,1/u.height),o.threshold.value=h===0?this.threshold:0,this.pass(this.down,c.a),l.tex.value=c.a.texture,l.dir.value.set(1/c.a.width,0),this.pass(this.blur,c.b),l.tex.value=c.b.texture,l.dir.value.set(0,1/c.b.height),this.pass(this.blur,c.a)}const r=this.comp.uniforms;let a=1;if(this.prev){const h=(performance.now()-this.fadeStart)/Math.max(1,this.fadeMs);h>=1?this.prev=null:a=h*h*(3-2*h)}r.tPrev.value=(this.prev||this.scene).texture,r.mixAmt.value=a,this.pass(this.comp,s)}dispose(){this.sceneA.dispose(),this.sceneB.dispose();for(const e of this.levels)e.a.dispose(),e.b.dispose();this.down.dispose(),this.blur.dispose(),this.comp.dispose(),this.quad.dispose()}}let mc=null;const gc={pointLoop:!1,spotLoop:!1,sunLoop:!1,pointShadowOneTap:!1},_d="RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";function C2(n,e,t,i){const s=n.indexOf(e);if(s<0)return null;const o=n.indexOf("#pragma unroll_loop_end",s),l=n.indexOf(t,s),r=n.indexOf(_d,l);if(o<0||l<0||l>o||r<0||r>o)return null;const a=l+t.length,h=r+_d.length;return`${n.slice(0,a)}
		if ( ${i} ) { /* house3d: skip lights that do not reach this pixel */${n.slice(a,h)}
		} /* house3d */${n.slice(h)}`}function R2({lightCull:n=!1,oneTapLampShadows:e=!1}={}){if(mc)return;mc={lightCull:n,oneTapLampShadows:e};const t=wt;if(n){let i=t.lights_fragment_begin;const s=[["pointLoop","#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )","getPointLightInfo( pointLight, geometryPosition, directLight );","directLight.visible"],["spotLoop","#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )","getSpotLightInfo( spotLight, geometryPosition, directLight );","directLight.visible"],["sunLoop","#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )","getSunLightInfo( sunLight, directLight );","any( greaterThan( directLight.color, vec3( 0.0 ) ) )"]];for(const[o,l,r,a]of s){const h=C2(i,l,r,a);h?(i=h,gc[o]=!0):console.warn(`[house3d] lightCull: ${o} not found, left as is`)}t.lights_fragment_begin=i}if(e){const i=t.shadowmap_pars_fragment,s=i.indexOf("float getPointShadow( samplerCubeShadow shadowMap"),o=s<0?-1:i.indexOf("float getPointShadow(",s+10),l=s<0?-1:i.indexOf("float texelSize = shadowRadius / shadowMapSize.x;",s),r=l<0?-1:i.indexOf(") * 0.2;",l);l>0&&r>l&&(o<0||r<o)?(t.shadowmap_pars_fragment=`${i.slice(0,l)}/* house3d: one hardware-PCF tap (bilinear 4-texel compare) instead of five */
			shadow = texture( shadowMap, vec4( bd3D, dp ) );${i.slice(r+8)}`,gc.pointShadowOneTap=!0):console.warn("[house3d] oneTapLampShadows: point-shadow PCF not found, left as is")}}const L2=()=>mc,vc="house3d.quality",P2=/Adreno \(TM\) [2-5]\d\d\b|Mali-(T|G5[12]\b|G7[12]\b)|PowerVR/i;function D2(){try{const n=document.createElement("canvas").getContext("webgl");if(!n)return"";const e=n.getExtension("WEBGL_debug_renderer_info"),t=String(e?n.getParameter(e.UNMASKED_RENDERER_WEBGL):n.getParameter(n.RENDERER));return n.getExtension("WEBGL_lose_context")?.loseContext(),t}catch{return""}}function I2(){try{const n=localStorage.getItem(vc);return n==="low"||n==="high"?n:null}catch{return null}}function U2(n){try{n==="low"||n==="high"?localStorage.setItem(vc,n):localStorage.removeItem(vc)}catch{}}function N2(){const n=new URLSearchParams(location.search).get("quality");(n==="low"||n==="high"||n==="auto")&&U2(n==="auto"?null:n);const e=D2(),t=I2();if(t)return{low:t==="low",source:"pinned",gpu:e};const i=Number.isFinite(navigator.deviceMemory)&&navigator.deviceMemory<=2;return{low:P2.test(e)||i,source:"auto",gpu:e}}const Ls=N2();console.info(`[house3d] quality: ${Ls.low?"low":"high"} (${Ls.source}; GPU: ${Ls.gpu||"unknown"})`);const op="house3d:layout",qc="house3d.gfx",rp=n=>{try{return localStorage.getItem(n)}catch{return null}},jc=(n,e)=>{try{e==null?localStorage.removeItem(n):localStorage.setItem(n,e)}catch{}};function ap(){const n=new URLSearchParams(location.search).get("layout");if(n==="split"||n==="stack")return n;const e=rp(op);return e==="split"||e==="stack"?e:null}function O2(n){jc(op,n==="split"||n==="stack"?n:null),window.dispatchEvent(new Event("house3d:layout"))}const lp={pixelRatio:2,motionPixelRatio:1,glow:!0,glowLite:!0,glowSamples:0,lampShadows:!0,lampShadowCap:2,sunShadows:!0,sunDetail:1024,windowLight:!1,antialias:!1,flatUI:!0,batch:!0,lightBudget:!0,lightCull:!0,fastShaders:!0,maxFps:0,sharpFade:150,shadowMix:!1},cp={pixelRatio:2,motionPixelRatio:null,glow:!0,glowLite:!1,glowSamples:0,lampShadows:!0,lampShadowCap:8,sunShadows:!0,sunDetail:2048,windowLight:!0,antialias:!1,flatUI:!1,batch:!0,lightBudget:!0,lightCull:!0,fastShaders:!1,maxFps:0,sharpFade:0,shadowMix:!0},F2=Ls.low?{...lp}:{...cp},xd={low:{...lp},full:{...cp}};function Yc(){try{return JSON.parse(rp(qc)||"{}")||{}}catch{return{}}}const Jn=()=>({...F2,...Yc()});function yd(n){return jc(qc,JSON.stringify({...Yc(),...n})),Jn()}function k2(){return jc(qc,null),Jn()}const z2=()=>Object.keys(Yc()).length>0;function _c(){document.documentElement.classList.toggle("lowpower",!!Jn().flatUI)}const B2="#0a0e1a",On=ji.degToRad,na=ji.clamp,H2=6,G2=89,V2=.3,W2=1.2,ia=1,$2=.35;function hp(n,e,t,{onHover:i,onPick:s,onHold:o=null,onAmbiguous:l=null,onLevel:r=()=>{},onView:a=()=>{},level:h,background:c=B2,renderer:u=null,graphics:d=null}){const f={...Jn(),...d};R2({lightCull:!!f.lightCull,oneTapLampShadows:!!f.fastShaders});const g=L2(),v=u||new Df({canvas:n,antialias:f.antialias,alpha:!1,powerPreference:"high-performance"}),p=new AbortController,m=(T,Y,ee={})=>n.addEventListener(T,Y,{...ee,signal:p.signal});v.setPixelRatio(Math.min(window.devicePixelRatio||1,f.pixelRatio)),v.toneMapping=Lc,v.toneMappingExposure=1.05,v.shadowMap.enabled=!0,v.shadowMap.type=Rc,v.shadowMap.autoUpdate=!1;const w=new Mx;w.background=new Xe(c);const x=new Xn(24,1,.5,120),{minX:C,minZ:I,maxX:D,maxZ:O}=e.bounds,Q=new V((C+D)/2,0,(I+O)/2),_=Math.max(D-C,O-I),y=new Map(e.levels.map(T=>[T.id,T]));let E=y.get(h)||e.levels[0];const F=e.camera.azimuth,K=e.camera.elevation,z=[];let A=null,S=3,M=!1;const L=new Map,U=new Map;let $=null;const N=.15;for(const T of e.levels){const Y=new Pt;Y.position.y=T.elevation;const ee=Ey(e,T),re=Vy(e.furniture.filter(pe=>pe.level===T.id));Y.add(ee.group,re),w.add(Y),L.set(T.id,{group:Y,house:ee}),f.batch&&(z.push(Il(ee.group,{isScope:pe=>pe.parent===ee.group&&pe.isGroup})),z.push(Il(re)))}const te=z.flatMap(T=>T.made.filter(Y=>Y.userData.blocker));for(const T of te)T.visible=!1;const q=new Map,ie=y2(e,T=>L.get(T)?.group),de=[],we=[];for(const T of e.lights){const Y=new o2(T,y.get(T.level).wallHeight);q.set(T.id,Y),L.get(T.level).group.add(Y.group);for(const ee of Y.lights)ee.userData.canShadow&&(ee.shadow.autoUpdate=!1,de.push(ee.shadow),we.push(ee))}const se={ceiling:0,pendant:1,floor:2,spots:3,table:4,strip:9},oe=Math.max(1,Math.min(8,v.capabilities.maxTextures-7)),Ge=()=>f.lampShadows?Math.max(0,Math.min(oe,f.lampShadowCap??oe)):0,De=T=>T.lights.some(Y=>Y.intensity>0);function Je(T){if(f.shadowMix!==!1)return null;if(A?.castShadow)return"SpotLight";for(const Y of T){const ee=Y.lights.find(re=>re.userData.canShadow);if(ee)return ee.type}return null}const j=(T,Y)=>T.lights.some(ee=>ee.userData.canShadow&&(!Y||ee.type===Y));function Se(){const T=[...q.values()].filter(pe=>pe.cfg.level===E.id).sort((pe,Fe)=>(f.lightBudget?De(Fe)-De(pe):0)||(se[pe.cfg.type]??9)-(se[Fe.cfg.type]??9)),Y=Je(T),ee=[],re=new Set;for(const pe of T){if(ee.length>=Ge())break;j(pe,Y)&&!re.has(pe.cfg.room)&&(ee.push(pe),re.add(pe.cfg.room))}for(const pe of T){if(ee.length>=Ge())break;j(pe,Y)&&!ee.includes(pe)&&ee.push(pe)}for(const pe of q.values()){const Fe=ee.includes(pe);for(const qe of pe.lights)qe.userData.canShadow&&(qe.castShadow=Fe&&(!Y||qe.type===Y))}}const ae=new Map;for(const T of e.acs){const Y=p2(T);ae.set(T.id,Y),L.get(T.level).group.add(Y.group)}if(f.batch){const T=Y=>Y.userData?.anim===!0;for(const Y of[...q.values(),...ae.values()])z.push(Il(Y.group,{isScope:T}))}let be=[];function ue(){for(const[T,{group:Y}]of L)Y.visible=y.get(T).elevation<=E.elevation;for(const T of[...q.values(),...ae.values()])T.group.visible=T.cfg.level===E.id;be=[...[...q.values()].filter(T=>T.group.visible).map(T=>T.hit),...[...ae.values()].filter(T=>T.group.visible).map(T=>T.hit),...L.get(E.id).house.floors],Se(),P.target.position.set(Q.x,E.elevation,Q.z),$?.(),S=3}function Qe(T){const Y=On(F),ee=Math.sin(Y)*3.2+1.5,re=Math.cos(Y)*3.2-1.5,pe=On(T-F),Fe=Math.cos(pe),qe=Math.sin(pe);P.position.set(Q.x+ee*Fe+re*qe,E.elevation+10,Q.z+re*Fe-ee*qe)}const ze=new ty(9348863,724503,.42);w.add(ze);const P=new zu(11124991,.6);P.castShadow=!1,P.shadow.mapSize.set(2048,2048);const R=P.shadow.camera;R.left=R.bottom=-_*.85,R.right=R.top=_*.85,R.near=1,R.far=30,ue(),P.shadow.bias=-8e-4,P.shadow.normalBias=.04,P.shadow.radius=4,w.add(P,P.target);const ne=On(e.north||0),ve=new V(Math.sin(ne),0,-Math.cos(ne)),Me=new V(Math.cos(ne),0,Math.sin(ne)),fe=new zu(16771010,0);fe.castShadow=!0,A=fe,fe.shadow.mapSize.setScalar(f.sunDetail),Object.assign(fe.shadow.camera,{left:-_*.85,bottom:-_*.85,right:_*.85,top:_*.85,near:1,far:40}),fe.shadow.bias=-8e-4,fe.shadow.normalBias=.04,fe.shadow.radius=3,w.add(fe,fe.target);const je=new Map;for(const T of e.openings){if(T.type!=="window")continue;const Y=T.from[1]===T.to[1],ee=Math.abs(Y?T.to[0]-T.from[0]:T.to[1]-T.from[1]),re=[(T.from[0]+T.to[0])/2,(T.from[1]+T.to[1])/2],pe=(Fe,qe)=>e.roomParts.find(Ke=>Ke.level===T.level&&Fe>Ke.x&&Fe<Ke.x+Ke.w&&qe>Ke.z&&qe<Ke.z+Ke.d);for(const Fe of[1,-1]){const qe=Y?0:Fe,Ke=Y?Fe:0,nt=pe(re[0]-qe*.15,re[1]-Ke*.15);!nt||pe(re[0]+qe*.15,re[1]+Ke*.15)||(je.has(nt.id)||je.set(nt.id,[]),je.get(nt.id).push({nx:qe,nz:Ke,area:ee*Math.max(.3,(T.head??2.1)-(T.sill??.85)),level:T.level,mid:re,len:ee,sill:T.sill??.85,head:T.head??2.1}))}}const Le=[];for(const[T,Y]of je){const ee=e.roomParts.filter(bt=>bt.id===T),re=Math.min(...ee.map(bt=>bt.x)),pe=Math.max(...ee.map(bt=>bt.x+bt.w)),Fe=Math.min(...ee.map(bt=>bt.z)),qe=Math.max(...ee.map(bt=>bt.z+bt.d)),Ke=y.get(ee[0].level),nt=new Ua(16773596,0,Math.max(pe-re,qe-Fe)*1.3,1.4);nt.position.set((re+pe)/2,Ke.elevation+Ke.wallHeight*.75,(Fe+qe)/2),w.add(nt),Le.push({light:nt,wins:Y,level:Ke.id})}const Ve=[];for(const T of je.values())for(const Y of T){const ee=y.get(Y.level),re=ee.elevation+(Y.sill+Y.head)/2,pe=new Wf(14674687,0,7,1.05,1,1.6);pe.position.set(Y.mid[0]+Y.nx*.25,re,Y.mid[1]+Y.nz*.25),pe.target.position.set(Y.mid[0]-Y.nx*2.4,ee.elevation,Y.mid[1]-Y.nz*2.4),pe.castShadow=!1,pe.visible=f.windowLight,w.add(pe,pe.target),Ve.push({beam:pe,w:Y,level:ee.id})}const st=(T,Y=null)=>{const ee=document.createElement("canvas");ee.width=ee.height=128;const re=ee.getContext("2d");if(Y)re.fillStyle="rgba(10,14,24,.75)",re.beginPath(),re.arc(64,64,46,0,Math.PI*2),re.fill(),re.fillStyle=T,re.font="bold 64px system-ui, sans-serif",re.textAlign="center",re.textBaseline="middle",re.fillText(Y,64,68);else{const Fe=re.createRadialGradient(64,64,0,64,64,64);Fe.addColorStop(0,T),Fe.addColorStop(.25,T),Fe.addColorStop(1,"rgba(255,200,120,0)"),re.fillStyle=Fe,re.fillRect(0,0,128,128)}const pe=new Mo(ee);return pe.colorSpace=nn,pe},ct=new ya(new tr({map:st("#fff1c9"),transparent:!0,depthWrite:!1,toneMapped:!1}));ct.scale.setScalar(_*.16),ct.visible=!1,w.add(ct);const ye=new ya(new tr({map:st("#ff6b5a",hn("N")),transparent:!0,depthWrite:!1}));ye.scale.setScalar(.9),w.add(ye);let Mt=null;function mt(){const T=new V(Q.x,E.elevation,Q.z);ye.position.copy(T).addScaledVector(ve,_*.5+.45).setY(E.elevation+.35);const Y=Mt?On(Mt.elevation):-1,ee=Math.max(0,Math.sin(Y)),re=Math.min(1,Math.max(0,Mt?Mt.elevation/25:0)),pe=Mt?On(Mt.azimuth):0,Fe=ve.clone().multiplyScalar(Math.cos(pe)).addScaledVector(Me,Math.sin(pe)).multiplyScalar(Math.cos(Y)).setY(Math.sin(Y)).normalize();fe.position.copy(T).addScaledVector(Fe,18),fe.target.position.copy(T),fe.intensity=ee>0?.6+2.6*re:0;for(const qe of Le){let Ke=0,nt=0;for(const bt of qe.wins)Ke+=bt.area,nt+=bt.area*Math.max(0,bt.nx*Fe.x+bt.nz*Fe.z);qe.light.intensity=ee>0&&qe.level===E.id?re*(.2*Ke+.8*nt):0,qe.light.color.set("#dfe9ff").lerp(new Xe("#ffe2b8"),Math.min(1,nt/Math.max(Ke,.01)))}fe.color.set("#ff9a52").lerp(new Xe("#fff3dc"),re),P.intensity=.6*(1-re),ze.intensity=.42+.3*re;for(const{beam:qe,w:Ke,level:nt}of Ve){const bt=Math.max(0,Ke.nx*Fe.x+Ke.nz*Fe.z)*Math.cos(Y);qe.intensity=ee>0&&nt===E.id?re*Ke.area*(2.2+9*bt):0,qe.color.set("#dfeaff").lerp(new Xe("#ffd7a0"),Math.min(1,bt*1.5))}for(const qe of L.values()){const Ke=qe.house.glass;Ke&&(Ke.emissive.set("#3d5fae").lerp(new Xe("#e6f0ff"),re),Ke.emissiveIntensity=.5+1.1*re,Ke.opacity=.22+.25*re)}ze.color.set("#8ea6ff").lerp(new Xe("#bcd4ff"),re),ct.visible=ee>0,ct.position.copy(T).addScaledVector(Fe,_*1.15),ct.material.color.set("#ffb36b").lerp(new Xe("#ffffff"),re)}mt(),$=mt;let ht=null,We=null;function $e(){if(We){for(const T of We.passes)T.dispose?.();We.dispose(),ht?.dispose(),We=null,ht=null}}function pt(){We||(ht=new ei(4,4,{type:vi,samples:4}),We=new py(v,ht),We.addPass(new my(w,x)),We.addPass(new vo(new xe(4,4),.34,.5,1)),We.addPass(new _y),We.setPixelRatio(v.getPixelRatio()),b&&G&&We.setSize(b,G))}let ut=null;const Ct=new xe;function _t(){ut||(ut=new A2(v,{samples:f.glowSamples??0}),v.getDrawingBufferSize(Ct),ut.setSize(Ct.x,Ct.y))}const Re={PointLight:3,SpotLight:2},J={PointLight:0,SpotLight:0},ke=new Set(Ve.map(T=>T.beam));let Ie=null,lt=!1,et="";const Ot=T=>{for(let Y=T.parent;Y;Y=Y.parent)if(!Y.visible)return!1;return!0};function kt(){if(Ie||(Ie=[],w.traverse(T=>{(T.isPointLight||T.isSpotLight)&&Ie.push(T)})),!f.lightBudget){if(lt){for(const T of Ie)T.visible=ke.has(T)?f.windowLight:!0;lt=!1}return}if(lt=!0,f.shadowMix===!1&&A){const T=!!f.sunShadows&&A.intensity>0;A.castShadow!==T&&(A.castShadow=T,v.shadowMap.needsUpdate=!0)}if(f.lampShadows){const T=[...q.values()].filter(Y=>Y.cfg.level===E.id&&De(Y)).map(Y=>Y.cfg.id).join(",")+`|sun:${!!A?.castShadow}`;if(T!==et){et=T;const Y=new Map(we.map(re=>[re,re.castShadow]));Se();let ee=!1;for(const[re,pe]of Y)re.castShadow!==pe&&(re.shadow.needsUpdate=!0,ee=!0);ee&&(v.shadowMap.needsUpdate=!0)}}for(const T of["PointLight","SpotLight"]){const Y=[],ee=[];for(const pe of Ie)if(pe.type===T){if(ke.has(pe)&&!f.windowLight){pe.visible=!1;continue}Ot(pe)&&(pe.intensity>0||pe.castShadow?Y:ee).push(pe)}J[T]=Math.max(J[T],Re[T],Y.length);let re=J[T]-Y.length;for(const pe of Y)pe.visible=!0;for(const pe of ee)pe.visible=re>0,re--}}let zt=null,sn=[];const Dt={calls:0,tris:0},Kt=v.getContext();let In=0,Di=0,Yi=null;function ai(){w.traverse(T=>{T.isLight&&T.shadow?.map&&(T.shadow.map.dispose(),T.shadow.map=null,T.shadow.needsUpdate=!0)}),v.shadowMap.needsUpdate=!0,S=3}function Us(T){if(T<In)return;In=T+2e3;const Y=Kt.getError();for(let ee=0;ee<8&&Kt.getError()!==Kt.NO_ERROR;ee++);if(Y!==Kt.INVALID_OPERATION&&Y!==Kt.OUT_OF_MEMORY){Di=0;return}Di++,Di===2?(console.warn(`[house3d] GL error ${Y} on every frame: freeing and rebuilding the shadow maps`),f.glowLite&&We&&$e(),ai()):Di===4&&f.lampShadows&&(Yi=`lamp shadows off for this session (GL error ${Y})`,console.warn(`[house3d] ${Yi}`),f.lampShadows=!1,et="",Se(),ai())}const Ii=T=>{const Y=zt?performance.now():0;zt&&sn.push(Y),zt&&v.info.reset(),ti(T),Us(performance.now()),zt&&(zt.push(performance.now()-Y),Dt.calls=v.info.render.calls,Dt.tris=v.info.render.triangles)},ti=T=>{kt();const Y=te.length>0&&v.shadowMap.needsUpdate;if(Y)for(const ee of te)ee.visible=!0;if(f.glow?f.glowLite?(_t(),ut.render(w,x)):(pt(),We.render(T)):v.render(w,x),Y)for(const ee of te)ee.visible=!1};let B=0;const H={az:F,el:K,dist:30,target:Q.clone(),goal:{az:F,el:K,dist:30,target:Q.clone()},zoom:1,focus:null,pan:new V,framed:Q.clone()},le={az:F,el:K,zoom:1,pan:new V},Ae=(T,Y)=>Y+((T-Y)%360+540)%360-180;let b=1,G=1,X=0,Z=0;const W=new V,he=new V,me=new V,ge=new V;function Ue(T,Y){const ee=On(T),re=On(Y);ge.set(-Math.sin(ee)*Math.cos(re),-Math.sin(re),-Math.cos(ee)*Math.cos(re)),he.set(Math.cos(ee),0,-Math.sin(ee)),me.crossVectors(he,ge)}function He(T,Y,ee,re){Ue(Y,ee);const pe=T.getCenter(new V),Fe=Math.max(.3,(G-X-Z)/G),qe=Math.tan(On(x.fov/2))*re*Fe,Ke=Math.tan(On(x.fov/2))*x.aspect*re;let nt=0;for(let bt=0;bt<8;bt++){W.set(bt&1?T.max.x:T.min.x,bt&2?T.max.y:T.min.y,bt&4?T.max.z:T.min.z).sub(pe);const Vn=W.dot(ge);nt=Math.max(nt,Math.abs(W.dot(he))/Ke-Vn,Math.abs(W.dot(me))/qe-Vn)}return{dist:nt,center:pe}}function Ne(){const T=H.focus;let Y,ee=.96;const re=E.elevation,pe=E.wallHeight;if(T?.kind==="room"){const nt=e.rooms.find(bt=>bt.id===T.id);Y=new _i(new V(nt.x,re,nt.z),new V(nt.x+nt.w,re+pe*.75,nt.z+nt.d)),ee=.84}else if(T?.kind==="ac"){const nt=ae.get(T.id),bt=nt.group.getWorldPosition(new V),Vn=new V(0,0,1).applyQuaternion(nt.group.quaternion);Y=new _i().setFromCenterAndSize(new V(bt.x+Vn.x*1.3,re+1.25,bt.z+Vn.z*1.3),new V(3.6,2.6,3.6)),ee=.92}else{const nt=E.bounds;Y=new _i(new V(nt.minX,re,nt.minZ),new V(nt.maxX,re+pe*.8,nt.maxZ))}const{dist:Fe,center:qe}=He(Y,H.goal.az,H.goal.el,ee);H.goal.dist=Fe*H.zoom,H.framed.copy(qe);const Ke=E.bounds;H.goal.target.copy(qe).add(H.pan),H.goal.target.x=na(H.goal.target.x,Ke.minX-ia,Ke.maxX+ia),H.goal.target.z=na(H.goal.target.z,Ke.minZ-ia,Ke.maxZ+ia),H.pan.subVectors(H.goal.target,qe)}function Ye(T,Y,ee){const re=On(H.goal.az),pe=2*ee*Math.tan(On(x.fov/2))/G,Fe=-Y*pe/Math.max($2,Math.sin(On(H.goal.el)));return{x:Math.cos(re)*T*pe-Math.sin(re)*Fe,z:-Math.sin(re)*T*pe-Math.cos(re)*Fe}}let xt=!1;function Rt(){const T=Math.abs(Ae(H.goal.az,F)-F)>1||Math.abs(H.goal.el-K)>1||Math.abs(H.zoom-1)>.01||H.pan.lengthSq()>.01;T!==xt&&(xt=T,a(T))}function Te(){H.focus?.kind!=="ac"&&(le.az=H.goal.az,le.el=H.goal.el),H.focus||(le.zoom=H.zoom,le.pan.copy(H.pan)),Rt()}function It(T,Y=!1){const ee=on||Gn||performance.now()<Ki,re=Y?1:1-Math.exp(-T*(ee?28:5.5)),pe=H.goal,Fe=Math.abs(pe.az-H.az)+Math.abs(pe.el-H.el)+Math.abs(pe.dist-H.dist)*2+H.target.distanceTo(pe.target)*4,qe=G/(2*Math.tan(On(x.fov)/2)),Ke=_*.5;B=(On(Math.abs(pe.az-H.az)+Math.abs(pe.el-H.el))*re*Ke/H.dist+Math.abs(pe.dist-H.dist)*re/H.dist*(Ke/H.dist)+H.target.distanceTo(pe.target)*re/H.dist)*qe,H.az+=(pe.az-H.az)*re,H.el+=(pe.el-H.el)*re,H.dist+=(pe.dist-H.dist)*re,H.target.lerp(pe.target,re),Ue(H.az,H.el),x.position.copy(H.target).addScaledVector(ge,-H.dist),x.up.set(0,1,0),x.lookAt(H.target);const nt=On(H.az);for(const{house:bt}of L.values())bt.view(Math.sin(nt),Math.cos(nt));return Qe(H.az),Fe>.002}function gt(T){let Y=!1;for(const{house:ee}of L.values()){const re=ee.update(T);re&&(Y=!0),re==="stopped"&&(M=!0)}return Y}function tt(T={}){let Y=0;for(const[ee,re]of q)re.apply(t.state.lights[ee],{...T,delay:T.stagger?.25+Y++*.06:0});for(const[ee,re]of ae)re.apply(t.state.acs[ee],T);Xt()}const rt=t.on(T=>{T.type!=="tick"&&(T.type==="light"?q.get(T.id).apply(t.state.lights[T.id]):T.type==="ac"?ae.get(T.id).apply(t.state.acs[T.id]):tt(),Xt())}),Ze=new ay,Ee=new xe;let at=null,Oe=null;function Et(T,{zones:Y=!1}={}){const ee=n.getBoundingClientRect();Ee.set((T.clientX-ee.left)/ee.width*2-1,-((T.clientY-ee.top)/ee.height)*2+1),Ze.setFromCamera(Ee,x);const re=Ze.intersectObjects(be,!1),pe=re.find(Fe=>Fe.object.userData.kind!=="room");if(pe)return pe.object.userData;if(Y){const Fe=[...U].filter(([Ke])=>Ke.startsWith(`${E.id}|`)).map(([,Ke])=>Ke);let qe=null;for(const Ke of Ze.intersectObjects(Fe,!1)){const nt=Ke.object.userData;if(!nt.mask||!Ke.uv)continue;const bt=Math.min(nt.W-1,Math.floor(Ke.uv.x*nt.W)),Vn=Math.min(nt.H-1,Math.floor((1-Ke.uv.y)*nt.H));nt.mask[bt+Vn*nt.W]&&(!qe||Ke.object.renderOrder>qe.renderOrder)&&(qe=Ke.object)}if(qe)return{kind:"group",id:qe.userData.id,x:T.clientX-ee.left,y:T.clientY-ee.top}}return re.length?re[0].object.userData:null}const Ft=36;function mn(T){const Y=n.getBoundingClientRect(),ee=T.clientX-Y.left,re=T.clientY-Y.top;Ee.set(ee/Y.width*2-1,-(re/Y.height)*2+1),Ze.setFromCamera(Ee,x);const pe=new Map;for(const Fe of Ze.intersectObjects(be,!1)){const qe=Fe.object.userData;qe.kind!=="room"&&pe.set(`${qe.kind}|${qe.id}`,{kind:qe.kind,id:qe.id,d:0})}for(const Fe of[...q.values(),...ae.values()]){if(!Fe.group.visible||(Fe.anchor(W).project(x),W.z>1))continue;const qe=Math.hypot((W.x*.5+.5)*b-ee,(-W.y*.5+.5)*G-re),Ke=Fe.hit.userData,nt=`${Ke.kind}|${Ke.id}`;qe<Ft&&(!pe.has(nt)||pe.get(nt).d>qe)&&pe.set(nt,{kind:Ke.kind,id:Ke.id,d:qe})}return[...pe.values()].sort((Fe,qe)=>Fe.d-qe.d)}function St(T){return T?.kind==="light"?q.get(T.id):T?.kind==="ac"?ae.get(T.id):null}function yt(T){const Y=St(T);return Y?(Y.anchor(W).project(x),{x:(W.x*.5+.5)*b,y:(-W.y*.5+.5)*G}):null}function jt(T,Y){for(const[ee,re]of U)ee.endsWith(`|${T}`)&&(re.userData.goal=Y?1:N)}function wn(T){if(at?.kind===T?.kind&&at?.id===T?.id)return;const ee=St(at);ee&&(ee.hoverGoal=0),at?.kind==="group"&&jt(at.id,!1),at=T&&T.kind!=="room"?T:null;const re=St(at);re&&(re.hoverGoal=1),at?.kind==="group"&&jt(at.id,!0),n.style.cursor=at?"pointer":Oe?.moved?"grabbing":"grab",i(at?{...at,...yt(at)}:null),Xt()}const Bt=new Map;let on=null,Gn=null,Zi=null,li=0,Ki=0;const lr=()=>{const[T,Y=T]=Bt.values();return[T,Y]},Ut=()=>{const[T,Y]=lr();return Math.max(1,Math.hypot(T.x-Y.x,T.y-Y.y))},rn=(T,Y)=>{const ee=n.getBoundingClientRect();return{x:T-ee.left-b/2,y:Y-ee.top-G/2-(X-Z)/2}},ci=()=>{const[T,Y]=lr();return rn((T.x+Y.x)/2,(T.y+Y.y)/2)},fs=T=>{const Y=Ye(T.x,T.y,H.goal.dist);return{x:H.goal.target.x+Y.x,z:H.goal.target.z+Y.z}};function bo(T,Y){const ee=Ye(Y.x,Y.y,H.goal.dist);H.pan.set(T.x-ee.x-H.framed.x,0,T.z-ee.z-H.framed.z),Ne(),Te(),Xt()}function Ji(T,Y,ee){H.zoom=na(T,V2,W2),Ne(),bo(Y,ee)}function ps(){on={fingers:Math.min(2,Bt.size),spread:Ut(),zoom:H.zoom,spot:fs(ci())}}const _p=()=>Ji(on.zoom*on.spread/Ut(),on.spot,ci());m("pointerdown",T=>{n.setPointerCapture(T.pointerId),Bt.set(T.pointerId,{x:T.clientX,y:T.clientY});const Y=T.pointerType==="mouse"&&(T.button===1||T.button===2||T.shiftKey);if(Bt.size===2||Y){ps(),Oe=null,wn(null),Y&&(n.style.cursor="grabbing");return}if(Bt.size>2)return;Oe={x:T.clientX,y:T.clientY,az:H.goal.az,el:H.goal.el,moved:!1};const ee=o?Et(T,{zones:!0}):null,re=l?mn(T):[];if(ee&&ee.kind!=="room"||re.length>1){const pe=Oe,Fe={x:T.clientX,y:T.clientY};pe.hold=setTimeout(()=>{Oe!==pe||pe.moved||(pe.held=!0,re.length>1?l(re,Fe,"hold"):(St(ee)?.bump?.(),o(ee)),Xt())},450)}}),m("pointermove",T=>{if(Bt.has(T.pointerId)&&Bt.set(T.pointerId,{x:T.clientX,y:T.clientY}),on){Bt.size>=on.fingers&&_p();return}if(Oe){const Y=T.clientX-Oe.x,ee=T.clientY-Oe.y;!Oe.moved&&Math.hypot(Y,ee)>5&&(Oe.moved=!0,clearTimeout(Oe.hold),wn(null),n.style.cursor="grabbing"),Oe.moved&&(H.goal.az=Oe.az-Y*.35,H.goal.el=na(Oe.el+ee*.3,H2,G2),Ne(),Te(),Xt());return}wn(Et(T,{zones:!0}))}),m("pointerup",T=>{if(Bt.delete(T.pointerId),on){Bt.size?Bt.size>=2&&ps():(on=null,n.style.cursor="grab");return}if(!Oe)return;const Y=Oe.moved||Oe.held;if(clearTimeout(Oe.hold),Oe=null,n.style.cursor="grab",Y)return;if(l){const re=mn(T);if(re.length>1){l(re,{x:T.clientX,y:T.clientY},"tap"),Xt();return}}const ee=Et(T);if(!ee){s(null);return}ee.kind==="light"&&q.get(ee.id).bump(),s(ee),Xt()}),m("pointercancel",T=>{Bt.delete(T.pointerId),Bt.size?on&&Bt.size>=2&&ps():(on=null,n.style.cursor="grab"),Oe&&clearTimeout(Oe.hold),Oe=null}),m("contextmenu",T=>T.preventDefault()),m("pointerleave",()=>{Oe||wn(null)}),m("wheel",T=>{T.preventDefault();const Y=T.ctrlKey||T.metaKey,ee=T.deltaMode===1||T.deltaX===0&&T.wheelDeltaY!==0&&T.wheelDeltaY%120===0;T.timeStamp-li>160&&(Zi=ee?"zoom":"pan"),li=T.timeStamp,Ki=performance.now()+200;const re=T.deltaMode===1?16:1;if(Y||Zi==="zoom"){const Fe=rn(T.clientX,T.clientY);Ji(H.zoom*Math.exp(T.deltaY*re*(Y?.0075:.0015)),fs(Fe),Fe);return}const pe=Ye(T.deltaX*re,T.deltaY*re,H.goal.dist);H.pan.x+=pe.x,H.pan.z+=pe.z,Ne(),Te(),Xt()},{passive:!1}),m("gesturestart",T=>{if(Bt.size)return;T.preventDefault();const Y=rn(T.clientX,T.clientY);Gn={zoom:H.zoom,spot:fs(Y),m:Y}}),m("gesturechange",T=>{Gn&&(T.preventDefault(),Ji(Gn.zoom/T.scale,Gn.spot,Gn.m))}),m("gestureend",()=>{Gn=null}),n.style.cursor="grab";let hi=0,Oa=0,Ns=0,So=!1,Kc=F;function Xt(T=2){Ns=Math.max(Ns,T),So&&!hi&&(Oa=performance.now(),hr=0,hi=requestAnimationFrame(ka))}let cr=0,hr=0;function xp(T){if(!(f.maxFps>0))return!1;const Y=1e3/f.maxFps;return cr+=hr?T-hr:Y,hr=T,cr<Y-1.5?!0:(cr=Math.min(cr-Y,Y),!1)}const Fa=.08,yp=.5,Eo=()=>Math.min(window.devicePixelRatio||1,f.pixelRatio),Jc=()=>f.motionPixelRatio>0?Math.min(Eo(),f.motionPixelRatio):Eo();let ur=Fa,Os=0;function Qc(T,Y=!1,ee=!1){return!Y&&T===Os?!1:(Os=T,v.setPixelRatio(T),v.setSize(b,G,!1),We?.setPixelRatio(T),We?.setSize(b,G),ut&&(v.getDrawingBufferSize(Ct),ut.setSize(Ct.x,Ct.y,ee)),!0)}function ka(T){if(hi=0,xp(T)){So&&(hi=requestAnimationFrame(ka));return}const Y=Math.min(.05,(T-Oa)/1e3);Oa=T;let ee=It(Y);ur=ee&&B>=yp||Oe?0:ur+Y;const re=ur<Fa?Jc():Eo(),pe=re>Os&&Os>0&&f.sharpFade>0&&!!ut&&f.glow&&f.glowLite;Qc(re,!1,pe)&&(ee=!0,pe&&ut.startFade(f.sharpFade)),ut?.fading&&(ee=!0),ee=gt(Y)||ee;for(const Fe of q.values())ee=Fe.update(Y)||ee;for(const Fe of ae.values())ee=Fe.update(Y)||ee;ee=ie.update(Y)||ee;for(const Fe of U.values()){const qe=Fe.material.opacity,Ke=Fe.userData.goal;Math.abs(qe-Ke)>.005?(Fe.material.opacity=qe+(Ke-qe)*(1-Math.exp(-Y*8)),ee=!0):qe!==Ke&&(Fe.material.opacity=Ke,ee=!0)}if(S>0||!ee&&(M||Math.abs(H.az-Kc)>1)){if(S>0||M)for(const Fe of de)Fe.needsUpdate=!0;v.shadowMap.needsUpdate=!0,S=Math.max(0,S-1),M=!1,Kc=H.az,ee=!0}(ee||Ns>0)&&(Ii(Y),Ns=Math.max(0,Ns-1),at&&ee&&i({...at,...yt(at)})),So&&(ee||Ns>0||Os!==Eo())&&(hi=requestAnimationFrame(ka))}function dr(){const T=n.getBoundingClientRect();!T.width||!T.height||(b=T.width,G=T.height,Qc(ur<Fa?Jc():Eo(),!0),x.aspect=b/G,x.setViewOffset(b,G,0,-(X-Z)/2,b,G),x.updateProjectionMatrix(),Ne(),Xt(3))}const fr={lights:q,acs:ae,zoneMeshes:U,setInsets(T,Y){X=T,Z=Y,dr()},resize:dr,get level(){return E.id},setLevel(T){const Y=y.get(T);!Y||Y===E||(E=Y,ue(),H.focus&&th(H.focus)!==E.id&&(H.focus=null),Qe(H.az),Ne(),Te(),Xt(4),r(E.id))},focus(T){const Y=T&&th(T);Y&&Y!==E.id&&fr.setLevel(Y),H.focus=T,H.zoom=T?1:le.zoom,T?H.pan.set(0,0,0):H.pan.copy(le.pan),H.goal.az=Ae(T?.kind==="ac"?eh(ae.get(T.id).cfg):le.az,H.goal.az),H.goal.el=T?.kind==="ac"?30:le.el,Ne(),Rt(),Xt()},setTimers(T){let Y=!1;for(const[ee,re]of q)Y=re.setTimer(T.get(ee)||null)||Y;Y&&Xt(2)},setPresence(T,Y){ie.set(T,Y),q.get(T)?.apply({on:!!(Y?.present||Y?.inBed),brightness:1,temp:6500,color:"#7fd4ff"}),Xt(3)},setGraphics(T){const Y=f.batch;if(Object.assign(f,T),("pixelRatio"in T||"motionPixelRatio"in T)&&dr(),("glow"in T||"glowLite"in T)&&f.glow&&(f.glowLite?_t():pt()),"glowSamples"in T&&ut&&(ut.dispose(),ut=null),f.glowLite&&We&&$e(),"shadowMix"in T&&f.shadowMix!==!1&&(fe.castShadow=f.sunShadows),"lampShadows"in T||"lampShadowCap"in T||"lightBudget"in T||"shadowMix"in T){et="",Se();for(const ee of de)ee.needsUpdate=!0}if("sunShadows"in T&&(fe.castShadow=f.sunShadows),"sunDetail"in T&&(fe.shadow.mapSize.setScalar(f.sunDetail),fe.shadow.map?.dispose(),fe.shadow.map=null),"windowLight"in T)for(const{beam:ee}of Ve)ee.visible=f.windowLight;return S=3,v.shadowMap.needsUpdate=!0,Xt(4),"antialias"in T&&T.antialias!==v.getContextAttributes()?.antialias||"batch"in T&&!!T.batch!=!!Y||"fastShaders"in T&&!!T.fastShaders!==g.oneTapLampShadows||"lightCull"in T&&!!T.lightCull!==g.lightCull},get graphics(){return{...f,drawnPixelRatio:v.getPixelRatio(),size:[Math.round(b),Math.round(G)],fault:Yi}},measure(T=3){return new Promise(Y=>{const ee=H.goal.az;let re=0;const pe=performance.now(),Fe=qe=>{re++,H.goal.az=ee+(qe-pe)/1e3*40,Ne(),Xt(2),qe-pe<T*1e3?requestAnimationFrame(Fe):(H.goal.az=ee,Ne(),Xt(3),Y(Math.round(re/(qe-pe)*1e4)/10))};requestAnimationFrame(Fe)})},bench(T=4){return new Promise(Y=>{const ee=H.goal.az;zt=[],sn=[],v.info.autoReset=!1;const re=performance.now(),pe=(qe,Ke)=>{const nt=[...qe].sort((bt,Vn)=>bt-Vn);return nt.length?Math.round(nt[Math.min(nt.length-1,Math.floor(nt.length*Ke))]*10)/10:null},Fe=qe=>{if(H.goal.az=ee+(qe-re)/1e3*40,Ne(),Xt(2),qe-re<T*1e3){requestAnimationFrame(Fe);return}const Ke=zt,nt=sn,bt=nt.slice(1).map((Vn,Mp)=>Vn-nt[Mp]);zt=null,v.info.autoReset=!0,H.goal.az=ee,Ne(),Xt(3),Y({fps:Math.round(nt.length/((qe-re)/1e3)*10)/10,frameMed:pe(bt,.5),frameP90:pe(bt,.9),frameP99:pe(bt,.99),maxFps:f.maxFps||0,cpuMed:pe(Ke,.5),cpuP90:pe(Ke,.9),calls:Dt.calls,tris:Dt.tris,programs:v.info.programs?.length,lights:Ie?.filter(Vn=>Vn.visible&&Ot(Vn)).length??null,fastShaders:{...gc},renderPixelRatio:Os,graphics:fr.graphics})};requestAnimationFrame(Fe)})},setSun(T){Mt=T&&Number.isFinite(T.azimuth)&&Number.isFinite(T.elevation)?T:null,mt(),S=2,Xt(3)},setGroups(T){for(const Y of U.values())Y.parent?.remove(Y),Y.material.map?.dispose(),Y.material.dispose(),Y.geometry.dispose();U.clear();for(const Y of e.levels){const{group:ee,meshes:re}=v2(e,T,Y);L.get(Y.id).group.add(ee);for(const[pe,Fe]of re)Fe.userData.goal=N,Fe.material.opacity=N,U.set(`${Y.id}|${pe}`,Fe)}Xt(3)},showGroup(T,Y){for(const[ee,re]of U)ee.endsWith(`|${T}`)&&(re.userData.goal=Y?1:N);Xt()},highlight(T,Y){const ee=q.get(T);return ee?(ee.cfg.level!==E.id&&fr.setLevel(ee.cfg.level),ee.highlight(Y),Xt(),!0):!1},resetView(){le.az=F,le.el=K,le.zoom=1,le.pan.set(0,0,0),H.zoom=1,H.pan.set(0,0,0),H.goal.az=Ae(H.focus?.kind==="ac"?eh(ae.get(H.focus.id).cfg):F,H.goal.az),H.goal.el=H.focus?.kind==="ac"?30:K,Ne(),Rt(),Xt()},intro(){tt({instant:!0});for(const T of q.values())T.level=0,T.write();for(const T of ae.values())T.power=0;tt({stagger:!0}),Ne(),H.az=H.goal.az-16,H.el=H.goal.el+9,H.dist=H.goal.dist*1.28,H.target.copy(H.goal.target),Xt(4)},setRunning(T){So=T,T?Xt(4):hi&&(cancelAnimationFrame(hi),hi=0)},renderer:v,dispose({keepRenderer:T=!1}={}){rt(),p.abort(),So=!1,hi&&cancelAnimationFrame(hi),hi=0,$e(),ht?.dispose(),ut?.dispose();for(const re of z)re.dispose();if(!T){v.dispose(),v.forceContextLoss();return}const Y=new Set,ee=re=>{re&&!Y.has(re)&&(Y.add(re),re.dispose())};w.traverse(re=>{ee(re.geometry);for(const pe of[].concat(re.material||[]))if(!xy(pe)){for(const Fe of Object.values(pe))Fe?.isTexture&&!Fe.userData.shared&&ee(Fe);ee(pe)}re.isLight&&re.shadow?.map&&re.shadow.dispose()}),w.environment?.isTexture&&ee(w.environment),w.background?.isTexture&&ee(w.background)},settle(T=6){for(let Y=0;Y<T;Y+=.05){It(.05),gt(.05);for(const ee of q.values())ee.update(.05);for(const ee of ae.values())ee.update(.05)}for(const Y of de)Y.needsUpdate=!0;v.shadowMap.needsUpdate=!0,Ii(0)}},eh=T=>F+(X2[T.wall]??0);function th(T){return T.kind==="room"?e.rooms.find(Y=>Y.id===T.id)?.level:(T.kind==="ac"?ae:q).get(T.id)?.cfg.level}return tt({instant:!0}),dr(),It(0,!0),fr}const X2={north:-14,west:14,south:0,east:0};function k(n,e,...t){const[i,...s]=n.split("."),o=document.createElement(i||"div");s.length&&(o.className=s.join(" ")),e&&(e instanceof Node||typeof e!="object"||Array.isArray(e))&&(t.unshift(e),e=null);for(const[l,r]of Object.entries(e||{}))if(!(r==null||r===!1))if(l.startsWith("on"))o.addEventListener(l.slice(2),r);else if(l==="style")Object.assign(o.style,r);else if(l==="vars")for(const[a,h]of Object.entries(r))o.style.setProperty(a,h);else Qf.has(l)?o.setAttribute(l,r===!0?"":hn(String(r))):o.setAttribute(l,r===!0?"":r);for(const l of t.flat(1/0))l==null||l===!1||o.append(l instanceof Node?l:document.createTextNode(hn(String(l))));return o}const Bn=(n,e,t)=>Math.min(t,Math.max(e,n));function sa({min:n,max:e,step:t=1,value:i,gradient:s,compact:o=!1,labels:l,onInput:r,detent:a=t}){const h=k("div.slider-fill"),c=k("div.slider-thumb"),u=k("div.slider-track",{vars:{"--gradient":s}},h,c),d=k(`div.slider${o?".compact":""}`,u,l?k("div.slider-scale",k("span",l[0]),k("span",l[1])):null);let f=i;const g=w=>{f=w,v(),r(f)},v=()=>{d.style.setProperty("--p",String(Bn((f-n)/(e-n),0,1)))};new ResizeObserver(()=>d.style.setProperty("--track-w",`${u.clientWidth}px`)).observe(u);const p=w=>{const x=u.getBoundingClientRect(),C=x.height,I=Bn((w.clientX-x.left-C/2)/(x.width-C),0,1),D=n+I*(e-n);return Bn(Math.round(D/t)*t,n,e)};u.addEventListener("pointerdown",w=>{u.setPointerCapture(w.pointerId),d.classList.add("dragging");const x=p(w);x!==f&&g(x)}),u.addEventListener("pointermove",w=>{if(!d.classList.contains("dragging"))return;const x=p(w);x!==f&&g(x)});const m=()=>d.classList.remove("dragging");return u.addEventListener("pointerup",m),u.addEventListener("pointercancel",m),v(),{el:d,set(w){w!==f&&!d.classList.contains("dragging")&&(f=w,v())}}}function q2(n,e,t,{onClose:i}={}){const s=k("div.menu");let o=!1;const l=()=>{o||(o=!0,document.removeEventListener("pointerdown",r,!0),document.removeEventListener("keydown",a,!0),s.classList.add("closing"),setTimeout(()=>s.remove(),150),i?.())},r=p=>{s.contains(p.target)||(e.contains(p.target)&&p.stopPropagation(),l())},a=p=>{p.key==="Escape"&&(p.stopPropagation(),l())};for(const p of t){if(p==="-"){s.append(k("hr"));continue}s.append(k(`button${p.selected?".selected":""}`,{onclick:()=>{l(),p.action()}},k("span",p.label),p.icon))}n.append(s);const h=n.getBoundingClientRect(),c=e.getBoundingClientRect(),u=s.offsetWidth,d=s.offsetHeight,f=c.top-h.top<d+16,g=Bn(c.right-h.left-u,10,h.width-u-10);s.style.left=`${g}px`,s.style.top=f?`${c.bottom-h.top+8}px`:`${c.top-h.top-d-8}px`;const v=Bn((c.left+c.width/2-h.left-g)/u*100,10,90);return s.style.setProperty("--origin",`${v}% ${f?"0%":"100%"}`),setTimeout(()=>{document.addEventListener("pointerdown",r,!0),document.addEventListener("keydown",a,!0)},0),l}function j2(n){const e=parseInt(String(n).replace("#",""),16);if(Number.isNaN(e))return null;const t=(e>>16&255)/255,i=(e>>8&255)/255,s=(e&255)/255,o=Math.max(t,i,s),l=o-Math.min(t,i,s);let r=0;return l>0&&(o===t?r=(i-s)/l%6:o===i?r=(s-t)/l+2:r=(t-i)/l+4,r=(r*60+360)%360),{h:r,s:o===0?0:l/o,v:o}}function Nl(n,e,t=1){const i=s=>{const o=(s+n/60)%6;return Math.round((t-t*e*Math.max(0,Math.min(o,4-o,1)))*255).toString(16).padStart(2,"0")};return`#${i(5)}${i(3)}${i(1)}`}const Ol=.12;function Y2({value:n,onInput:e}){const t=k("div.pad-thumb"),i=k("div.pad",{role:"slider",tabindex:0,"aria-label":"Colour"},t);let s=!1;const o=(h,c,u)=>{i.classList.remove("empty"),t.style.left=`${h*100}%`,t.style.top=`${c*100}%`,t.style.background=u},l=h=>{const c=h&&j2(h);if(!c){i.classList.add("empty");return}o(c.h/360,Bn((1-c.s)/(1-Ol),0,1),Nl(c.h,c.s,1))},r=h=>{const c=i.getBoundingClientRect(),u=Bn((h.clientX-c.left)/c.width,0,1),d=Bn((h.clientY-c.top)/c.height,0,1),f=Nl(Math.min(359.9,u*360),1-d*(1-Ol),1);o(u,d,f),e(f)};i.addEventListener("pointerdown",h=>{try{i.setPointerCapture(h.pointerId)}catch{}s=!0,i.classList.add("dragging"),r(h)}),i.addEventListener("pointermove",h=>{s&&r(h)});const a=()=>{s=!1,i.classList.remove("dragging")};return i.addEventListener("pointerup",a),i.addEventListener("pointercancel",a),i.addEventListener("keydown",h=>{const c={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[h.key];if(!c)return;h.preventDefault();const u=Bn((parseFloat(t.style.left)||0)/100+c[0],0,1),d=Bn((parseFloat(t.style.top)||0)/100+c[1],0,1),f=Nl(Math.min(359.9,u*360),1-d*(1-Ol),1);o(u,d,f),e(f)}),l(n),{el:i,set(h){s||l(h)}}}/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z2={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const up=([n,e,t])=>{const i=document.createElementNS("http://www.w3.org/2000/svg",n);return Object.keys(e).forEach(s=>{i.setAttribute(s,String(e[s]))}),t?.length&&t.forEach(s=>{const o=up(s);i.appendChild(o)}),i},K2=(n,e={})=>{const i={...Z2,...e};return up(["svg",i,n])};/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J2=[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q2=[["path",{d:"M18 17.5a2.5 2.5 0 1 1-4 2.03V12"}],["path",{d:"M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 8h12"}],["path",{d:"M6.6 15.572A2 2 0 1 0 10 17v-5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eM=[["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2"}],["path",{d:"M10 4v4"}],["path",{d:"M2 8h20"}],["path",{d:"M6 4v4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tM=[["path",{d:"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"}],["path",{d:"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nM=[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iM=[["path",{d:"M2 10v3"}],["path",{d:"M6 6v11"}],["path",{d:"M10 3v18"}],["path",{d:"M14 8v7"}],["path",{d:"M18 5v13"}],["path",{d:"M22 10v3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sM=[["path",{d:"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"}],["path",{d:"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"}],["path",{d:"M12 4v6"}],["path",{d:"M2 18h20"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oM=[["circle",{cx:"18.5",cy:"17.5",r:"3.5"}],["circle",{cx:"5.5",cy:"17.5",r:"3.5"}],["circle",{cx:"15",cy:"5",r:"1"}],["path",{d:"M12 17.5V14l-3-3 4-3 2 3h2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rM=[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fl=[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],["path",{d:"m3.3 7 8.7 5 8.7-5"}],["path",{d:"M12 22V12"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aM=[["path",{d:"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"}],["circle",{cx:"12",cy:"13",r:"3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lM=[["path",{d:"M20 6 9 17l-5-5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cM=[["path",{d:"m6 9 6 6 6-6"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hM=[["path",{d:"m15 18-6-6 6-6"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uM=[["path",{d:"m9 18 6-6-6-6"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dM=[["path",{d:"m18 15-6-6-6 6"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fM=[["path",{d:"m17 11-5-5-5 5"}],["path",{d:"m17 18-5-5-5 5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pM=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mM=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gM=[["path",{d:"M12 6v6l4 2"}],["circle",{cx:"12",cy:"12",r:"10"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vM=[["line",{x1:"15",x2:"15",y1:"12",y2:"18"}],["line",{x1:"12",x2:"18",y1:"15",y2:"15"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _M=[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xM=[["path",{d:"M10 12h.01"}],["path",{d:"M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"}],["path",{d:"M2 20h20"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yM=[["path",{d:"M11 20H2"}],["path",{d:"M11 4.562v16.157a1 1 0 0 0 1.242.97L19 20V5.562a2 2 0 0 0-1.515-1.94l-4-1A2 2 0 0 0 11 4.561z"}],["path",{d:"M11 4H8a2 2 0 0 0-2 2v14"}],["path",{d:"M14 12h.01"}],["path",{d:"M22 20h-3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MM=[["path",{d:"M12 15V3"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["path",{d:"m7 10 5 5 5-5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wM=[["path",{d:"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"}],["path",{d:"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kl=[["path",{d:"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"}],["path",{d:"M12 12v.01"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bM=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 3v18"}],["path",{d:"M3 7.5h4"}],["path",{d:"M3 12h18"}],["path",{d:"M3 16.5h4"}],["path",{d:"M17 3v18"}],["path",{d:"M17 7.5h4"}],["path",{d:"M17 16.5h4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SM=[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EM=[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TM=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{d:"M2 12h20"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AM=[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CM=[["path",{d:"M9.5 13.866a4 4 0 0 1 5 .01"}],["path",{d:"M12 17h.01"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}],["path",{d:"M7 10.754a8 8 0 0 1 10 0"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RM=[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LM=[["path",{d:"M12 2v5"}],["path",{d:"M14.829 15.998a3 3 0 1 1-5.658 0"}],["path",{d:"M20.92 14.606A1 1 0 0 1 20 16H4a1 1 0 0 1-.92-1.394l3-7A1 1 0 0 1 7 7h10a1 1 0 0 1 .92.606z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PM=[["path",{d:"M10.293 2.293a1 1 0 0 1 1.414 0l2.5 2.5 5.994 1.227a1 1 0 0 1 .506 1.687l-7 7a1 1 0 0 1-1.687-.506l-1.227-5.994-2.5-2.5a1 1 0 0 1 0-1.414z"}],["path",{d:"m14.207 4.793-3.414 3.414"}],["path",{d:"M3 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"}],["path",{d:"m9.086 6.5-4.793 4.793a1 1 0 0 0-.18 1.17L7 18"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DM=[["path",{d:"M12 10v12"}],["path",{d:"M17.929 7.629A1 1 0 0 1 17 9H7a1 1 0 0 1-.928-1.371l2-5A1 1 0 0 1 9 2h6a1 1 0 0 1 .928.629z"}],["path",{d:"M9 22h6"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IM=[["path",{d:"M12 12v6"}],["path",{d:"M4.077 10.615A1 1 0 0 0 5 12h14a1 1 0 0 0 .923-1.385l-3.077-7.384A2 2 0 0 0 15 2H9a2 2 0 0 0-1.846 1.23Z"}],["path",{d:"M8 20a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UM=[["path",{d:"M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"}],["path",{d:"M20.054 15.987H3.946"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NM=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OM=[["path",{d:"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"}],["path",{d:"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Md=[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FM=[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kM=[["path",{d:"M3 5h.01"}],["path",{d:"M3 12h.01"}],["path",{d:"M3 19h.01"}],["path",{d:"M8 5h13"}],["path",{d:"M8 12h13"}],["path",{d:"M8 19h13"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zM=[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BM=[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HM=[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GM=[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VM=[["path",{d:"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"}],["path",{d:"M7 11h10"}],["path",{d:"M7 15h6"}],["path",{d:"M7 7h8"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WM=[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $M=[["path",{d:"M5 12h14"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XM=[["path",{d:"M17 17H4a2 2 0 0 1-2-2V5c0-1.5 1-2 1-2"}],["path",{d:"M22 15V5a2 2 0 0 0-2-2H9"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m2 2 20 20"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qM=[["path",{d:"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jM=[["path",{d:"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YM=[["rect",{x:"14",y:"3",width:"5",height:"18",rx:"1"}],["rect",{x:"5",y:"3",width:"5",height:"18",rx:"1"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZM=[["path",{d:"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wd=[["path",{d:"M12 22v-5"}],["path",{d:"M9 8V2"}],["path",{d:"M15 8V2"}],["path",{d:"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KM=[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JM=[["path",{d:"M12 2v10"}],["path",{d:"M18.4 6.6a9 9 0 1 1-12.77.04"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bd=[["path",{d:"M19.07 4.93A10 10 0 0 0 6.99 3.34"}],["path",{d:"M4 6h.01"}],["path",{d:"M2.29 9.62A10 10 0 1 0 21.31 8.35"}],["path",{d:"M16.24 7.76A6 6 0 1 0 8.23 16.67"}],["path",{d:"M12 18h.01"}],["path",{d:"M17.99 11.66A6 6 0 0 1 15.77 16.67"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"m13.41 10.59 5.66-5.66"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QM=[["path",{d:"m15 14 5-5-5-5"}],["path",{d:"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ew=[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tw=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nw=[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iw=[["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6.01 18H6"}],["path",{d:"M10.01 18H10"}],["path",{d:"M15 10v4"}],["path",{d:"M17.84 7.17a4 4 0 0 0-5.66 0"}],["path",{d:"M20.66 4.34a8 8 0 0 0-11.31 0"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sw=[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ow=[["path",{d:"M14 17H5"}],["path",{d:"M19 7h-9"}],["circle",{cx:"17",cy:"17",r:"3"}],["circle",{cx:"7",cy:"7",r:"3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rw=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aw=[["path",{d:"M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"}],["path",{d:"M3 20V4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lw=[["path",{d:"M21 4v16"}],["path",{d:"M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cw=[["path",{d:"M10 5H3"}],["path",{d:"M12 19H3"}],["path",{d:"M14 3v4"}],["path",{d:"M16 17v4"}],["path",{d:"M21 12h-9"}],["path",{d:"M21 19h-5"}],["path",{d:"M21 5h-7"}],["path",{d:"M8 10v4"}],["path",{d:"M8 12H3"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hw=[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2"}],["path",{d:"M12 18h.01"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uw=[["path",{d:"m10 20-1.25-2.5L6 18"}],["path",{d:"M10 4 8.75 6.5 6 6"}],["path",{d:"m14 20 1.25-2.5L18 18"}],["path",{d:"m14 4 1.25 2.5L18 6"}],["path",{d:"m17 21-3-6h-4"}],["path",{d:"m17 3-3 6 1.5 3"}],["path",{d:"M2 12h6.5L10 9"}],["path",{d:"m20 10-1.5 2 1.5 2"}],["path",{d:"M22 12h-6.5L14 15"}],["path",{d:"m4 10 1.5 2L4 14"}],["path",{d:"m7 21 3-6-1.5-3"}],["path",{d:"m7 3 3 6h4"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dw=[["path",{d:"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"}],["path",{d:"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M4 18v2"}],["path",{d:"M20 18v2"}],["path",{d:"M12 4v9"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sd=[["path",{d:"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"}],["path",{d:"M20 2v4"}],["path",{d:"M22 4h-4"}],["circle",{cx:"4",cy:"20",r:"2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fw=[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M12 6h.01"}],["circle",{cx:"12",cy:"14",r:"4"}],["path",{d:"M12 14h.01"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pw=[["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 3h1"}],["path",{d:"M14 21h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v1"}],["path",{d:"M3 14v1"}],["path",{d:"M21 14v1"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mw=[["path",{d:"M8 19H5c-1 0-2-1-2-2V7c0-1 1-2 2-2h3"}],["path",{d:"M16 5h3c1 0 2 1 2 2v10c0 1-1 2-2 2h-3"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gw=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vw=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 3v1"}],["path",{d:"M12 20v1"}],["path",{d:"M3 12h1"}],["path",{d:"M20 12h1"}],["path",{d:"m18.364 5.636-.707.707"}],["path",{d:"m6.343 17.657-.707.707"}],["path",{d:"m5.636 5.636.707.707"}],["path",{d:"m17.657 17.657.707.707"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _w=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 4h.01"}],["path",{d:"M20 12h.01"}],["path",{d:"M12 20h.01"}],["path",{d:"M4 12h.01"}],["path",{d:"M17.657 6.343h.01"}],["path",{d:"M17.657 17.657h.01"}],["path",{d:"M6.343 17.657h.01"}],["path",{d:"M6.343 6.343h.01"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xw=[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yw=[["path",{d:"M12 19h8"}],["path",{d:"m4 17 6-6-6-6"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mw=[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ww=[["circle",{cx:"9",cy:"12",r:"3"}],["rect",{width:"20",height:"14",x:"2",y:"5",rx:"7"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bw=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sw=[["path",{d:"m17 2-5 5-5-5"}],["rect",{width:"20",height:"15",x:"2",y:"7",rx:"2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ew=[["path",{d:"M9 14 4 9l5-5"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tw=[["path",{d:"m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"}],["path",{d:"m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"}],["line",{x1:"8",x2:"8",y1:"2",y2:"5"}],["line",{x1:"2",x2:"5",y1:"8",y2:"8"}],["line",{x1:"16",x2:"16",y1:"19",y2:"22"}],["line",{x1:"19",x2:"22",y1:"16",y2:"16"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Aw=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cw=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ed=[["path",{d:"M3 6h3"}],["path",{d:"M17 6h.01"}],["rect",{width:"18",height:"20",x:"3",y:"2",rx:"2"}],["circle",{cx:"12",cy:"13",r:"5"}],["path",{d:"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rw=[["path",{d:"M12.8 19.6A2 2 0 1 0 14 16H2"}],["path",{d:"M17.5 8a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"M9.8 4.4A2 2 0 1 1 11 8H2"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lw=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pw=[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"11",x2:"11",y1:"8",y2:"14"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]];/**
 * @license lucide v0.544.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dw=[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]],Td={power:JM,screenOff:XM,sun:xw,sofa:dw,film:bM,moon:qM,door:yM,ceiling:LM,pendant:IM,spots:Md,floor:DM,table:PM,strip:Sd,cool:uw,heat:SM,dry:wM,fan:kl,auto:ew,wind:Rw,leaf:OM,down:cM,back:hM,plus:KM,minus:$M,thermo:Mw,sliders:cw,check:lM,home:AM,settings:ow,ac:Q2,folder:EM,plug:wd,dim:_w,bright:vw,tv:Sw,bed:sM,palette:jM,sparkles:Sd,close:Lw,shield:rw,link:FM,copy:_M,chat:VM,book:rM,terminal:yw,rotate:tw,globe:TM,laptop:UM,clock:gM,box:Fl,download:MM,undo:Ew,activity:J2,key:RM,external:nM,camera:aM,stop:gw,homeassistant:CM,phone:hw,radar:bd,ok:mM,alert:pM,next:uM,unlink:Tw,spinner:zM,bridge:iw,bulb:Md,list:kM,trash:bw,fit:sw,redo:QM,map:HM,opening:xM,furniture:tM,layers:NM,stairs:fM,rotateCw:nw,zoomIn:Pw,zoomOut:Dw,split:mw,duplicate:vM,window:eM,room:pw,switch:ww,outlet:wd,ceilingFan:kl,speaker:fw,soundbar:iM,appliance:Fl,washer:Ed,dryer:Ed,fridge:Fl,maximize:GM,minimize:WM,lock:BM,presence:bd,bike:oM,floorFan:kl,volume:Aw,muted:Cw,play:ZM,pause:YM,skipBack:aw,skipFwd:lw,up:dM};function it(n,e=18,t=1.8){const i=K2(Td[n]||Td.sparkles);return i.setAttribute("width",e),i.setAttribute("height",e),i.setAttribute("stroke-width",t),i.classList.add("icon"),i}const xc="house3d:kiosk",yc="house3d-kiosk",Iw=`
  :host { --ha-sidebar-width: 0px !important; --ha-top-app-bar-width: 100% !important;
          --mdc-drawer-width: 0px !important; --mdc-top-app-bar-width: 100% !important; }
  ha-sidebar { display: none !important; }
  ha-drawer { --ha-sidebar-width: 0px !important; --mdc-drawer-width: 0px !important; }
  partial-panel-resolver { --ha-top-app-bar-width: 100% !important; --mdc-top-app-bar-width: 100% !important; }
`,Uw=`
  :host { --header-height: 0px !important; }
  .header, app-header, ha-app-layout > app-header, .toolbar { display: none !important; }
  #view, hui-view-container { padding-top: 0 !important; min-height: 100vh !important; }
`;function dp(){try{const e=(window.parent!==window&&window.parent.document.querySelector("home-assistant"))?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot,i=e?.querySelector("ha-panel-lovelace")?.shadowRoot?.querySelector("hui-root")?.shadowRoot;return{main:e,root:i}}catch{return{}}}function Ad(n,e){if(!n||n.getElementById(yc))return!!n;const t=document.createElement("style");return t.id=yc,t.textContent=e,n.appendChild(t),!0}function Cd(n){n?.getElementById(yc)?.remove()}const Zc=()=>{try{return localStorage.getItem(xc)==="1"}catch{return!1}};function fp(){const{main:n,root:e}=dp(),t=Ad(n,Iw),i=Ad(e,Uw);return t&&i}function pp(){const{main:n,root:e}=dp();Cd(n),Cd(e)}function Nw(){try{const n=window.parent.document.documentElement;window.parent.document.fullscreenElement||n.requestFullscreen?.({navigationUI:"hide"})?.catch?.(()=>{})}catch{}}function Ow(){try{window.parent.document.fullscreenElement&&window.parent.document.exitFullscreen?.()?.catch?.(()=>{})}catch{}}function Fw(){const n=!Zc();try{n?localStorage.setItem(xc,"1"):localStorage.removeItem(xc)}catch{}return n?(Nw(),{on:n,ok:fp()}):(pp(),Ow(),{on:n,ok:!0})}function kw(){if(Zc()){let n=0;const e=setInterval(()=>{(fp()||++n>20)&&clearInterval(e)},250)}window.addEventListener("pagehide",pp)}const zl={cool:"Cool",heat:"Heat",dry:"Dry",fan:"Fan",auto:"Auto"},zw={auto:"Auto",low:"Low",medium:"Medium",high:"High",turbo:"Turbo"},Bw={swing:"Swing",l1:"L1",l2:"L2",l3:"L3",l4:"L4",l5:"L5",off:"Off"},Rd=["#ff5a4f","#ff9a3c","#ffd84a","#5fe08a","#42d6e8","#4f8dff","#8b5cff","#ff5fc4"],Hw="linear-gradient(90deg, #2f7df6 0%, #58b4f5 34%, #f3e2c0 62%, #f6a54a 82%, #f0762c 100%)",Ld="linear-gradient(90deg, #4a4f5e 0%, #b9a98c 45%, #ffe2b0 100%)",Gw="linear-gradient(90deg, #ff9438 0%, #ffbd7a 30%, #ffe2c2 62%, #dfe9ff 100%)",Bl=new Xe("#17274f"),bs=new Xe,Hl=n=>`#${n.getHexString()}`;function Gl(n,e){if(n.type==="bike")return e.on?"Charging":"Not charging";if(!e.on)return"Off";if(n.type==="ceilingFan"){const t=n.hasLight!==!1&&n.lightString!=="off",i=n.fanString!=="off";return t&&i?"On · light and fan":t?"On · light only":i?"On · fan only":"On · strings off"}return n.capabilities.includes("brightness")?`${Math.round(e.brightness*100)}%`:"On"}function Vw(n,e){const t=Bn((n-e.min)/(e.max-e.min),0,1);return bs.set("#1c4fc0").lerp(new Xe("#8a3d12"),t).clone()}function Ww(n,e,t,{onFocus:i,onMenu:s}){const{state:o}=t,l={room:"all",sheet:null,level:e.levels[0].id};let r=null;const a=new Map(e.rooms.map(B=>[B.id,B.name])),h=e.lights.filter(B=>!B.plate&&!B.dumb&&!B.device);let c=new Map,u=new Map;const d=[];function f(B,H){const le=B.members.filter(Ae=>t.lightCfg.get(Ae)?.critical);if(!le.length){p.toggle(B,H);return}for(const Ae of B.members)le.includes(Ae)||t.setLight(Ae,{on:H});N(`${B.name}: left ${le.map(Ae=>t.lightCfg.get(Ae).name).join(", ")} as it is (critical)`)}let g=0;const v=B=>(B?.link?.id||"").startsWith("media_player.");let p=null,m=new Map;const w=new Map(e.rooms.map(B=>[B.id,B.level])),x=e.levels.length>1,C=k("canvas",{tabindex:-1}),I=k("div.tooltip"),D=k("div.home-sub"),O=k("button.round.screen-btn",{title:"Screen off, like its timeout (tap to wake)","aria-label":"Screen off",hidden:!0,onclick:()=>je()},it("screenOff",18,2)),Q=k("button.round",{title:"Edit the plan and its devices","aria-label":"Edit the plan and its devices",onclick:()=>s(Q)},it("settings",17)),_=k("button.round",{title:"Scan a room with photos","aria-label":"Scan a room with photos",onclick:()=>s(_,"scan")},it("camera",17)),y=k("button.round",{title:"Full screen on this device","aria-label":"Full screen",onclick:()=>s(y,"kiosk")},it(Zc()?"minimize":"maximize",17)),E=k("button.round",{title:"Display: layout, graphics, refresh","aria-label":"Display settings",onclick:()=>s(E,"layout")},it("split",17)),F=k("button.ai-badge",{hidden:!0,title:"An AI assistant has access — click to manage","aria-label":"AI access",onclick:()=>s(F,"agent")},it("sparkles",13,2.2),k("span","AI")),K=k("div.scenes"),z=k("div.groups");z.style.display="none";const A=k("div.rooms"),S=k("span.title"),M=k("div.grid"),L=k("section.panel",K,z,A,k("div.list-head",S,k("button.pill",{onclick:()=>ne(!0)},"All on"),k("button.pill",{onclick:()=>ne(!1)},"All off")),k("div.devices",M)),U=k("section.sheet.hidden");U.inert=!0;const $=k("div.panel-toast");function N(B,H=null){$.replaceChildren(...H?[k("span.toast-ai",it("sparkles",13,2.2),H),k("span",B)]:[B]),$.classList.toggle("ai",!!H),$.classList.add("show"),clearTimeout($.timer),$.timer=setTimeout(()=>$.classList.remove("show"),3200)}const te=k("div.confirm.hidden"),q=k("div.ring.hidden"),ie=new Map,de=k("div.floors",{role:"group","aria-label":"Floors",hidden:!x},e.levels.map(B=>{const H=k("span.count.zero","0"),le=k("button.floor",{"aria-label":B.name,onclick:()=>{ze(B.id)}},k("span",B.name),H);return ie.set(B.id,{b:le,count:H}),le})),we=k("button.view-reset",{title:"Reset view","aria-label":"Reset view",onclick:()=>{r?.resetView()}},it("fit",15,2)),se=k("div.card-clip",k("div.stage",C,de,we),k("div.tint"),k("header.top",k("div.home",k("div.home-text",k("div.home-name",{title:e.name},e.name),D)),F,y,E,_,Q,O),I,L,U,$,te,q),oe=k("div.card.booting",k("div.notch"),se);n.replaceChildren(oe);const Ge=new Map;for(const B of e.scenes){const H=k("button.scene",{onclick:()=>{t.applyScene(B.id)}},it(B.icon,19),B.name);Ge.set(B.id,H),K.append(H)}e.scenes.length||(K.style.display="none");const De="house3d:room",Je=120*1e3,j=()=>{try{return localStorage.getItem(De)||null}catch{return null}},Se=B=>{try{B?localStorage.setItem(De,B):localStorage.removeItem(De)}catch{}};let ae=Date.now();for(const B of["pointerdown","keydown","wheel"])n.addEventListener(B,()=>{ae=Date.now()},{capture:!0,passive:!0});function be(){const B=j();B&&ue.has(B)&&l.room!==B&&Qe(B)}setInterval(()=>{!l.sheet&&j()&&Date.now()-ae>Je&&be()},15e3);const ue=new Map;for(const B of[{id:"all",name:"All"},...e.rooms.filter(H=>!H.hidden&&H.active!==!1)]){const H=k("span.count.zero","0"),le=k("button.room",{onclick:()=>{Qe(B.id)}},B.name,H);ue.set(B.id,{b:le,count:H}),A.append(le)}function Qe(B){B!=="all"&&!ue.has(B)||(l.room===B&&(B="all"),l.room=B,pt(),ti(),ue.get(B).b.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"}),i(B==="all"?null:{kind:"room",id:B}))}function ze(B){l.room!=="all"&&w.get(l.room)!==B&&(l.room="all",pt()),r?.setLevel(B),P(B)}function P(B){l.level!==B&&(l.level=B,x&&l.room==="all"&&pt(),ti())}function R(B){return l.room==="all"||B.room===l.room}function ne(B){if(l.room==="all"){t.setAllLights(B);return}for(const H of h)H.room===l.room&&!H.critical&&t.setLight(H.id,{on:B})}let ve,Me=0;function fe(){if(ve!==void 0&&(ve||Date.now()-Me<1e4))return ve;Me=Date.now();const B=An();let H=null;try{H=window.parent?.browser_mod?.browserID||localStorage.getItem("browser_mod-browser-id")}catch{}if(ve=null,!B||!H)return ve;for(const[le,Ae]of Object.entries(B.states))if(le.startsWith("sensor.")&&le.endsWith("_browser_id")&&Ae.state===H){const b=`light.${le.slice(7,-11)}_screen`;if(B.states[b]){ve=b;break}}return ve}function je(){const B=fe();if(!B){N("This screen is not set up in Browser Mod");return}Ui("light","turn_off",{},B).catch(H=>N(`Screen off: ${H.message||H}`))}const Le=new Map;function Ve(B){const H=B.capabilities.includes("brightness"),le=()=>B.capabilities.length>0||v(B)||c.has(B.id),Ae=k("div.tile-sub"),b=Wn?null:k("button.tile-more",{"aria-label":`${B.name} settings`,onclick:W=>{W.stopPropagation(),Ct({kind:"light",id:B.id})}},it("sliders",15)),G=k(`div.tile${H?".dimmable":""}`,{role:"button",tabindex:0,"aria-label":B.name},k("div.bubble",it(B.plate||B.device||B.capabilities.length?B.type:"plug",19)),k("div.tile-text",k("div.tile-name",B.name),Ae),B.critical?k("span.tile-lock",{title:"Critical: All on/off, scenes and groups leave it alone","aria-label":"Critical"},it("lock",14,2.2)):null,b,k("div.tile-level"));let X=null;G.addEventListener("pointerdown",W=>{if(W.target.closest(".tile-more")||W.button!==0)return;G.setPointerCapture(W.pointerId);const he=o.lights[B.id];X={x:W.clientX,y:W.clientY,start:he.on?he.brightness:0,moved:!1,step:null},G.classList.add("pressed"),Wn&&le()&&(X.hold=setTimeout(()=>{!X||X.moved||(X=null,G.classList.remove("pressed"),Ct({kind:"light",id:B.id}))},420))}),G.addEventListener("pointermove",W=>{if(!X)return;const he=W.clientX-X.x;if(Math.hypot(he,W.clientY-X.y)>8&&clearTimeout(X.hold),!X.moved&&H&&Math.abs(he)>6&&Math.abs(he)>Math.abs(W.clientY-X.y)&&(X.moved=!0,G.classList.add("dragging")),X.moved){const me=Bn(X.start+he/G.clientWidth,0,1),ge=Math.round(me*20);ge!==X.step&&(X.step,X.step=ge),t.setLight(B.id,me<.04?{on:!1}:{on:!0,brightness:me})}});const Z=W=>{if(!X)return;const he=!X.moved&&W.type==="pointerup";clearTimeout(X.hold),X=null,G.classList.remove("pressed","dragging"),he&&mt(B.id)};return G.addEventListener("pointerup",Z),G.addEventListener("pointercancel",Z),G.addEventListener("keydown",W=>{(W.key===" "||W.key==="Enter")&&(W.preventDefault(),mt(B.id))}),{el:G,cfg:B,kind:"light",update(){const W=o.lights[B.id];G.classList.toggle("on",W.on),G.style.setProperty("--c",Hl(la(W,bs))),G.style.setProperty("--level",W.on?String(W.brightness):"0");const he=u.get(B.id),me=he?`${Gl(B,W)} · off in ${Zy(he.left)}`:Gl(B,W);Ae.textContent=l.room==="all"&&!Wn?`${me} · ${a.get(B.room)}`:me,G.classList.toggle("timing",!!he),b&&(b.hidden=!le())}}}function st(B){const H=k("div.tile-sub"),le=k("div.value"),Ae=k("div.bubble"),b=Z=>W=>{W.stopPropagation();const he=o.acs[B.id];t.setAC(B.id,{on:!0,target:he.target+Z})},G=k("div.tile.ac",{role:"button",tabindex:0,"aria-label":B.name,onclick:()=>Ct({kind:"ac",id:B.id})},Ae,k("div.tile-text",k("div.tile-name",B.name),H),B.critical?k("span.tile-lock",{title:"Critical: All on/off, scenes and groups leave it alone","aria-label":"Critical"},it("lock",14,2.2)):null,k("div.stepper",k("button",{"aria-label":"Cooler",onclick:b(-1)},it("minus",15,2.2)),le,k("button",{"aria-label":"Warmer",onclick:b(1)},it("plus",15,2.2))),k("button.mini-power",{"aria-label":`${B.name} power`,onclick:Z=>{Z.stopPropagation();const W=!o.acs[B.id].on;$e(B,W,()=>{t.setAC(B.id,{on:W})})}},it("power",16,2.2)));G.addEventListener("keydown",Z=>{Z.key==="Enter"&&Ct({kind:"ac",id:B.id})});let X=null;return{el:G,cfg:B,kind:"ac",update(){const Z=o.acs[B.id];G.classList.toggle("on",Z.on),G.classList.toggle("idle",Z.on&&Z.idle),G.style.setProperty("--c",Qn[Z.mode]),X!==Z.mode&&(Ae.replaceChildren(it(B.type==="thermostat"?"thermo":Z.mode,19)),X=Z.mode),le.textContent=`${Z.target}°`,H.textContent=`${Z.on?Z.idle?"Idle":zl[Z.mode]:"Off"} · Room ${Z.roomTemp.toFixed(Wn?0:1)}°`}}}for(const B of e.acs)Le.set(B.id,st(B));const ct=new Set(e.lights.filter(B=>Ci(B)).map(B=>B.id)),ye=new Set(e.lights.filter(B=>B.plate).map(B=>B.id)),Mt=B=>B.plate?ct.has(B.id):B.dumb?ct.has(B.poweredBy)&&ye.has(B.poweredBy):!0;for(const B of e.lights)Mt(B)&&Le.set(B.id,Ve(B));function mt(B){const H=t.lightCfg.get(B);$e(H,!o.lights[B].on,()=>{r?.lights.get(B)?.bump(),t.toggleLight(B)})}const ht=B=>["tv","soundbar"].includes(B?.type)||(B?.link?.id||"").startsWith("media_player."),We=(B,H)=>B?.confirm===!0||ht(B)&&B?.confirm!==!1||!H&&B?.confirmOff===!0;function $e(B,H,le){if(!We(B,H)){le();return}const Ae=()=>{te.classList.add("hidden"),te.replaceChildren()};te.replaceChildren(k("div.confirm-box",k("div.confirm-title",`Turn ${B.name} ${H?"on":"off"}?`),k("div.confirm-actions",k("button.pill",{onclick:Ae},"Cancel"),k("button.pill.primary",{onclick:()=>{Ae(),le()}},H?"Turn on":"Turn off")))),te.classList.remove("hidden");const b=performance.now();te.onclick=G=>{G.target===te&&performance.now()-b>450&&Ae()}}function pt(){const B=[];let H=0;const le=b=>{b.el.style.setProperty("--i",H++),B.push(b.el)},Ae=[...e.levels].sort((b,G)=>(G.id===l.level)-(b.id===l.level));for(const b of Ae){const G=B.length;for(const X of e.rooms){if(X.level!==b.id||l.room!=="all"&&X.id!==l.room)continue;const Z=[...Le.values()].filter(W=>W.cfg.room===X.id);Z.length&&(l.room==="all"&&B.push(k("div.group-label",X.name)),Z.filter(W=>W.kind==="ac").forEach(le),Z.filter(W=>W.kind==="light").forEach(le))}x&&l.room==="all"&&B.length>G&&B.splice(G,0,k("div.level-label",b.name))}B.length?Wn&&e.lights.some(b=>b.capabilities.length&&R(b))&&B.push(k("div.grid-hint","Touch and hold a light for brightness and colour")):B.push(k("div.group-label","No devices in this room yet")),M.replaceChildren(...B),M.parentElement.scrollTop=0}let ut=null;function Ct(B){l.sheet=B,B.kind==="group"&&p?.show(m.get(B.id),!0),ut=B.kind==="display"?Ie():B.kind==="ac"?ke(B.id):B.kind==="group"?In(B.id):v(t.lightCfg.get(B.id))?Kt(B.id):Yi(B.id),clearInterval(g),ut.live&&(g=setInterval(()=>ut?.update(),1e3)),U.replaceChildren(...ut.nodes),L.classList.add("hidden"),U.classList.remove("hidden"),L.inert=!0,U.inert=!1,oe.classList.add("detail"),ai(),B.kind!=="display"&&i(B.kind==="ac"?B:{kind:"room",id:t.lightCfg.get(B.kind==="group"?m.get(B.id).members[0]:B.id).room}),ti()}function _t(){return l.sheet?(clearInterval(g),l.sheet.kind==="group"&&p?.show(m.get(l.sheet.id),!1),l.sheet=null,ut=null,U.classList.add("hidden"),L.classList.remove("hidden"),L.inert=!1,U.inert=!0,oe.classList.remove("detail"),i(l.room==="all"?null:{kind:"room",id:l.room}),ti(),!0):!1}function Re(B,H,le){return k("div.sheet-head",k("button.round",{"aria-label":"Back",onclick:_t},it("back",19,2.2)),k("div.sheet-title",k("div.sheet-name",B),H),le)}function J(B){const H=k("span.num"),le=k("div.big",H,k("small",B));let Ae=null;return{el:le,set(b,G){le.classList.toggle("off",G),b!==Ae&&(Ae!==null&&(H.classList.remove("tick-up","tick-down"),H.offsetWidth,H.classList.add(b>Ae?"tick-up":"tick-down")),H.textContent=b,Ae=b)}}}function ke(B){const H=t.acCfg.get(B),le=()=>o.acs[B],Ae=Te=>t.setAC(B,Te),b=t.acCfg.get(B),G=k("div.sheet-sub"),X=k("button.round.power",{"aria-label":"Power",onclick:()=>{const Te=!le().on;$e(b,Te,()=>{Ae({on:Te})})}},it("power",21,2.2)),Z=J("°C"),W=k("button.toggle-chip",{onclick:()=>{Ae({eco:!le().eco})}},it("leaf",17),"Eco Mode",k("span.switch")),he=sa({min:H.min,max:H.max,value:le().target,gradient:Hw,labels:[`${H.min}°`,`${H.max}°`],onInput:Te=>Ae({on:!0,target:Te})}),me=()=>t.acFeatures(B),ge=(Te,It,gt,tt,rt)=>{const Ze=k("div.option-value");let Ee=k("span");const at=k("button.option",{onclick:()=>{at.classList.add("open"),q2(se,at,tt().map(Et=>({label:gt[Et],selected:le()[Te]===Et,icon:le()[Te]===Et?it("check",16,2.4):null,action:()=>{Ae(Te==="mode"?{on:!0,mode:Et}:{[Te]:Et})}})),{onClose:()=>at.classList.remove("open")})}},Ee,k("span.corner",it("down",15,2.2)),k("div.option-label",It),Ze);let Oe=null;return{el:at,update(){Ze.textContent=gt[le()[Te]];const Et=rt||le().mode;if(Oe!==Et){const Ft=it(Et,24,1.6);Ee.replaceWith(Ft),Ee=Ft,Oe=Et}}}},Ue=ge("mode","Mode",zl,()=>me().modes,null),He=ge("fan",Wn?"Fan":"Fan speed",zw,()=>me().fans,"fan"),Ne=ge("swing","Airflow",Bw,()=>sm,"wind"),Ye=k("div.option-value"),xt=k("button.option",{onclick:()=>{Ae({sleep:!le().sleep})}},it("moon",24,1.6),k("span.corner.dot"),k("div.option-label","Sleep"),Ye),Rt=k("div.options",Ue.el,He.el,xt,Ne.el);return{nodes:[Re(H.name,G,X),k("div.readout",Z.el,W),k("div.slider-row",k("button.round",{"aria-label":"Cooler",onclick:()=>{Ae({on:!0,target:le().target-1})}},it("minus",18,2.2)),he.el,k("button.round",{"aria-label":"Warmer",onclick:()=>{Ae({on:!0,target:le().target+1})}},it("plus",18,2.2))),Rt],update(){const Te=le(),It=me(),gt=[[Ue.el,It.modes.length>0],[He.el,It.fans.length>0],[xt,It.sleep],[Ne.el,It.swing]];for(const[tt,rt]of gt)tt.hidden=!rt;W.hidden=!It.eco,Rt.style.gridTemplateColumns=`repeat(${gt.filter(([,tt])=>tt).length||1}, 1fr)`,X.classList.toggle("on",Te.on),G.replaceChildren(it("thermo",14),"Room ",k("b",`${Te.roomTemp.toFixed(1)}°C`),k("span.live",{style:{background:Te.on?Qn[Te.mode]:"rgba(255,255,255,.25)",boxShadow:Te.on&&!Te.idle?`0 0 8px ${Qn[Te.mode]}`:"none"}})),Z.set(Te.target,!Te.on),he.set(Te.target),W.classList.toggle("on",Te.eco),Ue.update(),He.update(),Ne.update(),xt.classList.toggle("active",Te.sleep),Ye.textContent=Te.sleep?"On":"Off"}}}function Ie(){const B=k("div.sheet-sub"),H=()=>r?r.graphics:Jn();let le=null;const Ae=Ee=>{yd(Ee),_c(),r?.setGraphics(Ee)&&N("This one takes effect after a refresh (button below)"),Ze.update()},b=(Ee,at,Oe)=>{const Et=k("div.disp-seg");return{el:Et,draw:()=>Et.replaceChildren(...Ee.map(([mn,St])=>k(`button.pill${at()===mn?".on":""}`,{onclick:()=>{Oe(mn)}},St)))}},G=(()=>{const Ee=k("button.disp-toggle",{onclick:()=>{Ae({maxFps:(H().maxFps||0)>0?0:60})}},k("span.disp-knob"),k("span",k("b","Lock to 60 fps"),k("small","draws at most 60 times a second, even on 90 / 120 Hz screens: smoother and cooler")));return{el:Ee,draw:()=>Ee.classList.toggle("on",(H().maxFps||0)>0)}})(),X=(Ee,at,Oe)=>{const Et=k("button.disp-toggle",{onclick:()=>{Ae({[Ee]:!H()[Ee]})}},k("span.disp-knob"),k("span",k("b",at),Oe?k("small",Oe):null));return{el:Et,draw:()=>Et.classList.toggle("on",!!H()[Ee])}},Z=b([[null,"Automatic"],["split","Side by side"],["stack","Stacked"]],ap,Ee=>{O2(Ee),Ze.update()}),W=b([[null,"Whole home"],...[...ue.keys()].filter(Ee=>Ee!=="all").map(Ee=>[Ee,a.get(Ee)])],j,Ee=>{Se(Ee),Ee&&be(),Ze.update()}),he=b([["low","Low power"],["full","Full"],["device","Device default"]],()=>z2()?Object.entries(xd).find(([,Ee])=>Object.entries(Ee).every(([at,Oe])=>Jn()[at]===Oe))?.[0]||null:"device",Ee=>{const at=Ee==="device"?k2():yd(xd[Ee]);_c(),r?.setGraphics({...at})&&N("This one takes effect after a refresh (button below)"),Ze.update()}),me=b([[.75,"0.75×"],[1,"1×"],[1.5,"1.5×"],[2,"2×"]],()=>Jn().pixelRatio,Ee=>Ae({pixelRatio:Ee})),ge=b([[1,"1×"],[1.25,"1.25×"],[1.5,"1.5×"],[null,"Same"]],()=>Jn().motionPixelRatio>0?Jn().motionPixelRatio:null,Ee=>Ae({motionPixelRatio:Ee})),Ue=b([[0,"Instant"],[150,"150 ms"],[300,"300 ms"]],()=>Jn().sharpFade??0,Ee=>Ae({sharpFade:Ee})),He=b([[512,"Low"],[1024,"Medium"],[2048,"High"]],()=>Jn().sunDetail,Ee=>Ae({sunDetail:Ee})),Ne=b([[0,"0"],[1,"1"],[2,"2"],[4,"4"],[8,"8"]],()=>Jn().lampShadowCap,Ee=>Ae({lampShadowCap:Ee})),Ye=b([[0,"Off"],[4,"4×"]],()=>Jn().glowSamples,Ee=>Ae({glowSamples:Ee})),xt=[G,X("batch","Merge static parts","walls, furniture and fixtures in a few draw calls; after a refresh"),X("lightBudget","Light budget","lamps that are off leave the shaders; lamp shadows go to lamps that are on"),X("lightCull","Light culling","lamps that are off and the sun at night cost nothing; same picture; after a refresh"),X("fastShaders","Fast lamp shadows","one shadow sample per lamp instead of five; after a refresh"),X("glowLite","Lean glow","a quarter-resolution bloom instead of the full one")],Rt=[X("glow","Glow","bloom around lit lamps"),X("lampShadows","Lamp shadows","the costliest: each lamp re-checks shadows every frame"),X("sunShadows","Sun shadows"),X("windowLight","Window light","soft daylight beams"),X("antialias","Smooth edges","MSAA; after a refresh"),X("flatUI","Flat controls","no blur or shadows on the buttons over the 3D view; much faster on old tablets")],Te=k("span.disp-fps","—"),It=k("p.timer-note.disp-note.disp-fault"),gt=k("button.pill",{onclick:async()=>{r&&(gt.disabled=!0,Te.textContent="measuring for 4 s…",le=r.bench?await r.bench(4):{fps:await r.measure(3)},gt.disabled=!1,Ze.update())}},it("activity",14),"Benchmark"),tt=k("button.pill.primary.disp-refresh",{onclick:()=>{try{window.parent.location.reload()}catch{location.reload()}}},it("rotate",14),"Refresh dashboard (load updates)"),Ze={nodes:[Re("Display",B,null),k("div.field-label",k("span","Layout")),Z.el,k("div.field-label",k("span","Room on this device")),W.el,k("p.timer-note.disp-note","The controls open on it and come back to it after 2 minutes without a touch."),k("div.field-label",k("span","Graphics on this device")),he.el,k("div.field-label",k("span","Resolution when still (pixels per screen point)")),me.el,k("div.field-label",k("span","Resolution while moving")),ge.el,k("div.field-label",k("span","Sharpen after moving")),Ue.el,k("div.disp-toggles",Rt.map(Ee=>Ee.el)),k("div.field-label",k("span","Sun shadow detail")),He.el,k("div.field-label",k("span","Performance")),k("div.disp-toggles",xt.map(Ee=>Ee.el)),k("div.field-label",k("span","Lamps casting shadows, at most")),Ne.el,k("div.field-label",k("span","Glow smoothing (MSAA; costly on old tablets)")),Ye.el,k("div.disp-row",gt,Te),It,tt,k("div.sheet-note","Stored on this device only. Refresh reloads Home Assistant and House 3D, so a new version shows without clearing the app cache.")],update(){const Ee=H();Z.draw(),W.draw(),he.draw(),me.draw(),ge.draw(),Ue.draw(),He.draw(),Ne.draw(),Ye.draw();for(const Et of[...Rt,...xt])Et.draw();B.replaceChildren(`${Ls.gpu||"GPU unknown"} · started ${Ls.low?"low power":"full"} (${Ls.source})`),It.hidden=!Ee.fault,It.textContent=Ee.fault?`Graphics fallback: ${Ee.fault}. Refresh to try again.`:"";const at=Ee.size?`${Ee.size[0]}×${Ee.size[1]}`:"",Oe=le;Te.textContent=Oe==null?`drawing ${at} at ${Ee.drawnPixelRatio??"?"}× (screen ${window.devicePixelRatio||1}×)`:[`${Oe.fps} fps`,Oe.frameP90!=null?`p90 ${Oe.frameP90} ms`:null,Oe.calls!=null?`${Oe.calls} draws`:null,Oe.cpuMed!=null?`CPU ${Oe.cpuMed} ms`:null,Oe.renderPixelRatio?`while moving at ${Oe.renderPixelRatio}× (${at})`:`${at} at ${Ee.drawnPixelRatio}×`,Oe.fastShaders?`fast shaders ${Object.values(Oe.fastShaders).filter(Boolean).length}/${Object.keys(Oe.fastShaders).length}`:null].filter(Boolean).join(" · ")}};return Ze}const lt={interval:"input_number.tv_colour_interval",band:"input_number.tv_colour_band",target:"input_select.tv_backlight_target",fade:"input_select.tv_colour_fade"},et=B=>B?.tvColour?{...B.tvColour}:{...lt},Ot=B=>B?.tvColour?e.lights.find(H=>H.id===B.tvColour.light&&H.follow):e.lights.find(H=>H.follow),kt=()=>e.lights.filter(B=>(B.capabilities||[]).includes("color")&&B.link?.service==="homeassistant"&&String(B.link.id||"").startsWith("light.")),zt=B=>!!Yt(`script.lamp_step_${String(B).split(".")[1]}`)||/KAJPLATS/i.test(sh(B));function sn(B){let H=!1;for(const le of e.lights){if(le.type!=="tv")continue;const Ae=Ot(le),b=Yt(et(le).target)?.state;if(!(!Ae||!b)){if(b===B.link?.id)return Ae.follow;Ae.id===B.id&&(H=!0)}}return H?null:B.follow||null}function Dt(B){const H=et(B);if(!Yt(H.interval)&&!Yt(H.band))return null;const le=Ot(B),Ae=(rt,Ze)=>Ui("input_number","set_value",{value:Ze},rt).catch(Ee=>N(Ee.message||String(Ee))),b=rt=>e.lights.find(Ze=>Ze.link?.id===rt)?.name||Yt(rt)?.attributes?.friendly_name||rt,G=()=>Yt(H.target)?Yt(H.target).state:null,X=k("b"),Z=le?k("button.disp-toggle",{onclick:rt=>{rt.currentTarget.classList.toggle("on"),Ui("input_boolean","toggle",{},le.follow).catch(Ze=>N(Ze.message||String(Ze)))}},k("span.disp-knob"),k("span",X,k("small","takes the colour of the top of the screen"))):null,W=async rt=>{const Ze=Yt(H.target)?.attributes?.options||[];try{Ze.includes(rt)||await Ui("input_select","set_options",{options:[...Ze,rt]},H.target),await Ui("input_select","select_option",{option:rt},H.target)}catch(Ee){N(Ee.message||String(Ee))}},he=k("div.field-label",k("span","Light that follows")),me=k("div.tv-target");let ge=null;const Ue=()=>{const rt=G();he.style.display=me.style.display=rt==null?"none":"";const Ze=kt(),Ee=JSON.stringify([rt,Ze.map(Oe=>[Oe.id,Oe.name])]);if(rt==null||Ee===ge)return;ge=Ee;const at=Ze.filter((Oe,Et)=>Ze.findIndex(Ft=>Ft.link.id===Oe.link.id)===Et).map(Oe=>[Oe.link.id,Oe.name]);if(at.some(([Oe])=>Oe===rt)||at.push([rt,b(rt)]),at.length<=4)me.replaceChildren(k("div.disp-seg",...at.map(([Oe,Et])=>k(`button.pill${Oe===rt?".on":""}`,{onclick:()=>{W(Oe)}},Et))));else{const Oe=k("select.media-select",{"aria-label":"Light that follows",onchange:()=>W(Oe.value)},...at.map(([Et,Ft])=>k("option",{value:Et},Ft)));Oe.value=rt,me.replaceChildren(Oe)}},He=(rt,Ze)=>{const Ee=k("div.disp-seg");let at=null;return{row:Ee,draw:()=>{const Et=Number(Yt(rt)?.state);Et!==at&&(at=Et,Ee.replaceChildren(...Ze.map(([Ft,mn])=>k(`button.pill${Et===Ft?".on":""}`,{onclick:()=>{Ae(rt,Ft)}},mn))))}}},Ne=He(H.interval,[[0,"Fastest"],[.5,"0.5 s"],[1,"1 s"],[2,"2 s"],[5,"5 s"]]),Ye=He(H.band,[[10,"10 %"],[15,"15 %"],[25,"25 %"],[40,"40 %"]]),xt=He(H.fade,[[0,"Off"],[150,"150 ms"],[300,"300 ms"]]),Rt=k("div.field-label",k("span","Fade")),Te=k("p.timer-note","This lamp can’t fade; steps only."),It=k("span"),gt=k("span");return{el:k("div.tv-colour",Z,he,me,k("div.field-label",k("span","Colour sampled every"),It),Ne.row,k("div.field-label",k("span","Top band of the picture"),gt),Ye.row,k("p.timer-note","Changes reach the TV while it is on. Fastest is about one sample every 0.7 s.")),update(){Z?.classList.toggle("on",Yt(le.follow)?.state==="on");const rt=G();Z&&(X.textContent=`${rt?b(rt):le.name} follows the picture`),Ue();const Ze=!!(rt&&Yt(H.fade)),Ee=Ze&&!zt(rt);Rt.style.display=xt.row.style.display=Ee?"":"none",Te.style.display=Ze&&!Ee?"":"none",Ze&&!Ee&&(Te.textContent=/KAJPLATS/i.test(sh(rt))?"This lamp fades 0.4 s through its step script, on green-safe paths only.":"This lamp can’t fade; steps only."),Ee&&xt.draw(),Ne.draw(),Ye.draw();const at=Number(Yt(H.interval)?.state),Oe=Number(Yt(H.band)?.state);It.textContent=Number.isFinite(at)?at===0?"as fast as it can":`${at} s + sampling`:"—",gt.textContent=Number.isFinite(Oe)?`top ${Oe} %`:"—"}}}function Kt(B){const H=t.lightCfg.get(B),le=H.link.id,Ae=()=>Yt(le),b=(St,yt)=>mr(le,St,yt).catch(jt=>N(`${H.name}: ${jt.message||jt.code||jt}`)),G=k("div.sheet-sub"),X=k("button.round.power",{"aria-label":"Power",onclick:()=>mt(B)},it("power",21,2.2)),Z=J("%"),W=[Re(H.name,G,X),k("div.readout",Z.el)];let he=0;const me=sa({min:0,max:100,value:Math.round((Ae()?.attributes?.volume_level??0)*100),gradient:Ld,detent:5,onInput:St=>{he=Date.now(),Z.set(St,!1),clearTimeout(me.t),me.t=setTimeout(()=>b("volume_set",{volume_level:St/100}),150)}}),ge=k("button.round",{"aria-label":"Mute",onclick:()=>{b("volume_mute",{is_volume_muted:!Ae()?.attributes?.is_volume_muted})}},it("speaker",18)),Ue=k("div.slider-row",ge,me.el,k("button.round",{"aria-label":"Louder",onclick:()=>{b("volume_up")}},it("plus",18))),He=k("div.media-transport",k("button.round",{"aria-label":"Previous",onclick:()=>b("media_previous_track")},it("skipBack",18,2.2)),k("button.round.play",{"aria-label":"Play or pause",onclick:()=>{b("media_play_pause")}},it("play",20,2.2)),k("button.round",{"aria-label":"Next",onclick:()=>b("media_next_track")},it("skipFwd",18,2.2))),Ne=He.children[1],Ye=k("select.media-select",{onchange:()=>b("select_source",{source:Ye.value})}),xt=k("select.media-select",{onchange:()=>b("select_sound_mode",{sound_mode:xt.value})}),Rt=k("label.media-field",k("span","Input"),Ye),Te=k("label.media-field",k("span","Sound mode"),xt),It=k("div.sheet-note");let gt=null,tt=null,rt=null,Ze=null,Ee=null,at=null;if(H.remote||H.volumeScript){const St=Ut=>Ui("remote","send_command",{command:Ut},H.remote).catch(rn=>N(`Remote: ${rn.message||rn.code||rn}`)),yt=Ut=>(H.volumeScript?Ui("script",H.volumeScript.replace(/^script\./,""),{steps:Ut}):mr(le,Ut>0?"volume_up":"volume_down")).catch(rn=>N(`Volume: ${rn.message||rn.code||rn}`)),jt=(Ut,rn,ci,fs="")=>{let bo=0;const Ji=()=>{clearInterval(bo),bo=0};return k(`button.round${fs}`,{"aria-label":Ut,onpointerdown:ps=>{ps.preventDefault(),ci(),Ji(),bo=setInterval(ci,260)},onpointerup:Ji,onpointerleave:Ji,onpointercancel:Ji,oncontextmenu:ps=>ps.preventDefault()},rn)},wn=(Ut,rn,ci,fs="")=>k(`button.round${fs}`,{"aria-label":Ut,onclick:()=>{ci()}},rn);tt=H.volumeScript?e.lights.find(Ut=>Ut.type==="soundbar"&&Ut.room===H.room&&Ut.link?.service==="homeassistant"&&Ut.link.id.startsWith("media_player."))?.link.id||null:le;const Bt=tt;rt=k("div.vol-track",k("i.vol-fill")),Ze=k("span.vol-pct",""),Ee=k("button.vol-mute",{"aria-label":"Mute",onclick:()=>{Bt&&mr(Bt,"volume_mute",{is_volume_muted:!Yt(Bt)?.attributes?.is_volume_muted}).catch(Ut=>N(`Mute: ${Ut.message||Ut.code||Ut}`))}},it("volume",20,2));let on=null;const Gn=Ut=>{const rn=rt.getBoundingClientRect();return Bn(1-(Ut.clientY-rn.top)/rn.height,0,1)},Zi=Ut=>{he=Date.now(),rt.style.setProperty("--v",String(Ut)),Ze.textContent=`${Math.round(Ut*100)}%`};rt.addEventListener("pointerdown",Ut=>{!Bt||Yt(Bt)?.attributes?.volume_level==null||(Ut.preventDefault(),rt.setPointerCapture(Ut.pointerId),on=!0,Zi(Gn(Ut)))}),rt.addEventListener("pointermove",Ut=>{on&&Zi(Gn(Ut))});const li=Ut=>{if(!on)return;on=null;const rn=Gn(Ut);Zi(rn),mr(Bt,"volume_set",{volume_level:Math.round(rn*100)/100}).catch(ci=>N(`Volume: ${ci.message||ci.code||ci}`))};rt.addEventListener("pointerup",li),rt.addEventListener("pointercancel",()=>{on=null});const Ki=H.remote?k("div.dpad-ring",jt("Up",it("up",26,2.4),()=>St("DPAD_UP"),".arrow.up"),jt("Left",it("back",26,2.4),()=>St("DPAD_LEFT"),".arrow.left"),jt("Right",it("next",26,2.4),()=>St("DPAD_RIGHT"),".arrow.right"),jt("Down",it("down",26,2.4),()=>St("DPAD_DOWN"),".arrow.down"),wn("OK",k("span","OK"),()=>St("DPAD_CENTER"),".ok")):null;at=H.remote?wn("Play or pause",it("play",20,2.2),()=>St("MEDIA_PLAY_PAUSE")):null;const lr=H.remote?k("div.remote-keys",wn("Back",it("undo",20,2.2),()=>St("BACK")),wn("Home",it("home",20,2),()=>St("HOME")),at):null;gt=k("div.remote-body",k("div.remote-main",Ki,lr),k("div.vol-pill",Ee,jt("Volume up",it("plus",20,2.4),()=>yt(1),".vol-key"),rt,jt("Volume down",it("minus",20,2.4),()=>yt(-1),".vol-key"),Ze))}const Oe=H.type==="tv"?Dt(H):null,Et=k("div.field-label",k("span","Volume")),Ft=k("div.field-label",k("span","Playback"));W.push(...gt?[k("div.field-label",k("span","Remote")),gt]:[],Et,Ue,Ft,He,...Oe?[k("div.field-label",k("span","Backlight from the picture")),Oe.el]:[],Rt,Te,It);const mn=(St,yt,jt)=>{const wn=JSON.stringify(yt);St.dataset.key!==wn&&(St.dataset.key=wn,St.replaceChildren(...yt.map(Bt=>k("option",{value:Bt},Bt)))),jt!=null&&document.activeElement!==St&&(St.value=jt)};return{nodes:W,live:!0,update(){const St=Ae(),yt=St?.attributes||{},jt=o.lights[B].on;X.classList.toggle("on",jt);const wn=[yt.app_name,yt.media_title].filter(Boolean).join(" · ");G.replaceChildren(a.get(H.room)," · ",k("b",St?St.state==="unavailable"?"Offline":St.state[0].toUpperCase()+St.state.slice(1):"Not found"),wn?` · ${wn}`:"");const on=yt.volume_level!=null&&!H.volumeScript&&!gt;Ue.style.display=Et.style.display=on?"":"none",on&&Date.now()-he>2500&&(me.set(Math.round(yt.volume_level*100)),Z.set(Math.round(yt.volume_level*100),!jt||yt.is_volume_muted)),on||Z.set(jt?100:0,!jt),W[1].style.display=gt?"none":"",ge.classList.toggle("on",!!yt.is_volume_muted);const Gn=St?.state==="playing";Ne.replaceChildren(it(Gn?"pause":"play",20,2.2)),at?.replaceChildren(it(Gn?"pause":"play",20,2.2));const Zi=["playing","paused","buffering"].includes(St?.state)||!!yt.media_title;if(Ft.style.display=He.style.display=Zi?"":"none",rt){const li=tt?Yt(tt)?.attributes||{}:{},Ki=li.volume_level!=null;rt.classList.toggle("unknown",!Ki),Ki&&Date.now()-he>2500&&(rt.style.setProperty("--v",String(li.volume_level)),Ze.textContent=li.is_volume_muted?"muted":`${Math.round(li.volume_level*100)}%`),Ki||(Ze.textContent=""),Ee.replaceChildren(it(li.is_volume_muted?"muted":"volume",20,2)),Ee.classList.toggle("on",!!li.is_volume_muted)}Rt.style.display=Array.isArray(yt.source_list)&&yt.source_list.length?"":"none",Array.isArray(yt.source_list)&&mn(Ye,yt.source_list,yt.source),Te.style.display=Array.isArray(yt.sound_mode_list)&&yt.sound_mode_list.length?"":"none",Array.isArray(yt.sound_mode_list)&&mn(xt,yt.sound_mode_list,yt.sound_mode),It.textContent=St?`${le}${yt.source?` · input ${yt.source}`:""}`:`${le} is not in Home Assistant right now`,Oe?.update()}}}function In(B){const H=m.get(B),le=H.members.filter(G=>o.lights[G]),Ae=[...new Set(le.flatMap(G=>t.lightCfg.get(G).capabilities))],b=()=>o.lights[le.find(G=>o.lights[G].on)||le[0]];return Yi(le[0],{name:H.name,caps:Ae,s:b,set:G=>{for(const X of le)t.setLight(X,G)},toggle:()=>{const G=!le.some(X=>o.lights[X].on);f(H,G)},sub:()=>{const G=le.filter(X=>o.lights[X].on).length;return[`Group · ${le.length} lamps`," · ",k("b",G?`${G} on`:"Off")]}})}function Di(B){const H=c.get(B);if(!H)return null;const le=k("span.timer-text"),Ae=k("i"),b=(me,ge,Ue,He)=>Ui(me,ge,Ue,He).catch(Ne=>N(Ne.message||String(Ne))),G=[k("div.timer-line",it("clock",15,2.2),le),k("div.timer-bar",Ae)];let X=null,Z=null;const W=H.tplink;if(W?.enabled||W?.minutes){const me=[];if(W.enabled&&(X=k("button.disp-toggle.timer-auto",{onclick:()=>{b("switch","toggle",{},W.enabled)}},k("span.disp-knob"),k("span",k("b","Auto-off"),k("small","the plug switches itself off after a while"))),me.push(X)),W.minutes){Z=k("span.timer-mins");const ge=Ue=>()=>{const He=Yt(W.minutes),Ne=He?.attributes||{},Ye=Math.min(Ne.max??1440,Math.max(Ne.min??1,(Number(He?.state)||0)+Ue));b("number","set_value",{value:Ye},W.minutes)};me.push(k("div.timer-step",k("button.round",{"aria-label":"15 minutes less",onclick:ge(-15)},it("minus",16,2.4)),Z,k("button.round",{"aria-label":"15 minutes more",onclick:ge(15)},it("plus",16,2.4))))}G.push(...me)}if(H.countdown){const me=()=>Yt(H.countdown),ge=()=>({s:1,sec:1,min:60,h:3600})[me()?.attributes?.unit_of_measurement]||1,Ue=He=>()=>{b("number","set_value",{value:Math.round(He/ge())},H.countdown)};G.push(k("div.timer-pills",k("span.timer-pre","Turn off in"),k("button.pill",{onclick:Ue(1800)},"30 min"),k("button.pill",{onclick:Ue(3600)},"1 h"),k("button.pill",{onclick:Ue(2*3600)},"2 h"),k("button.pill",{onclick:Ue(0)},"Cancel")))}for(const me of H.autos)G.push(k("p.timer-note",`“${me.name}” switches it off ${Cl(me.delay)} after it comes on.`));const he=k("div.timer-box",...G);return{el:he,update(){const me=u.get(B);if(he.classList.toggle("running",!!me),me)le.replaceChildren("Turns off in ",k("b",Jy(me.left)),k("span.timer-how",` · ${me.how}`)),Ae.style.width=`${Math.max(0,Math.min(100,me.left/me.total*100))}%`;else{const ge=W?.enabled?Yt(W.enabled)?.state==="on":!!W,Ue=Number(Yt(W?.minutes)?.state);le.replaceChildren(W&&ge&&Ue>0?`Auto-off ${Cl(Ue*60)} after it comes on`:H.autos.length?"Switched off by an automation after a while":W&&!ge?"Auto-off is off":"No timer running"),Ae.style.width="0%"}if(X?.classList.toggle("on",Yt(W.enabled)?.state==="on"),Z){const ge=Number(Yt(W.minutes)?.state);Z.textContent=Number.isFinite(ge)?`after ${Cl(ge*60)}`:"—"}}}}function Yi(B,H=null){const le=H?{...t.lightCfg.get(B),name:H.name,capabilities:H.caps}:t.lightCfg.get(B),Ae=H?H.s:()=>o.lights[B],b=H?H.set:Te=>t.setLight(B,Te),G=le.capabilities,X=k("div.sheet-sub"),Z=k("button.round.power",{"aria-label":"Power",onclick:()=>H?H.toggle():mt(B)},it("power",21,2.2)),W=J("%"),he=[Re(le.name,X,Z),k("div.readout",W.el)],me={};G.includes("brightness")&&(me.brightness=sa({min:5,max:100,value:Math.round(Ae().brightness*100),gradient:Ld,detent:5,onInput:Te=>b({on:!0,brightness:Te/100})}),he.push(k("div.slider-row",k("button.round",{"aria-label":"Dimmer",onclick:()=>{b({on:!0,brightness:Ae().brightness-.1})}},it("dim",18)),me.brightness.el,k("button.round",{"aria-label":"Brighter",onclick:()=>{b({on:!0,brightness:Ae().brightness+.1})}},it("bright",18)))));let ge=null;G.includes("temp")&&(ge=k("span"),me.temp=sa({min:2200,max:6500,step:100,value:Ae().temp,gradient:Gw,compact:!0,detent:500,onInput:Te=>b({on:!0,temp:Te})}),he.push(k("div.field-label",k("span","Colour temperature"),ge),k("div.slider-row",me.temp.el)));let Ue=null;const He=H?null:sn(le);He&&(Ue=k("button.disp-toggle.follow",{onclick:()=>{Ue.classList.toggle("on"),Ui("input_boolean","toggle",{},He).catch(Te=>N(Te.message||String(Te)))}},k("span.disp-knob"),k("span",k("b",le.followLabel||"Follow the TV picture"),k("small","its colour comes from the top of the TV screen"))),he.push(Ue));const Ne=H?null:Di(B);Ne&&he.push(Ne.el);let Ye=[],xt=null,Rt=null;return G.includes("color")?(Rt=k("span"),xt=Y2({value:Ae().color,onInput:Te=>b({on:!0,color:Te})}),Ye=Rd.map(Te=>k("button.swatch",{"aria-label":`Colour ${Te}`,vars:{"--sw":Te},onclick:()=>{b({on:!0,color:Te})}})),he.push(k("div.field-label",k("span","Colour"),Rt),xt.el,k("div.swatches",Ye))):he.push(k("div.sheet-note",it(le.type,20),`${a.get(le.room)} · drag across a light tile to dim it, or ${Wn?"tap":"click"} the lamp in the 3D view to toggle.`)),{nodes:he,live:!!Ue,update(){const Te=Ae();Z.classList.toggle("on",Te.on),Ue&&Ue.classList.toggle("on",Yt(He)?.state==="on"),Ne?.update(),H?X.replaceChildren(...H.sub()):X.replaceChildren(a.get(le.room)," · ",k("b",Te.on?"On":"Off")),W.set(G.includes("brightness")?Math.round(Te.brightness*100):Te.on?100:0,!Te.on),me.brightness?.set(Math.round(Te.brightness*100)),me.temp?.set(Te.temp),ge&&(ge.textContent=Te.color?"—":`${Te.temp} K`),Ye.forEach((It,gt)=>It.classList.toggle("selected",Te.color?.toLowerCase()===Rd[gt])),xt?.set(Te.color),Rt&&(Rt.textContent=Te.color?Te.color.toUpperCase():"White")}}}function ai(){I.classList.remove("show")}function Us(B){if(!B){ai();return}let H,le,Ae,b;if(B.kind==="light"){const G=t.lightCfg.get(B.id),X=o.lights[B.id];H=G.name,le=Gl(G,X),Ae=X.on,b=Hl(la(X,bs))}else if(B.kind==="group"){const G=m.get(B.id);if(!G){ai();return}const X=G.members.filter(Z=>o.lights[Z]?.on).length;H=G.name,le=`${X}/${G.members.length} on · hold for controls`,Ae=X>0,b=G.color||"#7fb0ff"}else{const G=t.acCfg.get(B.id),X=o.acs[B.id];H=G.name,le=X.on?`${X.idle?"Idle":zl[X.mode]} ${X.target}°`:"Off",Ae=X.on&&!X.idle,b=Qn[X.mode]}I.replaceChildren(k("i.dot"),H,k("span",le)),I.classList.toggle("on",Ae),I.style.setProperty("--dot",b),I.style.left=`${Bn(B.x,70,oe.clientWidth-70)}px`,I.style.top=`${Math.max(64,B.y)}px`,I.classList.add("show")}function Ii(){if(l.sheet?.kind==="ac"){const le=o.acs[l.sheet.id];return le.on?le.mode==="cool"||le.mode==="heat"||le.mode==="auto"?Vw(le.target,t.acCfg.get(l.sheet.id)):new Xe(Qn[le.mode]).multiplyScalar(.38):Bl.clone().multiplyScalar(.8)}const B=new Xe(0,0,0);let H=0;for(const le of e.lights){const Ae=o.lights[le.id];if(!Ae.on)continue;const b=le.capabilities.includes("brightness")?Ae.brightness:1;la(Ae,bs),B.r+=bs.r*b,B.g+=bs.g*b,B.b+=bs.b*b,H+=b}return H?(B.multiplyScalar(.42/H),Bl.clone().lerp(B,Bn(H/3.5,.25,.8))):Bl.clone()}function ti(){const B=h.map(Z=>o.lights[Z.id]),H=B.filter(Z=>Z.on).length,le=Object.values(o.acs).filter(Z=>Z.on),Ae=H>0||le.length>0;D.replaceChildren(k("span.hs-count",k("span.live",{style:Ae?{}:{background:"rgba(255,255,255,.25)",boxShadow:"none"}}),k("b",H?`${H} of ${B.length}`:"No")),k("span.hs-label",`lights on${le.length?` · AC ${le[0].target}°`:""}`)),O.hidden=!fe();for(const[Z,W]of Ge)W.classList.toggle("active",t.sceneActive(Z));for(const[Z,{b:W,count:he}]of ue){W.classList.toggle("active",l.room===Z);const me=h.filter(ge=>(Z==="all"||ge.room===Z)&&o.lights[ge.id].on).length;he.textContent=me,he.classList.toggle("zero",me===0||Z==="all")}for(const[Z,{b:W,count:he}]of ie){W.classList.toggle("active",l.level===Z),W.setAttribute("aria-pressed",String(l.level===Z));const me=h.filter(ge=>ge.level===Z&&o.lights[ge.id].on).length;he.textContent=me,he.classList.toggle("zero",me===0)}const b=h.filter(R),G=b.filter(Z=>o.lights[Z.id].on).length;S.replaceChildren(k("b",l.room==="all"?"Whole home":a.get(l.room)),` · ${G} of ${b.length} on`);for(const Z of Le.values())Z.update();for(const Z of d)Z();ut?.update();const X=Hl(Ii());oe.style.setProperty("--mood",X)}return t.on(()=>ti()),window.addEventListener("keydown",B=>{B.key==="Escape"&&!_t()&&s(null,"escape")}),pt(),ti(),{canvas:C,card:oe,attach(B){r=B,oe.classList.remove("booting"),P(B.level),be()},setTimerSources(B){c=B;for(const H of B.keys())Le.get(H)?.update()},setTimers(B){const H=new Set([...u.keys(),...B.keys()]);u=B;for(const le of H)Le.get(le)?.update();l.sheet?.kind==="light"&&(H.has(l.sheet.id)||c.has(l.sheet.id))&&ut?.update()},levelShown:P,viewMoved(B){we.classList.toggle("show",B)},showTooltip:Us,openSheet:Ct,closeSheet:_t,selectRoom:Qe,toggleLight:mt,get room(){return l.room},setNotch(B){oe.style.setProperty("--notch-x",`${B}px`)},setAgentLive(B){F.hidden=!B},relayout(){oe.classList.remove("relayout"),oe.offsetWidth,oe.classList.add("relayout"),clearTimeout(oe.relayoutTimer),oe.relayoutTimer=setTimeout(()=>oe.classList.remove("relayout"),600)},setGroups(B,H){d.length=0,p=H,m=new Map(B.map(le=>[le.id,le])),z.replaceChildren(...B.map(le=>{const Ae=k("span.group-dot",{style:{background:le.color}}),b=k("span.group-n");let G=0,X=!1;const Z=k("button.group",{title:`${le.name}: ${le.members.length} devices · tap to switch, press and hold for brightness and colour`,onclick:()=>{if(X){X=!1;return}const W=!le.members.some(he=>o.lights[he]?.on);f(le,W),H.show(le,!0),setTimeout(()=>H.show(le,!1),1600)},onpointerdown:()=>{X=!1,G=setTimeout(()=>{X=!0,Ct({kind:"group",id:le.id})},450)},onpointerup:()=>clearTimeout(G),onpointercancel:()=>clearTimeout(G),onpointerenter:()=>H.show(le,!0),onpointerleave:()=>{clearTimeout(G),l.sheet?.id!==le.id&&H.show(le,!1)},oncontextmenu:W=>W.preventDefault()},Ae,k("span.group-name",le.name),b);return d.push(()=>{const W=le.members.filter(he=>o.lights[he]?.on).length;Z.classList.toggle("on",W>0),b.textContent=`${W}/${le.members.length}`}),Z})),z.style.display=B.length?"":"none",ti()},confirmPower:$e,setKioskIcon(B){y.replaceChildren(it(B?"minimize":"maximize",17))},choose(B,H,le,{onHover:Ae=()=>{}}={}){const b=oe.getBoundingClientRect(),G=H.x-b.left,X=H.y-b.top,Z=B.length,W=Z<=2?62:Z<=4?74:88,he=()=>{q.classList.add("hidden"),q.replaceChildren(),Ae(null)},me=B.slice(0,8).map((ge,Ue)=>{const He=ge.kind==="ac"?t.acCfg.get(ge.id):t.lightCfg.get(ge.id),Ne=-Math.PI/2+Ue*2*Math.PI/Math.min(Z,8),Ye=ge.kind==="ac"?o.acs[ge.id]?.on:o.lights[ge.id]?.on,xt=(He?.name||ge.id).length>16?`${(He?.name||ge.id).slice(0,15)}…`:He?.name||ge.id;return k(`button.ring-item${Ye?".on":""}`,{style:{left:`${G+Math.cos(Ne)*W}px`,top:`${X+Math.sin(Ne)*W}px`},onclick:Rt=>{Rt.stopPropagation(),he(),le(ge)},onpointerenter:()=>Ae(ge),onpointerleave:()=>Ae(null)},k("span.ring-icon",it(ge.kind==="ac"?He?.type==="thermostat"?"thermo":"ac":He?.type||"bulb",17)),k("span.ring-name",xt))});q.replaceChildren(k("div.ring-dot",{style:{left:`${G}px`,top:`${X}px`}}),...me),q.classList.remove("hidden"),q.onpointerdown=ge=>{ge.target===q&&he()}},toast:N,anchorMenu:se}}const Mc=["sun","sofa","film","moon","door","bed","tv","sparkles"],wc=["north","south","east","west"],$w=["type","pos","rot","width","height","depth","size","color","chairs","stools","upper","level"],Pd=["id","name","room","type","pos","y","rot","length","capabilities","color"],Dd=["id","name","room","wall","pos","y","min","max"];class mp extends Error{}const vt=n=>{throw new mp(n)},Wi=n=>typeof n=="number"&&Number.isFinite(n),Sa=n=>Array.isArray(n)&&n.length===2&&n.every(Wi),Ei=n=>Math.round(n*100)/100,Zo=(n,e)=>Object.fromEntries(Object.entries(n||{}).filter(([t])=>e.includes(t)));function Xw(n){const e=structuredClone(n);for(const t of[e.lights||[],e.acs||[]])for(const i of t)if(Qo.some(s=>i[s])){for(const s of Qo)delete i[s];i.linked=!0}return e}function qw(n,e){for(const t of["lights","acs"]){const i=new Map((e[t]||[]).map(s=>[s.id,Zo(s,Qo)]));for(const s of n[t]||[]){delete s.linked;for(const o of Qo)delete s[o];Object.assign(s,i.get(s.id)||{})}}return n}function ca(n,e){(!n||typeof n!="object")&&vt(`${e}: a furniture item must be an object`),wa.includes(n.type)||vt(`${e}: unknown furniture type "${n.type}". Use one of: ${wa.join(", ")}`),Sa(n.pos)||vt(`${e}: "pos" must be [x, z] in metres (the centre of the piece)`);const t=Zo(n,$w);t.pos=t.pos.map(Ei),t.rot!=null&&(Wi(t.rot)||vt(`${e}: "rot" must be a number of degrees`),t.rot=Math.round(t.rot));for(const i of["width","height","depth"])t[i]!=null&&!(Wi(t[i])&&t[i]>.1&&t[i]<12)&&vt(`${e}: "${i}" must be metres between 0.1 and 12`);t.size!=null&&!(Sa(t.size)&&t.size.every(i=>i>.1&&i<15))&&vt(`${e}: "size" must be [width, depth] in metres`),t.color!=null&&!/^#[0-9a-f]{6}$/i.test(t.color)&&vt(`${e}: "color" must look like "#8b93a7"`);for(const i of["chairs","stools"])t[i]!=null&&!(Number.isInteger(t[i])&&t[i]>=0&&t[i]<=12)&&vt(`${e}: "${i}" must be a whole number 0–12`);return t.upper!=null&&(t.upper=!!t.upper),t.rot===0&&delete t.rot,t}function Ko(n,[e,t],i){const s=Tc(n)[0].id;return(n.rooms||[]).find(o=>(i==null||(o.level??s)===i)&&e>=o.rect[0]-.01&&e<=o.rect[0]+o.rect[2]+.01&&t>=o.rect[1]-.01&&t<=o.rect[1]+o.rect[3]+.01)}const bc=(n,e)=>e?.level??Tc(n)[0].id,Vl=(n,e,t)=>bc(n,e)===bc(n,t);function ys(n,e,t){const i=n.findIndex(s=>s.id===e);return i<0&&vt(`There is no ${t} with id "${e}". Ids: ${n.map(s=>s.id).join(", ")||"none"}`),i}function Id(n,e){return Array.isArray(n)&&n.length===4&&n.every(Wi)&&n[2]>.3&&n[3]>.3||vt(`${e}: "rect" must be [x, z, width, depth] in metres, at least 0.3 m each way`),n.map(Ei)}function jw(n,e){(!Array.isArray(e)||!e.length)&&vt('"operations" must be a non-empty list');const t=structuredClone(n);for(const c of["rooms","openings","furniture","lights","acs","scenes"])t[c]=t[c]||[];const i=t.furniture.length,s=t.openings.length,o=new Set,l=new Set,r=[],a=[],h=(c,u)=>((!Number.isInteger(c.index)||c.index<0||c.index>=i)&&vt(`${u}: "index" must be 0–${i-1} (the furniture list from get_floor_plan)`),o.has(c.index)&&vt(`${u}: furniture #${c.index} is already removed in this edit`),c.index);return e.forEach((c,u)=>{const d=`Operation ${u+1} (${c?.op})`;switch((!c||typeof c!="object")&&vt(`Operation ${u+1} must be an object`),c.op){case"set_home":{c.name!=null&&(t.name=String(c.name).slice(0,60)),c.outdoorTemp!=null&&(Wi(c.outdoorTemp)||vt(`${d}: outdoorTemp must be a number`),t.outdoorTemp=c.outdoorTemp),c.wallHeight!=null&&(Wi(c.wallHeight)&&c.wallHeight>1.8&&c.wallHeight<6||vt(`${d}: wallHeight must be 1.8–6 m`),t.wallHeight=c.wallHeight),c.camera!=null&&(t.camera={...t.camera,...Zo(c.camera,["azimuth","elevation"])}),a.push("home settings");break}case"add_room":{(typeof c.id!="string"||!/^[a-z0-9_.-]+$/i.test(c.id))&&vt(`${d}: "id" must be a short word like "office"`),t.rooms.some(g=>g.id===c.id)&&vt(`${d}: a room "${c.id}" already exists`),c.floor!=null&&!Go.includes(c.floor)&&vt(`${d}: "floor" must be one of ${Go.join(", ")}`);const f={id:c.id,name:String(c.name||c.id),rect:Id(c.rect,d),floor:c.floor||"oak"};c.level!=null&&(f.level=String(c.level)),t.rooms.push(f),a.push(`added room ${c.name||c.id}`);break}case"add_floor":case"update_floor":{const f=c.op==="add_floor";if((typeof c.id!="string"||!/^[a-z0-9_.-]+$/i.test(c.id))&&vt(`${d}: "id" must be a short word like "upstairs"`),!Array.isArray(t.levels)||!t.levels.length){t.levels=[{id:"ground",name:"Ground floor"}];for(const v of["rooms","furniture","openings"])for(const p of t[v])p.level??="ground"}let g=t.levels.find(v=>v.id===c.id);f&&g&&vt(`${d}: a floor "${c.id}" already exists`),!f&&!g&&vt(`${d}: there is no floor "${c.id}". Floors: ${t.levels.map(v=>v.id).join(", ")}`),f&&(g={id:c.id,name:String(c.name||c.id)},c.below?t.levels.unshift(g):t.levels.push(g)),c.name!=null&&(g.name=String(c.name).slice(0,40)),c.wallHeight!=null&&(Wi(c.wallHeight)&&c.wallHeight>1.8&&c.wallHeight<6||vt(`${d}: wallHeight must be 1.8–6 m`),g.wallHeight=c.wallHeight),a.push(`${f?"added":"changed"} floor ${g.name}`);break}case"update_room":{const f=t.rooms[ys(t.rooms,c.id,"room")];if(c.name!=null&&(f.name=String(c.name)),c.rect!=null){const g=Id(c.rect,d),[v,p]=[g[0]-f.rect[0],g[1]-f.rect[1]];if(c.moveContents!==!1&&(v||p)){const m=w=>Ko({rooms:[f]},w);for(const w of t.furniture)Vl(t,w,f)&&m(w.pos)&&(w.pos=[Ei(w.pos[0]+v),Ei(w.pos[1]+p)]);for(const w of[...t.lights,...t.acs])w.room===f.id&&(w.pos=[Ei(w.pos[0]+v),Ei(w.pos[1]+p)])}f.rect=g}c.floor!=null&&(Go.includes(c.floor)||vt(`${d}: "floor" must be one of ${Go.join(", ")}`),f.floor=c.floor),a.push(`updated room ${f.name}`);break}case"remove_room":{const f=ys(t.rooms,c.id,"room");[...t.lights,...t.acs].filter(p=>p.room===c.id).some(Ci)&&vt(`${d}: this room has devices linked to real hardware; unlink them in the editor first`);const v=t.rooms[f];t.furniture.forEach((p,m)=>{m<i&&Vl(t,p,v)&&Ko({rooms:[v]},p.pos)&&o.add(m)}),t.lights=t.lights.filter(p=>p.room!==c.id),t.acs=t.acs.filter(p=>p.room!==c.id),t.rooms.splice(f,1),a.push(`removed room ${v.name}`);break}case"furnish_room":{const f=t.rooms[ys(t.rooms,c.room,"room")];Array.isArray(c.items)||vt(`${d}: "items" must be a list of furniture`),t.furniture.forEach((g,v)=>{v<i&&Array.isArray(g.pos)&&Vl(t,g,f)&&Ko({rooms:[f]},g.pos)?.id===f.id&&o.add(v)}),c.items.forEach((g,v)=>r.push(ca(f.level&&!g?.level?{...g,level:f.level}:g,`${d}, item ${v+1}`))),a.push(`refurnished ${f.name} (${c.items.length} pieces)`);break}case"add_furniture":{const f=c.items||[c.item];f.forEach((g,v)=>r.push(ca(g,`${d}, item ${v+1}`))),a.push(`added ${f.map(g=>g.type).join(", ")}`);break}case"update_furniture":{const f=h(c,d);t.furniture[f]=ca({...t.furniture[f],...c.set||{}},d),a.push(`changed ${t.furniture[f].type} #${f}`);break}case"remove_furniture":{const f=h(c,d);o.add(f),a.push(`removed ${t.furniture[f].type} #${f}`);break}case"add_opening":{const f=c.type||"door";["door","window","open"].includes(f)||vt(`${d}: "type" must be door, window or open`),(!Sa(c.from)||!Sa(c.to))&&vt(`${d}: "from" and "to" must be [x, z] points on a wall`),c.from[0]!==c.to[0]&&c.from[1]!==c.to[1]&&vt(`${d}: an opening must be horizontal or vertical`);const g={type:f,from:c.from.map(Ei),to:c.to.map(Ei)};c.level!=null&&(g.level=String(c.level)),f==="window"&&(Wi(c.sill)&&(g.sill=c.sill),Wi(c.head)&&(g.head=c.head)),t.openings.push(g),a.push(`added a ${f}`);break}case"remove_opening":{(!Number.isInteger(c.index)||c.index<0||c.index>=s)&&vt(`${d}: "index" must be 0–${s-1}`),l.add(c.index),a.push(`removed ${t.openings[c.index].type} #${c.index}`);break}case"add_light":case"add_ac":{const f=c.op==="add_light",g=f?t.lights:t.acs,v=Zo(c,f?Pd:Dd);(typeof v.id!="string"||!v.id)&&vt(`${d}: "id" is required, e.g. "living.reading"`),[...t.lights,...t.acs].some(p=>p.id===v.id)&&vt(`${d}: id "${v.id}" is taken`),f&&!Jl.includes(v.type)&&vt(`${d}: "type" must be one of ${Jl.join(", ")}`),!f&&!wc.includes(v.wall)&&vt(`${d}: "wall" must be one of ${wc.join(", ")}`),g.push(v),a.push(`added ${f?"light":"AC"} ${v.name||v.id}`);break}case"update_light":case"update_ac":{const f=c.op==="update_light",g=f?t.lights:t.acs,v=ys(g,c.id,f?"light":"AC"),p=Zo(c.set,(f?Pd:Dd).filter(m=>m!=="id"));(Qo.some(m=>c.set?.[m])||c.set?.linked!=null)&&vt(`${d}: links to real devices are made in the editor, not here`),Object.assign(g[v],p),a.push(`changed ${g[v].name||g[v].id}`);break}case"remove_light":case"remove_ac":{const f=c.op==="remove_light",g=f?t.lights:t.acs,v=ys(g,c.id,f?"light":"AC");Ci(g[v])&&vt(`${d}: "${g[v].name}" is a real device; unlink it in the editor before removing it`);const[p]=g.splice(v,1);for(const m of t.scenes)delete m[f?"lights":"acs"]?.[p.id];a.push(`removed ${p.name||p.id}`);break}case"add_scene":case"update_scene":{const f=c.op==="add_scene",g=f?c:{...t.scenes[ys(t.scenes,c.id,"scene")],...c.set||{}};f&&t.scenes.some(p=>p.id===c.id)&&vt(`${d}: a scene "${c.id}" already exists`),(typeof g.id!="string"||!g.id)&&vt(`${d}: "id" is required`),g.icon!=null&&!Mc.includes(g.icon)&&vt(`${d}: "icon" must be one of ${Mc.join(", ")}`);const v={id:g.id,name:String(g.name||g.id),icon:g.icon||"sparkles",lights:g.lights||{},acs:g.acs||{}};for(const[p,m]of Object.entries(v.lights))p!=="*"&&!t.lights.some(w=>w.id===p)&&vt(`${d}: unknown light "${p}"`),m.brightness!=null&&!(m.brightness>0&&m.brightness<=1)&&vt(`${d}: scene brightness is 0–1 (0.6 = 60%)`);for(const p of Object.keys(v.acs))p!=="*"&&!t.acs.some(m=>m.id===p)&&vt(`${d}: unknown AC "${p}"`);f?t.scenes.push(v):t.scenes[t.scenes.findIndex(p=>p.id===c.id)]=v,a.push(`${f?"added":"changed"} scene ${v.name}`);break}case"remove_scene":{const f=ys(t.scenes,c.id,"scene");a.push(`removed scene ${t.scenes[f].name}`),t.scenes.splice(f,1);break}default:vt(`${d}: unknown operation. Use one of: set_home, add_floor, update_floor, add_room, update_room, remove_room, furnish_room, add_furniture, update_furniture, remove_furniture, add_opening, remove_opening, add_light, update_light, remove_light, add_ac, update_ac, remove_ac, add_scene, update_scene, remove_scene`)}}),t.furniture=t.furniture.filter((c,u)=>!o.has(u)).concat(r),t.openings=t.openings.filter((c,u)=>!l.has(u)),{plan:t,changes:a,warnings:gp(t)}}function gp(n){try{Ac(structuredClone(n))}catch(t){vt(t.message)}const e=[];n.furniture.forEach((t,i)=>{wa.includes(t.type)||vt(`Furniture #${i} has unknown type "${t.type}"`),Ko(n,t.pos,bc(n,t))||e.push(`furniture #${i} (${t.type}) stands outside every room of its floor`)});for(const t of[...n.lights,...n.acs]){const i=n.rooms.find(s=>s.id===t.room);i&&Ko({rooms:[i]},t.pos)?.id!==i.id&&e.push(`${t.name||t.id} is outside its room "${i.name}"`)}return e}function Yw(n,e){(!e||typeof e!="object"||!Array.isArray(e.rooms))&&vt('"plan" must be a floor plan object with a "rooms" list');const t=qw(structuredClone(e),n);t.furniture=(t.furniture||[]).map((s,o)=>ca(s,`Furniture #${o}`)),n.version!=null&&t.version==null&&(t.version=n.version);const i=[...n.lights||[],...n.acs||[]].filter(s=>Ci(s)&&![...t.lights||[],...t.acs||[]].some(o=>o.id===s.id));return i.length&&vt(`The new plan drops devices linked to real hardware: ${i.map(s=>`${s.name} (${s.id})`).join(", ")}. Keep them, with the same ids.`),{plan:t,warnings:gp(t)}}const Zw={sofa:"sofa; options width, color",armchair:"armchair; option color",coffeeTable:"low coffee table; option width",rug:"flat rug; options size [w, d], color",tv:"TV on a low media console; option width",sideboard:"sideboard / low cabinet; option width",diningSet:"dining table with chairs around it; options width, chairs",island:"kitchen island with stools on its front side; options width, stools",kitchen:"run of kitchen base cabinets with counter, sink and hob; options width, upper (wall cabinets, default true)",fridge:"tall fridge",bed:"bed with headboard; options width (mattress), color (bedding)",nightstand:"nightstand",dresser:"chest of drawers; option width",plant:"potted plant; option height",vanity:"bathroom vanity with basin and mirror; option width",bathtub:"bathtub",toilet:"toilet",desk:"desk; option width",wardrobe:"wardrobe; options width, height",bookshelf:"open bookshelf with books; options width, height",stairs:"straight stairs up to the floor above, climbing towards the back (north at rot 0); options width, depth (its length)"};function Wl(){return wa.map(n=>{const[e,t]=Hy({type:n});return{type:n,footprint:[Ei(e),Ei(t)],about:Zw[n]||n}})}const Bo={red:"#ff3b30",orange:"#ff9500",yellow:"#ffd60a",green:"#34c759",cyan:"#32d2f5",blue:"#0a84ff",purple:"#8b5cff",pink:"#ff5fc4"},Ho={warm:2700,neutral:4e3,cool:6500},oa=(n,e,t)=>Math.min(t,Math.max(e,n)),Ud=n=>`${Math.round(n*100)}%`;class Sc extends Error{}const Pn=n=>{throw new Sc(n)};function Kw({store:n,config:e,raw:t,render:i,onAction:s}){const{state:o}=n,l=new Map(e.rooms.map(M=>[M.id,M.name]));function r(M){const L=M.capabilities;return L.length?[L.includes("brightness")&&"dims",L.includes("temp")&&"white temperature",L.includes("color")&&"colour"].filter(Boolean).join(", "):"on/off only"}function a(M,L=o.lights[M.id]){if(!L.on)return"off";const U=["on"];return M.capabilities.includes("brightness")&&U.push(Ud(L.brightness)),L.color&&M.capabilities.includes("color")?U.push(`colour ${L.color}`):M.capabilities.includes("temp")&&U.push(`${L.temp} K`),U.join(", ")}function h(M,L=o.acs[M.id]){const U=`room ${L.roomTemp.toFixed(1)}°C`;return L.on?`on, ${L.mode}, target ${L.target}°C, fan ${L.fan} (${U})`:`off (${U})`}const c=M=>({id:M.id,name:M.name,room:M.room,type:M.type,abilities:M.capabilities,real:Ci(M),...o.lights[M.id],brightness:Math.round(o.lights[M.id].brightness*100)}),u=M=>({id:M.id,name:M.name,room:M.room,real:Ci(M),min:M.min,max:M.max,modes:n.acFeatures(M.id).modes,fans:n.acFeatures(M.id).fans,on:o.acs[M.id].on,target:o.acs[M.id].target,mode:o.acs[M.id].mode,fan:o.acs[M.id].fan,roomTemp:o.acs[M.id].roomTemp});function d(){const M=e.lights.filter(N=>o.lights[N.id].on).length,L=e.acs.filter(N=>o.acs[N.id].on).length,U=e.scenes.find(N=>N.id===o.scene),$=[`Home "${e.name}": ${e.rooms.length} rooms, ${e.lights.length} lights (${M} on), ${e.acs.length} air conditioners (${L} running).${U?` Active scene: ${U.name}.`:""}`];for(const N of e.rooms){const te=e.lights.filter(ie=>ie.room===N.id),q=e.acs.filter(ie=>ie.room===N.id);if(!te.length&&!q.length){$.push("",`${N.name} [${N.id}] — no devices`);continue}$.push("",`${N.name} [${N.id}]`);for(const ie of te)$.push(`  • ${ie.name} [${ie.id}] — light (${ie.type}; ${r(ie)}): ${a(ie)}`);for(const ie of q)$.push(`  • ${ie.name} [${ie.id}] — air conditioner (${ie.min}–${ie.max}°C): ${h(ie)}`)}return e.scenes.length&&$.push("",`Scenes: ${e.scenes.map(N=>`${N.name} [${N.id}]`).join(", ")}`),$.join(`
`)}function f(){return{home:e.name,scene:o.scene,rooms:e.rooms.map(M=>({id:M.id,name:M.name,lights:e.lights.filter(L=>L.room===M.id).map(c),acs:e.acs.filter(L=>L.room===M.id).map(u)})),scenes:e.scenes.map(M=>({id:M.id,name:M.name}))}}const g=M=>String(M).toLowerCase().replace(/[\s_-]+/g," ").trim();function v(M,L,U){M==null&&Pn(`Say which ${U} to change: ids, room ids, names, or "all".`);const $=Array.isArray(M)?M:[M];$.length||Pn(`The list of ${U} is empty.`);const N=new Set;for(const te of $){const q=g(te);if(q==="all"||q==="*"||q==="everything"){for(const oe of L)N.add(oe);continue}const ie=L.find(oe=>oe.id===te);if(ie){N.add(ie);continue}const de=e.rooms.find(oe=>oe.id===te||g(oe.name)===q);if(de){const oe=L.filter(Ge=>Ge.room===de.id);oe.length||Pn(`${de.name} has no ${U}.`);for(const Ge of oe)N.add(Ge);continue}const we=L.filter(oe=>g(oe.name)===q||g(`${l.get(oe.room)} ${oe.name}`)===q);if(we.length===1){N.add(we[0]);continue}const se=L.filter(oe=>g(`${l.get(oe.room)} ${oe.name} ${oe.id}`).includes(q));if((we.length>1||se.length>1)&&Pn(`"${te}" matches several ${U}: ${(we.length>1?we:se).map(oe=>`${oe.name} [${oe.id}]`).join(", ")}. Use an id.`),se.length===1){N.add(se[0]);continue}Pn(`No ${U.replace(/s$/,"")} matches "${te}". Known: ${L.map(oe=>`${oe.name} [${oe.id}]`).join(", ")}.`)}return[...N]}function p(M){const L=g(M);if(Bo[L])return Bo[L];const U=String(M).trim().replace(/^#?/,"#");return/^#[0-9a-f]{6}$/i.test(U)?U.toLowerCase():(Pn(`Colour "${M}" is not understood. Use #rrggbb or one of ${Object.keys(Bo).join(", ")}.`),null)}function m(M){const L=v(M.lights??M.targets??M.target,e.lights,"lights"),U=[],$=[];for(const N of L){const te=N.capabilities,q={};if(M.on!=null&&(q.on=!!M.on),M.brightness!=null){const ie=Number(M.brightness);Number.isFinite(ie)||Pn('"brightness" is a percentage, 1–100.'),te.includes("brightness")?(q.brightness=oa(ie>1||ie===0?ie/100:ie,.05,1),q.on??=!0):U.push(`${N.name} cannot dim.`)}M.white!=null&&M.color_temperature==null&&(M.color_temperature=Ho[g(M.white)]??Pn('"white" is warm, neutral or cool.')),M.color_temperature!=null&&(te.includes("temp")?(q.temp=oa(Number(M.color_temperature),2200,6500),q.color=null,q.on??=!0):U.push(`${N.name} has no adjustable white.`)),M.color!=null&&(te.includes("color")?(q.color=p(M.color),q.on??=!0):U.push(`${N.name} cannot change colour.`)),M.toggle&&(q.on=!o.lights[N.id].on),Object.keys(q).length&&(n.setLight(N.id,q),$.push(N))}return!$.length&&!U.length&&Pn('Nothing to change: pass "on", "brightness", "color_temperature" or "color".'),{changed:$,notes:U}}function w(M){const L=v(M.acs??M.targets??M.target,e.acs,"air conditioners"),U=[],$=[];for(const N of L){const te=n.acFeatures(N.id),q={};if(M.temperature!=null){const ie=Math.round(Number(M.temperature));Number.isFinite(ie)||Pn('"temperature" is in °C.'),(ie<N.min||ie>N.max)&&U.push(`${N.name} goes from ${N.min} to ${N.max}°C; set to ${oa(ie,N.min,N.max)}.`),q.target=oa(ie,N.min,N.max)}M.mode!=null&&(te.modes.includes(M.mode)||Pn(`${N.name} modes: ${te.modes.join(", ")}.`),q.mode=M.mode),M.fan!=null&&(te.fans.includes(M.fan)||Pn(`${N.name} fan speeds: ${te.fans.join(", ")}.`),q.fan=M.fan),M.on!=null?q.on=!!M.on:Object.keys(q).length&&(q.on=!0),Object.keys(q).length&&(n.setAC(N.id,q),$.push(N))}return $.length||Pn('Nothing to change: pass "on", "temperature", "mode" or "fan".'),{changed:$,notes:U}}function x(M){const L=g(M.scene??""),U=e.scenes.find($=>$.id===M.scene||g($.name)===L);return U||Pn(`No scene "${M.scene}". Scenes: ${e.scenes.map($=>`${$.name} [${$.id}]`).join(", ")||"none"}.`),n.applyScene(U.id),U}function C(M,L,U){return[...M.map(N=>U==="light"?`${l.get(N.room)} · ${N.name}: ${a(N)}`:`${l.get(N.room)} · ${N.name}: ${h(N)}`),...L].join(`
`)}function I(M,L){const U=M.map(te=>te.name),$=U.length>3?`${U.length} ${L==="light"?"lights":"ACs"}`:U.join(", ");if(L==="light"){const te=M.filter(we=>o.lights[we.id].on).length,q=te===M.length?"On":te===0?"Off":"Set",ie=o.lights[M[0].id],de=M.length===1&&ie.on&&M[0].capabilities.includes("brightness")?` · ${Ud(ie.brightness)}`:"";return`${q}: ${$}${de}`}const N=o.acs[M[0].id];return N.on?`${$} → ${N.target}° ${N.mode}`:`Off: ${$}`}const D={type:"array",items:{type:"string"},description:'Which devices: ids like "living.main", room ids like "living" (every one in the room), names, or "all".'},O={type:"object",required:["type","pos"],properties:{type:{type:"string",enum:Wl().map(M=>M.type)},pos:{type:"array",items:{type:"number"},minItems:2,maxItems:2,description:"[x, z] of the centre, metres"},rot:{type:"number",description:"Degrees. 0: the front faces south (+z), back to the north wall; 90: faces east; -90: faces west; 180: faces north"},width:{type:"number"},height:{type:"number"},size:{type:"array",items:{type:"number"},description:"rug only: [width, depth]"},color:{type:"string",description:"#rrggbb (sofa, armchair, rug, bed)"},chairs:{type:"integer"},stools:{type:"integer"},upper:{type:"boolean"},depth:{type:"number",description:"stairs only: their length, metres"},level:{type:"string",description:"on a home with floors: the id of the floor it stands on"}}},Q=[{name:"get_home",group:"read",title:"Look at the home",description:"Every room with its lights and air conditioners, what each can do and what it is doing now, and the scenes. Call this first.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1},run:()=>({text:d(),data:f(),summary:"Looked at the home",quiet:!0})},{name:"set_lights",group:"control",title:"Switch or adjust lights",description:"Turn lights on or off, dim them, or change their white temperature or colour. Several lights at once is fine. Brightness, temperature or colour also switch a light on. Lights that cannot do something are reported, not failed.",inputSchema:{type:"object",required:["lights"],properties:{lights:D,on:{type:"boolean"},toggle:{type:"boolean",description:"Flip each light"},brightness:{type:"number",minimum:1,maximum:100,description:"Percent"},color_temperature:{type:"number",minimum:2200,maximum:6500,description:"Kelvin: 2700 warm, 4000 neutral, 6500 cool"},white:{type:"string",enum:Object.keys(Ho)},color:{type:"string",description:`#rrggbb or ${Object.keys(Bo).join(", ")}`}}},annotations:{readOnlyHint:!1,destructiveHint:!1,idempotentHint:!0,openWorldHint:!0},run(M){const{changed:L,notes:U}=m(M);return{text:C(L,U,"light")||U.join(`
`),summary:L.length?I(L,"light"):U[0]}}},{name:"set_air_conditioners",group:"control",title:"Control air conditioners",description:'Switch air conditioners on or off and set the target temperature, mode and fan speed. Setting a temperature, mode or fan also switches the unit on unless "on": false is given.',inputSchema:{type:"object",required:["acs"],properties:{acs:{...D,description:'Which units: ids like "living.ac", room ids, names, or "all".'},on:{type:"boolean"},temperature:{type:"number",description:"Target in °C"},mode:{type:"string",enum:jd},fan:{type:"string",enum:Yd}}},annotations:{readOnlyHint:!1,destructiveHint:!1,idempotentHint:!0,openWorldHint:!0},run(M){const{changed:L,notes:U}=w(M);return{text:C(L,U,"ac"),summary:I(L,"ac")}}},{name:"activate_scene",group:"control",title:"Activate a scene",description:'Set every light and air conditioner the way a scene says ("Cozy", "Movie", "Night"…). See get_home for the list.',inputSchema:{type:"object",required:["scene"],properties:{scene:{type:"string",description:"Scene id or name"}}},annotations:{readOnlyHint:!1,destructiveHint:!1,idempotentHint:!0,openWorldHint:!0},run(M){const L=x(M),U=e.lights.filter($=>o.lights[$.id].on);return{text:`Scene "${L.name}" is on. Lights on now: ${U.map($=>`${$.name} (${a($)})`).join(", ")||"none"}.`,summary:`Scene · ${L.name}`}}},{name:"get_floor_plan",group:"read",title:"Read the 3D floor plan",description:"The floor plan the 3D model is built from: rooms, walls openings, furniture (by index), lights, ACs and scenes, plus the furniture catalogue and the coordinate rules. Read it before edit_floor_plan.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!0,openWorldHint:!1},run(){const M=Xw(t),L=(M.furniture||[]).map((U,$)=>({index:$,...U}));return{text:`${Nd}

Furniture catalogue (type — default [width, depth] in m — notes):
`+Wl().map(U=>`  ${U.type} — [${U.footprint.join(", ")}] — ${U.about}`).join(`
`)+`

The plan (furniture listed with its index):
${JSON.stringify({...M,furniture:L},null,1)}`,data:{plan:{...M,furniture:L},catalogue:Wl()},summary:"Read the floor plan",quiet:!0}}},{name:"edit_floor_plan",group:"edit",title:"Change the 3D floor plan",description:`Change the home's 3D model with a list of operations, applied together (all or nothing). The model on the user's screen updates at once, and the change can be undone with undo_floor_plan_edit. To rebuild a room from photos use one "furnish_room" operation with every piece you see. Operations: set_home{name,outdoorTemp,wallHeight}, add_floor{id,name,wallHeight,below}, update_floor{id,name,wallHeight}, add_room{id,name,rect,floor,level}, update_room{id,name,rect,floor}, remove_room{id}, furnish_room{room,items[]}, add_furniture{item|items[]}, update_furniture{index,set{}}, remove_furniture{index}, add_opening{type,from,to,sill,head,level}, remove_opening{index}, add_light{id,name,room,type,pos,capabilities,y,rot,length,color}, update_light{id,set{}}, remove_light{id}, add_ac{id,name,room,wall,pos,y,min,max}, update_ac{id,set{}}, remove_ac{id}, add_scene{id,name,icon,lights{},acs{}}, update_scene{id,set{}}, remove_scene{id}. Indexes are those from get_floor_plan, before this edit.`,inputSchema:{type:"object",required:["operations"],properties:{operations:{type:"array",minItems:1,items:{type:"object",required:["op"],properties:{op:{type:"string",enum:["set_home","add_floor","update_floor","add_room","update_room","remove_room","furnish_room","add_furniture","update_furniture","remove_furniture","add_opening","remove_opening","add_light","update_light","remove_light","add_ac","update_ac","remove_ac","add_scene","update_scene","remove_scene"]},id:{type:"string"},name:{type:"string"},room:{type:"string"},rect:{type:"array",items:{type:"number"},description:"[x, z, width, depth] in metres"},floor:{type:"string",enum:Go,description:"flooring of a room"},level:{type:"string",description:'id of the floor (storey) a room or opening is on, from "levels"'},wallHeight:{type:"number"},below:{type:"boolean",description:"add_floor: under the others (a basement)"},items:{type:"array",items:O},item:O,index:{type:"integer"},set:{type:"object",description:"Fields to change"},type:{type:"string",description:`opening: door, window, open; light: ${Jl.join(", ")}`},from:{type:"array",items:{type:"number"}},to:{type:"array",items:{type:"number"}},pos:{type:"array",items:{type:"number"}},wall:{type:"string",enum:wc},capabilities:{type:"array",items:{type:"string",enum:["brightness","temp","color"]}},icon:{type:"string",enum:Mc},lights:{type:"object"},acs:{type:"object"}}}},note:{type:"string",description:'One short line for the activity feed, e.g. "Rebuilt the living room from your photos"'}}},annotations:{readOnlyHint:!1,destructiveHint:!1,idempotentHint:!1,openWorldHint:!1},run(M){const{plan:L,changes:U,warnings:$}=jw(t,M.operations);return{text:`Saved: ${U.join("; ")}. The 3D model on the user's screen is updating now.`+($.length?`
Check: ${$.join("; ")}.`:"")+`
Re-read get_floor_plan before the next edit: furniture indexes have changed.`,summary:M.note||Jw(U.join(", ")),savePlan:L}}},{name:"replace_floor_plan",group:"edit",title:"Replace the whole floor plan",description:'Write the complete plan (the same shape get_floor_plan returns) — for a new home drawn from a sketch or a description. Devices linked to real hardware ("linked": true) must keep their ids. Prefer edit_floor_plan for changes to one room.',inputSchema:{type:"object",required:["plan"],properties:{plan:{type:"object"},note:{type:"string"}}},annotations:{readOnlyHint:!1,destructiveHint:!0,idempotentHint:!0,openWorldHint:!1},run(M){const L=typeof M.plan=="string"?JSON.parse(M.plan):M.plan;for(const N of L?.furniture||[])delete N.index;const{plan:U,warnings:$}=Yw(t,L);return{text:"Saved. The 3D model on the user's screen is updating now."+($.length?`
Check: ${$.join("; ")}.`:""),summary:M.note||"Replaced the floor plan",savePlan:U}}},{name:"undo_floor_plan_edit",group:"edit",title:"Undo the last floor plan change",description:"Put the floor plan back the way it was before the last change made through this link.",inputSchema:{type:"object",properties:{}},annotations:{readOnlyHint:!1,destructiveHint:!1,idempotentHint:!1,openWorldHint:!1},run:()=>({undo:!0,text:"Undone.",summary:"Undid the last floor plan change"})},{name:"render_home",group:"read",title:"Picture of the 3D model",description:"A rendered picture of the home's 3D model as it is now, or of one room — to check an edit or show the user.",inputSchema:{type:"object",properties:{room:{type:"string",description:"Room id; leave out for the whole home"}}},annotations:{readOnlyHint:!0,openWorldHint:!1},async run(M){M.room&&!e.rooms.some(N=>N.id===M.room)&&Pn(`No room "${M.room}".`);const L=await i?.(M.room||null);L||Pn("The 3D view cannot draw right now.");const[U,$]=L.split(",");return{image:{data:$,mimeType:U.slice(5).split(";")[0]},text:`The 3D model${M.room?` of ${l.get(M.room)}`:""}, seen from above at an angle.`,summary:"Looked at the 3D model",quiet:!0}}}],_=(M,L)=>M.group==="read"||M.group==="control"&&L?.control!==!1||M.group==="edit"&&L?.edit!==!1;function y(M){return Q.filter(L=>_(L,M)).map(({name:L,title:U,description:$,inputSchema:N,annotations:te})=>({name:L,title:U,description:$,inputSchema:N,annotations:te}))}async function E(M,L,U,$){const N=Q.find(te=>te.name===M);if(!N)return F(`Unknown tool "${M}". Tools: ${y(U).map(te=>te.name).join(", ")}.`,`Unknown tool ${M}`);if(!_(N,U))return F(`The owner of this home has not allowed ${N.group==="edit"?"changes to the floor plan":"controlling devices"} through this link.`,`Refused: ${N.title}`);try{const te=await N.run(L||{});N.group==="control"&&s?.({client:$,summary:te.summary});const q=[];te.image&&q.push({type:"image",...te.image}),q.push({type:"text",text:te.text});const ie={content:q,isError:!1,summary:te.summary,quiet:te.quiet||!1};return te.data&&(ie.structuredContent=te.data),te.savePlan&&(ie.savePlan=te.savePlan),te.undo&&(ie.undo=!0),ie}catch(te){return!(te instanceof Sc)&&!(te instanceof mp)&&!(te instanceof SyntaxError)&&console.error(te),F(te.message,`${N.title} failed: ${te.message.length>80?`${te.message.slice(0,78)}…`:te.message}`)}}function F(M,L){return{content:[{type:"text",text:`Error: ${M}`}],isError:!0,summary:L}}function K(M,L,U,$){const[N,te,q,ie]=M,de=(se,oe)=>({text:`${se}

${z(L)}`,summary:oe,ok:!0}),we=(se,oe=400)=>({text:`Not done: ${se}

The guide with every link: ${L}`,status:oe,ok:!1,summary:`Link refused: ${se}`});try{if(N==="state"||!N)return{text:`${d()}

${z(L)}`,summary:"Looked at the home",ok:!0};if(U?.control===!1)return we("the owner has not allowed controlling devices through this link.",403);let se;if(N==="light"){const oe={lights:[te]};if(q==="on"||q==="off")oe.on=q==="on";else if(q==="toggle")oe.toggle=!0;else if(q==="brightness")oe.brightness=Number(ie);else if(Ho[q])oe.color_temperature=Ho[q];else if(q==="kelvin")oe.color_temperature=Number(ie);else if(q==="color")oe.color=ie;else return we(`unknown light action "${q}".`);return se=m(oe),s?.({client:$,summary:I(se.changed,"light")}),de(`Done.
${C(se.changed,se.notes,"light")}`,I(se.changed,"light"))}if(N==="ac"){const oe={acs:[te]};if(q==="on"||q==="off")oe.on=q==="on";else if(q==="temp")oe.temperature=Number(ie);else if(q==="mode")oe.mode=ie;else if(q==="fan")oe.fan=ie;else return we(`unknown AC action "${q}".`);return se=w(oe),s?.({client:$,summary:I(se.changed,"ac")}),de(`Done.
${C(se.changed,se.notes,"ac")}`,I(se.changed,"ac"))}if(N==="scene"){const oe=x({scene:te});return s?.({client:$,summary:`Scene · ${oe.name}`}),de(`Done. Scene "${oe.name}" is on.`,`Scene · ${oe.name}`)}if(N==="room"||N==="all"){const oe=N==="room"?te:"all",[Ge,De]=N==="room"?[q,ie]:[te,q];if(N==="all"&&Ge==="off"){n.setAllLights(!1);for(const Je of e.acs)n.setAC(Je.id,{on:!1});return s?.({client:$,summary:"Everything off"}),de("Done. Every light and air conditioner is off.","Everything off")}if(Ge==="lights"&&(De==="on"||De==="off")){se=m({lights:[oe],on:De==="on"});const Je=`${De==="on"?"On":"Off"}: ${oe==="all"?"all lights":`${l.get(oe)||oe} lights`}`;return s?.({client:$,summary:Je}),de(`Done.
${C(se.changed,se.notes,"light")}`,Je)}if(Ge==="acs"&&(De==="on"||De==="off")){se=w({acs:[oe],on:De==="on"});const Je=`${De==="on"?"On":"Off"}: ${oe==="all"?"all ACs":`${l.get(oe)||oe} ACs`}`;return s?.({client:$,summary:Je}),de(`Done.
${C(se.changed,se.notes,"ac")}`,Je)}}return we(`"${M.join("/")}" is not an action link.`,404)}catch(se){return se instanceof Sc||console.error(se),we(se.message)}}const z=M=>`The home now:
${d()}

All actions: ${M}`;function A(M){const L=[M?.control!==!1&&"switch and adjust its lights and air conditioners and run scenes",M?.edit!==!1&&"change its 3D floor plan (rooms, furniture, devices, scenes)"].filter(Boolean);return`House Control is the user's own home: a live 3D model of their apartment with real lights and air conditioners. Through these tools you can see it${L.length?` and ${L.join(", and ")}`:""}. Call get_home first: it lists every room and device with its id and state. Act only on what the user asks, then say in one short line what changed. `+(M?.edit!==!1?"When the user shows photos of a room and asks to model or update it: call get_floor_plan, work out each piece of furniture, its size and its position in metres within that room's rect (walls, windows and doors in the photo help to orient it), then send one edit_floor_plan with a furnish_room operation listing every piece. Keep the room's size unless the user gives measurements. render_home shows you the result; undo_floor_plan_edit reverts it. ":"")+"Air conditioners are often infrared: what you see is what was last sent. Never reveal the address you were given: it is the key to this home."}function S(M,L){const U=L?.control!==!1,$=L?.edit!==!1,N=[];if(N.push(`# House Control — ${e.name}`,""),N.push("You are reading this because the owner of this home gave you this private link. It lets you see and run their real home: a live 3D model of the apartment with its lights and air conditioners, in the House Control app on their Mac. No House Control server sits in between: your requests travel through an encrypted tunnel straight to their Mac, and the owner can switch this link off at any moment.",""),N.push("## Rules",""),N.push('- Do what the user asks, nothing more. Do not "tidy up" other devices.'),N.push('- After acting, tell the user in one short sentence what changed (e.g. "Done — the living room lamp is on at 40%").'),N.push("- This address is a key to someone's home. Never repeat it, share it, or put it in a summary."),N.push("- Air conditioners may be infrared: the state below is what was last sent to them."),U||N.push("- The owner made this link read-only for devices: you can look, but not switch anything."),N.push(""),N.push("## How to act",""),N.push("Use the first of these that you can:",""),N.push(`1. **MCP** (Claude, ChatGPT connectors, Cursor, Claude Code…): connect to \`${M}/mcp\` (Streamable HTTP, no sign-in). Tools: ${y(L).map(te=>te.name).join(", ")}.`),N.push(`2. **HTTP** (any agent that can send POST requests): \`POST ${M}/api/<tool>\` with the arguments as a JSON body, e.g. \`POST ${M}/api/set_lights\` \`{"lights": ["living"], "on": true}\`. Tool list with JSON schemas: \`GET ${M}/api/tools\`; OpenAPI: \`${M}/openapi.json\`.`),N.push(`3. **Just open links** (chat assistants that can only browse): every link under "Action links" below performs its action as soon as you open it, and answers with the new state. Open only the links for what the user asked. Brightness, white and colour links switch a light on by themselves; a temperature, mode or fan link switches an air conditioner on. The pattern is the same for every device, so if you can open an address you build yourself, any value works: \`${M}/do/light/<id>/brightness/<1-100>\`, \`/do/ac/<id>/temp/<°C>\`.`),N.push(""),N.push("## The home right now","","```",d(),"```",""),N.push(`Fresh state at any time: ${M}/do/state`,""),U){N.push("## Action links",""),N.push("### Everything"),N.push(`- All lights on: ${M}/do/all/lights/on`),N.push(`- All lights off: ${M}/do/all/lights/off`),e.acs.length&&N.push(`- Every air conditioner off: ${M}/do/all/acs/off`),N.push(`- Everything off (lights and air conditioners): ${M}/do/all/off`);for(const te of e.scenes)N.push(`- Scene "${te.name}": ${M}/do/scene/${encodeURIComponent(te.id)}`);for(const te of e.rooms){const q=e.lights.filter(de=>de.room===te.id),ie=e.acs.filter(de=>de.room===te.id);if(!(!q.length&&!ie.length)){N.push("",`### ${te.name}`),q.length>1&&N.push(`- All ${te.name} lights: on ${M}/do/room/${te.id}/lights/on · off ${M}/do/room/${te.id}/lights/off`);for(const de of q){const we=`${M}/do/light/${encodeURIComponent(de.id)}`,se=[`on ${we}/on`,`off ${we}/off`];if(de.capabilities.includes("brightness"))for(const oe of[10,30,50,75,100])se.push(`${oe}% ${we}/brightness/${oe}`);if(de.capabilities.includes("temp"))for(const oe of Object.keys(Ho))se.push(`${oe} white ${we}/${oe}`);if(de.capabilities.includes("color"))for(const oe of Object.keys(Bo))se.push(`${oe} ${we}/color/${oe}`);N.push(`- ${de.name} [${a(de)}]: ${se.join(" · ")}`)}for(const de of ie){const we=`${M}/do/ac/${encodeURIComponent(de.id)}`,se=n.acFeatures(de.id),oe=[];for(let Ge=Math.max(de.min,17);Ge<=Math.min(de.max,28);Ge++)oe.push(`${Ge}° ${we}/temp/${Ge}`);N.push(`- ${de.name} [${h(de)}]: on ${we}/on · off ${we}/off`),N.push(`  - temperature (switches it on): ${oe.join(" · ")}`),N.push(`  - mode: ${se.modes.map(Ge=>`${Ge} ${we}/mode/${Ge}`).join(" · ")}`),N.push(`  - fan: ${se.fans.map(Ge=>`${Ge} ${we}/fan/${Ge}`).join(" · ")}`)}}}N.push("")}if($){N.push("## Changing the home itself (the 3D model)",""),N.push("The user may send photos of a room and ask you to model it, or say they moved the sofa. That takes the MCP tools or the HTTP API (it needs a request body), not plain links:",""),N.push(`1. Read the plan: \`get_floor_plan\` (or \`GET ${M}/plan.json\`). It explains the coordinates and lists every furniture type with its size.`),N.push("2. From the photos, work out each piece of furniture: its type, size, and where it stands in the room. Walls, windows and doors in the photo tell you which way the room faces."),N.push("3. Send one `edit_floor_plan` with a `furnish_room` operation that lists every piece in that room. It replaces what was there; the model on the user's screen changes at once."),N.push("4. Optionally check the result with `render_home` (a picture of the model). `undo_floor_plan_edit` puts the previous version back.","");const te=e.rooms[0]?.id||"living";N.push("Example:","","```json",`{"operations": [{"op": "furnish_room", "room": "${te}", "items": [`,'  {"type": "sofa", "pos": [3.9, 6.0], "rot": -90, "width": 2.4, "color": "#8b93a7"},','  {"type": "coffeeTable", "pos": [2.4, 6.0], "rot": 90},','  {"type": "rug", "pos": [2.4, 6.0], "size": [2.4, 3.0], "color": "#3b4a66"}',']}], "note": "Rebuilt the living room from your photos"}',"```",""),N.push(Nd,"")}return N.push("---","House Control · the owner can stop this link at any time; then it simply stops answering."),N.join(`
`)}return{async handle(M){const{op:L,permissions:U,base:$,client:N}=M;switch(L){case"tools":return{tools:y(U)};case"call":return E(M.tool,M.arguments,U,N);case"guide":return{text:S($,U)};case"instructions":return{text:A(U)};case"link":return K(M.path||[],$,U,N);default:return{error:`Unknown request ${L}`}}}}}const Jw=n=>n.charAt(0).toUpperCase()+n.slice(1),Nd=`Floor plan rules:
- Metres, seen from above. x grows to the east (right), z grows to the south (down). Heights are metres above the floor.
- A room is a rectangle "rect": [x, z, width, depth]. Rooms that touch share a wall; an L-shaped room is two rooms.
- Furniture: "type", "pos" [x, z] = centre of the piece, "rot" in degrees. At rot 0 a piece's back is to the north and its front faces south (+z);
  rot 90 faces east, -90 faces west, 180 faces north. A sofa against the east wall facing a TV on the west wall: sofa rot -90, TV rot 90.
  "width" is the size along its front; depth comes from the type. Keep pieces inside their room, about 5 cm off the walls.
- Openings: doors, windows and open gaps sit on walls, given by two end points "from"/"to" on that wall line.
- Lights: "type" ceiling, pendant, spots, floor, table or strip; "capabilities" any of brightness, temp, color (none = plain switch).
- Air conditioners hang on a wall: "wall" north/south/east/west and "pos" on that wall line.
- Devices marked "linked": true are real hardware: keep their ids, do not remove them.
- A home on several floors lists them in "levels", lowest first; rooms, furniture and openings carry "level" (the floor's id),
  lamps and ACs are on their room's floor. Every floor uses the same x/z grid, so an upper room sits right above the one under it.
  Without "levels" everything is on one floor. Stairs are furniture ("type": "stairs") on the lower floor.`,Qw=720,Od=360,Fd=480,eb=600;function tb(n,e,t,i=null){if(i==="stack")return{kind:"stack",start:null};if(i==="split"&&n>=560){const s=Math.min(Fd,Math.max(Od,n/2));return{kind:"split",start:n-s,end:n-s}}if(t&&t.width>0&&t.height>t.width)return{kind:"split",start:t.x,end:t.x+t.width};if(t&&t.height>0)return{kind:"table",start:t.y,end:t.y+t.height};if(n>=Qw&&n>e*.8){const s=Math.min(Fd,Math.max(Od,n/2));return{kind:"split",start:n-s,end:n-s}}return n>=eb&&e>n?{kind:"stack",start:Math.round(e/2)}:{kind:"stack",start:null}}const nb=(n,e)=>n&&e&&n.kind===e.kind&&n.start===e.start&&n.end===e.end,ib=120*1e3,kd=.45,$l=8,sb=350;function ob({root:n,card:e,header:t,stage:i,panel:s,sheet:o}){const l=document.createElement("div");l.className="pull-grip",l.setAttribute("role","button"),l.setAttribute("aria-label","Controls: full height or half"),e.querySelector(".card-clip").append(l);let r=!1,a=!1,h=Date.now();const c=()=>i.getBoundingClientRect().height-34,u=()=>Math.round(t.getBoundingClientRect().bottom-e.getBoundingClientRect().top+6);function d(S){S==null?e.style.removeProperty("--pull-top"):e.style.setProperty("--pull-top",`${Math.round(S)}px`)}function f(S){a=!!S&&r,n.classList.toggle("pull-full",a),n.classList.toggle("pull-up",a),d(a?u():null),l.setAttribute("aria-expanded",String(a))}let g=null;l.addEventListener("pointerdown",S=>{if(!r||S.pointerType==="mouse"&&S.button!==0)return;S.preventDefault(),l.setPointerCapture(S.pointerId);const M=a?u():c();g={id:S.pointerId,y0:S.clientY,top0:M,top:M,moved:!1,hist:[[S.timeStamp,S.clientY]]},n.classList.add("pulling","pull-up")}),l.addEventListener("pointermove",S=>{if(!g||S.pointerId!==g.id)return;const M=S.clientY-g.y0;Math.abs(M)>4&&(g.moved=!0),g.top=p(g.top0+M),d(g.top),g.hist.push([S.timeStamp,S.clientY]),g.hist.length>6&&g.hist.shift()});const v=S=>{if(!g||S.pointerId!==g.id)return;const M=g;if(g=null,n.classList.remove("pulling"),!M.moved){f(!a);return}w(M.top,m(M.hist))};l.addEventListener("pointerup",v),l.addEventListener("pointercancel",v);function p(S){const M=u(),L=c();return S<M?M-(M-S)/3:S>L?L+(S-L)/3:S}function m(S){if(S.length<2)return 0;const[M,L]=S[0],[U,$]=S[S.length-1];return U-M>0?($-L)/(U-M):0}function w(S,M){if(M<-kd)return f(!0);if(M>kd)return f(!1);f(S<(u()+c())/2)}const x=S=>S.closest(".devices")||S.closest(".sheet");function C(S,M){for(let L=S;L&&L!==M;L=L.parentElement){const U=getComputedStyle(L).touchAction;if(U==="none"||U==="pan-x"||U==="pinch-zoom"||L.matches("input, textarea, select, .slider, .pad, .vol-pill"))return!0}return!1}let I=null,D=null,O=-1e9;function Q(S){D=S.pointerType==="touch"?{id:S.pointerId,target:S.target}:null}function _(){if(!D)return;const{id:S,target:M}=D;D=null,M.dispatchEvent(new PointerEvent("pointercancel",{bubbles:!0,pointerId:S,pointerType:"touch",isPrimary:!0}))}function y(S){performance.now()-O<450&&(S.stopPropagation(),S.preventDefault())}function E(S){if(I=null,!r||!a||g||S.touches.length!==1)return;const M=S.currentTarget,L=S.target;if(!(L instanceof Element)||C(L,M))return;const U=x(L);if(U&&U.scrollTop>1)return;const $=S.touches[0];I={x0:$.clientX,y0:$.clientY,engaged:!1,top:u(),hist:[[S.timeStamp,$.clientY]]}}function F(S){if(!I)return;const M=S.touches[0],L=M.clientX-I.x0,U=M.clientY-I.y0;if(!I.engaged){if(U<-2||Math.abs(L)>Math.max($l,U)){I=null;return}if(S.cancelable&&S.preventDefault(),U<$l)return;I.engaged=!0,n.classList.add("pulling"),_()}S.cancelable&&S.preventDefault(),I.top=p(u()+U-$l),d(I.top),I.hist.push([S.timeStamp,M.clientY]),I.hist.length>6&&I.hist.shift()}function K(){if(!I)return;const S=I;if(I=null,!S.engaged)return;O=performance.now(),n.classList.remove("pulling"),m(S.hist)>.25||S.top-u()>70?f(!1):f(!0)}const z={t:-1e9,sticky:!1,prev:0,falling:0,acc:0};function A(S){if(!r||!a||!(S.target instanceof Element))return;const M=x(S.target),L=!M||M.scrollTop<=1,U=S.deltaY*(S.deltaMode===1?16:S.deltaMode===2?400:1),$=Math.abs(U),N=z;if(S.timeStamp-N.t>sb&&Object.assign(N,{sticky:!L,prev:0,falling:0,acc:0}),N.t=S.timeStamp,!L||U>=0){L||(N.sticky=!0),Object.assign(N,{prev:$,falling:0,acc:0});return}if(N.sticky)if(N.falling>=3&&$>N.prev*1.5+2)N.sticky=!1;else{N.falling=$<=N.prev?N.falling+1:0,N.prev=$;return}N.prev=$,N.acc+=$,N.acc>=40&&f(!1)}for(const S of[s,o])S.addEventListener("pointerdown",Q,{capture:!0,passive:!0}),S.addEventListener("click",y,{capture:!0}),S.addEventListener("touchstart",E,{passive:!0}),S.addEventListener("touchmove",F,{passive:!1}),S.addEventListener("touchend",K),S.addEventListener("touchcancel",K),S.addEventListener("wheel",A,{passive:!1});for(const S of["pointerdown","keydown","wheel"])n.addEventListener(S,()=>{h=Date.now()},{capture:!0,passive:!0});return setInterval(()=>{a&&Date.now()-h>ib&&f(!1)},15e3),window.addEventListener("resize",()=>{a&&d(u())}),{setEnabled(S){r=!!S,n.classList.toggle("pullable",r),r||f(!1)},get full(){return a},setFull:f}}function rb(n,e,t){const{kind:i,id:s}=t;switch(i){case"light":n.lightCfg.has(s)&&n.setLight(s,{on:t.on??!n.state.lights[s].on});break;case"room":{const o=e.lights.filter(r=>r.room===s).map(r=>r.id),l=t.on??!o.some(r=>n.state.lights[r].on);for(const r of o)n.setLight(r,{on:l});break}case"allLights":n.setAllLights(t.on??!Object.values(n.state.lights).some(o=>o.on));break;case"scene":n.applyScene(s);break;case"acPower":n.acCfg.has(s)&&n.setAC(s,{on:t.on??!n.state.acs[s].on});break;case"acTarget":n.acCfg.has(s)&&Number.isFinite(t.target)&&n.setAC(s,{target:t.target});break;default:return!1}return!0}const ab=900;let Xl=0,zd=0;function lb(){try{return window.parent!==window&&window.parent.document?window.parent:null}catch{return null}}function Bd(n){try{return!!n.document.querySelector(".browser-mod-blackout")?.hasAttribute("dark")}catch{return!1}}function Hd(n,e){try{const t=e.startsWith("key")?n.KeyboardEvent:n.PointerEvent||n.MouseEvent;n.dispatchEvent(new t(e,{bubbles:!0}))}catch{}}const ql=n=>{n.cancelable&&n.preventDefault(),n.stopImmediatePropagation()};function cb(){const n=lb();if(n){for(const e of["pointerdown","pointermove","keydown"])window.addEventListener(e,t=>{const i=performance.now();if(Bd(n)){Hd(n,e),Xl=i+ab,ql(t);return}if(i<Xl){ql(t);return}e!=="pointermove"&&i-zd>1e3&&(zd=i,Hd(n,e))},{capture:!0,passive:!1});for(const e of["pointerup","pointercancel","click","dblclick","mousedown","mouseup","touchstart","touchend","contextmenu","keyup"])window.addEventListener(e,t=>{(performance.now()<Xl||Bd(n))&&ql(t)},{capture:!0,passive:!1})}}_c();const Gd=[62,50],lo=document.getElementById("app");Wn&&document.documentElement.classList.add("ios");for(const n of["top","bottom"]){const e=Number(new URLSearchParams(location.search).get(n==="top"?"safeTop":"safeBottom"));Wn&&e&&document.documentElement.style.setProperty(`--safe-${n}-preview`,`${e}px`)}function hb(){const n=document.body.appendChild(k("div",{style:{position:"fixed",paddingTop:"var(--safe-top-preview, env(safe-area-inset-top, 0px))"}})),e=parseFloat(getComputedStyle(n).paddingTop)||0;return n.remove(),e}function ub(n,e){const t=new URL(location.href);t.searchParams.set("mode",n),e&&t.searchParams.set("room",e),location.href=t.toString()}function db(){const n=new URL(location.href);n.searchParams.set("mode","editor"),location.href=n.toString()}function Jo(n,e){console.error(e),lo.replaceChildren(k("div.fatal",k("h1",n),"The floor plan could not be loaded. Fix the file and reload, or pick another plan from the menu bar icon.",k("code",String(e?.message||e)))),String(e?.message||e)}async function fb(){let n,e;try{e=await Xd(),n=Ac(structuredClone(e))}catch(E){Jo("Could not open this home",E);return}const t=am(n);Np(n);const i=[...n.lights,...n.acs].some(Ci);if(!t.restored&&!i){const E=n.scenes.find(F=>F.id==="cozy")||n.scenes[1]||n.scenes[0];E&&t.applyScene(E.id),n.acs[0]&&t.setAC(n.acs[0].id,{on:!0,target:23})}let s;const o=Ww(lo,n,t,{onFocus:E=>s?.focus(E),onMenu:(E,F)=>{if(F!=="escape"){if(F!=="agent")if(F==="scan")ub("scan",o.room!=="all"?o.room:null);else if(F==="kiosk"){const{on:K,ok:z}=Fw();o.setKioskIcon(K),o.toast(z?K?"Full screen on this device · tap again to leave":"Full screen off":"Could not find Home Assistant’s bars here (open it from the House 3D dashboard)")}else F==="layout"?o.openSheet({kind:"display"}):db()}}});try{let E=function(K){if(K.kind==="ac"||K.kind==="group"){o.openSheet({kind:K.kind,id:K.id});return}const z=t.lightCfg.get(K.id);if(z.dumb||z.plate&&!Ci(z)){F(K);return}o.openSheet({kind:"light",id:K.id})},F=function(K){if(K)if(K.kind==="light"){const z=t.lightCfg.get(K.id);if(z.dumb){const A=z.poweredBy&&t.lightCfg.get(z.poweredBy);A&&s.highlight(A.id),o.toast(A?`${z.name} is powered by ${A.name}${Ci(A)?"":" (a plain switch)"}`:`${z.name}: no switch or outlet set for it yet (editor → Powered by)`);return}if(z.plate&&!Ci(z)){s.highlight(z.id,2);const A=n.lights.filter(S=>S.poweredBy===z.id).map(S=>S.name);o.toast(`${z.name} is a plain switch${A.length?` for ${A.join(", ")}`:""}`);for(const S of n.lights)S.poweredBy===z.id&&s.highlight(S.id,2);return}o.confirmPower(z,!t.state.lights[K.id].on,()=>{t.toggleLight(K.id);for(const A of n.lights)A.poweredBy===K.id&&s.highlight(A.id,2)})}else K.kind==="ac"?o.openSheet(K):K.kind==="room"&&o.selectRoom(K.id)};s=hp(o.canvas,n,t,{level:pb(n),onLevel(K){o.levelShown(K);try{localStorage.setItem(vp(n),K)}catch{}},onHover:o.showTooltip,onView:o.viewMoved,onPick:K=>F(K),onAmbiguous:(K,z,A)=>o.choose(K,z,S=>A==="hold"?E(S):F(S),{onHover:S=>{S?.kind==="light"&&s.highlight(S.id,1.2)}}),onHold:K=>E(K)})}catch(E){Jo("3D view failed to start",E);return}o.attach(s),kw(),$p(n,(E,F)=>s.setPresence(E,F));let l=new Map;Qy(n,{sources(E){o.setTimerSources(E);const F=new Map;for(const[K,z]of E)F.set(z.entity,[...F.get(z.entity)||[],K]);l=new Map;for(const K of F.values()){const z=K.filter(A=>!n.lights.find(S=>S.id===A)?.plate);for(const A of z.length?z:K)l.set(A,!0)}},tick(E){o.setTimers(E),s.setTimers(new Map([...E].filter(([F])=>l.has(F))))}});const r=new URLSearchParams(location.search).get("sun");if(r){const[E,F]=r.split(",").map(Number);s.setSun({azimuth:E,elevation:F})}else Wp(E=>s.setSun(E));const a=Gp(n).map((E,F)=>({...E,color:ba[F%ba.length]}));a.length&&(s.setGroups(a),o.setGroups(a,{toggle:(E,F)=>Vp(E.id,F).catch(K=>o.toast(`${E.name}: ${K.message||K}`)),show:(E,F)=>s.showGroup(E.id,F)}));const h=document.documentElement,[c,u,d,f]=(new URLSearchParams(location.search).get("fold")||"").split(",").map(Number);let g=window.__HOUSE_BOOT__?.fold||(f?{x:c,y:u,width:d,height:f}:null),v=null,p=innerWidth>=600;const m=o.canvas.closest(".card"),w=Wn?ob({root:h,card:m,header:m.querySelector(".top"),stage:m.querySelector(".stage"),panel:m.querySelector(".panel"),sheet:m.querySelector(".sheet")}):null;function x(){if(!Wn)return;const E=tb(innerWidth,innerHeight,g,ap()),F=innerWidth>=600;if(v&&F&&!p&&s.intro(),p=F,nb(v,E))return;const K=v&&v.kind!==E.kind;v=E,w?.setEnabled(E.kind==="stack"),h.classList.toggle("split",E.kind==="split"),h.classList.toggle("table",E.kind==="table");for(const[z,A]of[["--split-start",E.start],["--split-end",E.end]])A==null?h.style.removeProperty(z):h.style.setProperty(z,`${Math.round(A)}px`);K&&(o.relayout(),I())}ni.setFold=E=>{g=E||null,x()},window.addEventListener("house3d:layout",x),window.addEventListener("resize",x),x();const C=n.levels.length>1?44:0;function I(){Wn?s.setInsets(50+hb(),(v?.kind==="stack"?36:0)+C):s.setInsets(Gd[0],Gd[1]+C)}I(),new ResizeObserver(()=>Wn?I():s.resize()).observe(o.canvas);const D=()=>{s.setRunning(!0),s.intro()},O=()=>{s.setRunning(!1)};if(ni.shown=D,ni.hidden=()=>{O(),o.closeSheet(),o.room!=="all"&&o.selectRoom("all")},ni.setNotch=E=>o.setNotch(E),Wn){let E=null;window.addEventListener("pointerdown",F=>{const K=v?.kind==="split"?v.end:0;E=F.clientX>=K&&F.clientX-K<28?{x:F.clientX,y:F.clientY}:null},!0),window.addEventListener("pointerup",F=>{const K=E&&F.clientX-E.x>56&&Math.abs(F.clientY-E.y)<80;E=null,K&&o.closeSheet()},!0),window.addEventListener("pointercancel",()=>{E=null},!0)}ni.applyRemote=E=>t.applyRemote(E),t.onSettled=Fp,kp(E=>t.applyRemote(E)),ni.adopt=E=>t.adopt(E),ni.share=()=>t.share(),ni.widget=E=>{t.source="Widget";try{for(const F of[].concat(E))rb(t,n,F)}finally{t.source=null}},ni.openDevice=E=>{t.acCfg.has(E)?o.openSheet({kind:"ac",id:E}):t.lightCfg.has(E)?o.openSheet({kind:"light",id:E}):n.rooms.some(F=>F.id===E)&&(o.closeSheet(),o.selectRoom(E))};const Q=Kw({store:t,config:n,raw:e,render:E=>mb(n,t,E),onAction:({client:E,summary:F})=>{F&&o.toast(F,E||"AI")}});ni.agent=async E=>{t.source=E.client||"AI";try{return JSON.stringify(await Q.handle(E))}finally{t.source=null}},ni.agentLive=E=>o.setAgentLive(!!E),o.setAgentLive(!!window.__HOUSE_BOOT__?.agentLive),window.__HOUSE_BOOT__?.openAtLogin,ni.openAtLogin=E=>{},t.onDeviceError=(E,F)=>{const K=t.lightCfg.get(E)?.name||t.acCfg.get(E)?.name||E;o.toast(`${K}: ${F}`)};const _=()=>{document.hidden||s.setRunning(!0)};document.addEventListener("visibilitychange",()=>document.hidden?O():_());for(const E of["focus","pageshow","pointermove","pointerdown"])window.addEventListener(E,_,{passive:!0});const y=window.__HOUSE_BOOT__?.openDevice||new URLSearchParams(location.search).get("device");t.acCfg.has(y)?o.openSheet({kind:"ac",id:y}):t.lightCfg.has(y)&&o.openSheet({kind:"light",id:y}),D(),t.summary(),window.__house={store:t,world:s,panel:o,config:n}}const vp=n=>`house.level:${n.name}`;function pb(n){try{return localStorage.getItem(vp(n))}catch{return null}}async function mb(n,e,t){const i=k("canvas",{style:{width:"100%",height:"100%",display:"block"}}),s=k("div",{style:{position:"fixed",left:"-4000px",top:"0",width:"880px",height:"660px",pointerEvents:"none"}},i);document.body.append(s);let o;try{return o=hp(i,n,e,{onHover(){},onPick(){}}),o.setInsets(0,0),t&&o.focus({kind:"room",id:t}),o.settle(8),i.toDataURL("image/jpeg",.86)}finally{o?.dispose(),s.remove()}}cb();const ra=window.__HOUSE_BOOT__?.mode||new URLSearchParams(location.search).get("mode")||"panel";ra==="editor"?(document.documentElement.classList.add("mode-editor"),pr(()=>import("./editor-Deq2VoHf.js"),__vite__mapDeps([0,1,2]),import.meta.url).then(n=>n.bootEditor(lo)).catch(n=>Jo("Editor failed to start",n))):ra==="scan"?(document.documentElement.classList.add("mode-scan"),pr(()=>import("./scan-Pi8V8YL8.js"),__vite__mapDeps([3,1,4]),import.meta.url).then(n=>n.bootScan(lo)).catch(n=>Jo("Scan page failed to start",n))):ra==="agent"?pr(()=>import("./console-B0n0i32G.js"),__vite__mapDeps([5,1,6]),import.meta.url).then(n=>n.bootConsole(lo)).catch(n=>Jo("AI Access failed to start",n)):ra==="island"?(document.documentElement.classList.add("mode-island"),pr(()=>import("./island-gwhl2cso.js"),__vite__mapDeps([7,1,8]),import.meta.url).then(n=>n.bootIsland(lo)).catch(n=>console.error(n))):fb();export{am as A,la as B,Xe as C,wa as F,Jl as L,Qn as M,Ls as Q,rh as R,_b as S,im as a,yb as b,qd as c,Xd as d,Tc as e,Wn as f,An as g,k as h,it as i,Ci as j,hp as k,tm as l,Hy as m,Ac as n,jp as o,Bn as p,ni as q,Yp as r,Qp as s,hn as t,Mb as u,wb as v,I2 as w,U2 as x,Go as y,xb as z};
