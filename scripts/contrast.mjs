// WCAG contrast check for the DESIGN.md palette
const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const cr=(a,b)=>{const[x,y]=[L(a),L(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
const themes={light:{bg:'#F6F1EA',surface:'#FFFCF7',s2:'#EEE5D8',ink:'#24190F',ink2:'#5C4A3B',ink3:'#725E4F',accent:'#9C4A22',accentInk:'#FFFFFF',green:'#3F6A45',sour:'#7A600A',bitter:'#7A3B57',water:'#2F6F86'},
dark:{bg:'#14100D',surface:'#1E1813',s2:'#2A221B',ink:'#F4EADF',ink2:'#C3B2A0',ink3:'#9A8877',accent:'#E3925F',accentInk:'#1A0F08',green:'#8FBF93',sour:'#E0C45A',bitter:'#D08FAE',water:'#6DB6CF'}};
let fail=0;
for(const[n,t]of Object.entries(themes)){for(const fg of['ink','ink2','ink3','accent','green','sour','bitter','water'])for(const bg of['bg','surface','s2']){const r=cr(t[fg],t[bg]);const ok=r>=4.5;if(!ok)fail++;console.log(`${n} ${fg} on ${bg}: ${r.toFixed(2)} ${ok?'ok':'FAIL'}`)}
const r=cr(t.accentInk,t.accent);console.log(`${n} accentInk on accent: ${r.toFixed(2)} ${r>=4.5?'ok':'FAIL'}`);if(r<4.5)fail++}
process.exit(fail?1:0);
