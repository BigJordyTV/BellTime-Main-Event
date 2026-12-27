const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const script=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').split('<script>\n')[1].split('</script>')[0]
const slice=(a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)))
const wait=()=>new Promise(resolve=>setImmediate(resolve))
function node(tag='div'){
 return {tag,hidden:false,disabled:false,children:[],textContent:'',value:'',files:[],
   focus(){focus=this},click(){if(!this.disabled)this.onclick?.()},append(child){this.children.push(child)},replaceChildren(...children){this.children=children},
   get firstElementChild(){return this.children[0]},reportValidity(){return +this.value>=1&&+this.value<=44 && Number.isInteger(+this.value)},
   pause(){},showModal(){this.open=true},close(){this.open=false}}
}
let focus
const nodes=new Map()
const $=id=>{if(!nodes.has(id)){const n=node();n.id=id;nodes.set(id,n)}return nodes.get(id)}
const effects=[],messages=[],saved=[],timeouts=[]
const match={s:[[0],[1]],belt:true,w:1,type:'Singles'}
const people=[{n:'First wrestler',seconds:2},{n:'Second wrestler',seconds:3}]
const state={people,shows:[{matches:[match]}],current:0}
const say=s=>messages.push(s)
const dbStore=new Map()
const urls=new Map()
let urlId=0
class MockAudio {
 constructor(){this.duration=1;this.paused=true;this.volume=1}
 set src(v){this._src=v;const file=urls.get(v);queueMicrotask(()=>{if(file?.name==='bad.mp3')this.onerror?.();else this.onloadedmetadata?.()})}
 get src(){return this._src}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
 removeAttribute(){delete this._src}
 load(){}
}
const db={objectStoreNames:{contains:()=>true},transaction(){
 const tx={objectStore:()=>({
  get(i){const r={};queueMicrotask(()=>{r.result=dbStore.get(i);r.onsuccess?.()});return r},
  put(f,i){dbStore.set(i,f);queueMicrotask(()=>tx.oncomplete?.())},
  delete(i){dbStore.delete(i);queueMicrotask(()=>tx.oncomplete?.())}
 })};return tx}}
const indexedDB={open(){const r={result:db};queueMicrotask(()=>r.onsuccess?.());return r}}
$('artist').value='0';$('seconds').value='2'
const testMath=Object.create(Math)
testMath.random=Math.random
const ctx=vm.createContext({$,node,state,show:()=>state.shows[0],name:i=>people[i].n,group:g=>g.map(i=>people[i].n).join(' and '),say,save:s=>{saved.push(s);say(s+' Saved locally.')},card:()=>{},stopEffects:()=>effects.push('stopped'),cue:id=>effects.push(id),document:{createElement:node,addEventListener(){ }},Audio:MockAudio,URL:{createObjectURL(f){const id='blob:test'+(++urlId);urls.set(id,f);return id},revokeObjectURL(id){urls.delete(id)}},indexedDB,Blob,console,Math:testMath,Date,ArrayBuffer,DataView,Int16Array,Set,Map,Number,Promise,queueMicrotask,DEFAULT_AUDIO:{music:35,effects:45,muted:false},audioSettings:{music:35,effects:45,muted:false},setTimeout:(f,ms)=>{const t={f,ms,cleared:false};timeouts.push(t);return t},clearTimeout:t=>{if(t)t.cleared=true}})
vm.runInContext(slice('let db = null','function setVenue(')+'\ndbPromise = openMusicStorage();',ctx)
vm.runInContext(slice('function run(i) {','function describe(long)'),ctx)
;(async()=>{
 await wait()
 // Original built-in WAV generator stays local and produces 44s mono PCM.
 const blob=vm.runInContext('score(0)',ctx)
 const bytes=Buffer.from(await blob.arrayBuffer())
 assert.equal(bytes.subarray(0,4).toString(),'RIFF')
 assert.equal(bytes.subarray(8,12).toString(),'WAVE')
 assert.equal(bytes.readUInt32LE(24),22050)
 assert.equal(bytes.readUInt32LE(40)/2/22050,44)
 assert.equal(vm.runInContext('trackLength({seconds:100})',ctx),44)
 assert.equal(vm.runInContext('trackLength({seconds:0})',ctx),1)
 console.log('PASS original generated entrance audio WAV format and 44-second duration')
 // Validate and assign custom file through mocked browser Audio and IndexedDB.
 $('file').files=[{name:'test-tone.wav',size:32044}]
 await vm.runInContext('assignTrack()',ctx)
 assert.equal(people[0].file,'test-tone.wav')
 assert(dbStore.has(0))
 assert.match($('track').textContent,/test-tone.wav/)
 $('file').files=[{name:'bad.mp3',size:17}]
 await vm.runInContext('assignTrack()',ctx)
 assert.equal(people[0].file,'test-tone.wav')
 assert.match(messages.at(-1),/not supported/)
 $('file').files=[]
 vm.runInContext('play([0,1])',ctx)
 await wait()
 assert.match(messages.at(-1),/Introducing First wrestler: test-tone.wav/)
 const timer=timeouts.filter(t=>!t.cleared && t.ms===2000).at(-1)
 assert(timer)
 timer.f()
 await wait()
 assert.match(messages.at(-1),/Introducing Second wrestler/)
 vm.runInContext('stop()',ctx)
 assert.equal(messages.at(-1),'Audio stopped.')
 assert.equal(urls.size,0)
 await $('clearTrack').onclick()
 assert.equal(people[0].file,undefined)
 assert.equal(dbStore.has(0),false)
 assert.match($('track').textContent,/Original theme/)
 $('musicVolume').value='25';$('musicVolume').oninput();$('musicVolume').onchange()
 assert.equal(ctx.audioSettings.music,25)
 $('muteEffects').checked=true;$('muteEffects').onchange()
 assert.equal(ctx.audioSettings.muted,true)
 assert.equal($('referee').volume,0)
 console.log('PASS simulated audio assignment, invalid format, sequencing, 44-second cap, stop, restore and separate volume controls')
 // Run and abandon; the booked match stays open for retry.
 vm.runInContext('run(0)',ctx)
 assert.equal($('ring').open,true)
 assert.equal(focus.id,'bout')
 assert.equal($('moves').children.length,25)
 $('ring').oncancel({preventDefault(){}})
 assert.equal($('ring').open,false)
 assert.equal(match.result,undefined)
 assert.equal(focus.id,'m0')
 vm.runInContext('run(0)',ctx)
 for(let i=0;i<25;i++)$('moves').children[i].click()
 assert.equal($('more').hidden,false)
 assert.equal(focus.id,'more')
 $('more').click()
 assert.equal($('moves').hidden,false)
 $('moves').children[0].click()
 assert.match($('call').textContent,/26 moves complete/)
 $('pin').click()
 const pending=timeouts.filter(t=>!t.cleared&&[0,1000,2000,3100].includes(t.ms))
 for(const t of pending){t.cleared=true;t.f()}
 assert.match(match.result,/First wrestler wins by pinfall in/)
 assert.equal($('ring').open,false)
 assert.equal(focus.id,'result0')
 assert(match.resultSummary)
 console.log('PASS simulated 25 moves, keep going, championship finish, booked winner, abandoned match and focus restoration')
 function fresh(type='Singles',winner=0){
  delete match.result;delete match.resultSummary
  match.type=type;match.w=winner;match.belt=false
  vm.runInContext('run(0)',ctx)
  assert.equal($('ring').open,true)
 }
 function countTimers(){
  const pending=timeouts.filter(t=>!t.cleared&&[0,1000,2000,3100].includes(t.ms))
  pending.sort((a,b)=>a.ms-b.ms)
  for(const timer of pending){timer.cleared=true;timer.f()}
 }
 testMath.random=()=>.99
 fresh()
 assert.equal($('tryPin').hidden,false)
 $('tryPin').click()
 assert.equal($('tryPin').disabled,true)
 assert.equal(focus.id,'call')
 countTimers()
 assert.match($('call').textContent,/Kick-out at two/)
 assert.equal(match.result,undefined)
 assert.equal(focus.id,'tryPin')
 testMath.random=()=>0
 $('tryPin').click()
 countTimers()
 assert.match(match.result,/First wrestler wins by pinfall/)
 assert.match(match.result,/Three-count!/)
 assert.equal($('ring').open,false)
 console.log('PASS user-initiated pin from opening bell, two-count kick-out, and early three-count')
 testMath.random=()=>.99
 fresh()
 for(let i=0;i<13;i++)$('moves').children[i].click()
 assert.equal($('tryPin').disabled,false)
 $('moves').children[13].click()
 assert.equal($('tryPin').disabled,true)
 assert.match($('call').textContent,/Second wrestler goes for the pin/)
 countTimers()
 assert.match($('call').textContent,/14 moves complete/)
 assert.match($('call').textContent,/Kick-out at two/)
 assert.equal(match.result,undefined)
 testMath.random=()=>0
 $('moves').children[14].click()
 assert.equal($('tryPin').disabled,true)
 countTimers()
 assert.match(match.result,/First wrestler wins by pinfall/)
 console.log('PASS automatic move-14 attempt, kick-out, and later random three-count')
 testMath.random=()=>0
 fresh()
 $('moves').children[0].click()
 countTimers()
 assert.match(match.result,/First wrestler wins by pinfall/)
 console.log('PASS random automatic three-count before move 14')
 let randomValues=[.99,.99,.01,.99,.0,.0]
 testMath.random=()=>randomValues.shift()??0
 fresh()
 $('moves').children[0].click()
 countTimers()
 assert.match(match.result,/Second wrestler wins by pinfall/)
 console.log('PASS randomly booked opponent can win an early pinfall')

 testMath.random=()=>.1
 fresh('Singles',2)
 $('tryPin').click()
 countTimers()
 assert.match($('call').textContent,/Kick-out at one/)
 assert.equal(match.result,undefined)
 $('leave').click()
 assert.equal($('ring').open,false)
 console.log('PASS one-count kick-out and protection of booked winner')
 testMath.random=()=>0
 fresh('Two out of three falls')
 $('tryPin').click()
 countTimers()
 assert.equal(match.result,undefined)
 assert.match($('call').textContent,/wins the fall/)
 $('tryPin').click()
 countTimers()
 assert.match(match.result,/two falls to zero/)
 console.log('PASS two-out-of-three falls requires two pinfalls')
 fresh('Submission')
 assert.equal($('tryPin').hidden,true)
 for(let i=0;i<25;i++)$('moves').children[i].click()
 $('pin').click()
 assert.match(match.result,/wins by submission/)
 assert.equal($('ring').open,false)
 console.log('PASS non-pin match retains stipulation')

})().catch(error=>{console.error(error);process.exitCode=1})
