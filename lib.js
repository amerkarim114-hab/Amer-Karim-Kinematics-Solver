(function(root){
// Uniformly accelerated motion: s = (u+v)/2*t ; v = u+a*t ; s = u*t + a*t^2/2 ; v^2 = u^2 + 2*a*s ; s = v*t - a*t^2/2
const V=['u','v','a','t','s'];
const EQ=[
 {id:'v = u + a t',vars:['v','u','a','t']},
 {id:'s = (u + v) t / 2',vars:['s','u','v','t']},
 {id:'s = u t + a t^2 / 2',vars:['s','u','a','t']},
 {id:'v^2 = u^2 + 2 a s',vars:['v','u','a','s']},
 {id:'s = v t - a t^2 / 2',vars:['s','v','a','t']}];
const close=(x,y)=>Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(x),Math.abs(y));
function solveOnce(k){ // returns new {var:value,eq} or null
 const has=x=>k[x]!==undefined;
 const out=(x,val,eq,sub)=>({name:x,val,eq,sub});
 if(!has('v')&&has('u')&&has('a')&&has('t'))return out('v',k.u+k.a*k.t,EQ[0].id,`v = ${k.u} + ${k.a}*${k.t}`);
 if(!has('s')&&has('u')&&has('v')&&has('t'))return out('s',(k.u+k.v)*k.t/2,EQ[1].id,`s = (${k.u} + ${k.v})*${k.t}/2`);
 if(!has('s')&&has('u')&&has('a')&&has('t'))return out('s',k.u*k.t+k.a*k.t*k.t/2,EQ[2].id,`s = ${k.u}*${k.t} + ${k.a}*${k.t}^2/2`);
 if(!has('a')&&has('u')&&has('v')&&has('t')&&k.t!==0)return out('a',(k.v-k.u)/k.t,'a = (v - u) / t',`a = (${k.v} - ${k.u})/${k.t}`);
 if(!has('u')&&has('v')&&has('a')&&has('t'))return out('u',k.v-k.a*k.t,'u = v - a t',`u = ${k.v} - ${k.a}*${k.t}`);
 if(!has('t')&&has('u')&&has('v')&&has('a')&&k.a!==0)return out('t',(k.v-k.u)/k.a,'t = (v - u) / a',`t = (${k.v} - ${k.u})/${k.a}`);
 if(!has('v')&&has('u')&&has('a')&&has('s')){const q=k.u*k.u+2*k.a*k.s;if(q<0)throw new Error('No real solution: u^2 + 2as is negative');return out('v',Math.sqrt(q),EQ[3].id+' (positive root, v >= 0 taken; check direction)',`v = sqrt(${k.u}^2 + 2*${k.a}*${k.s})`)}
 if(!has('a')&&has('u')&&has('v')&&has('s')&&k.s!==0)return out('a',(k.v*k.v-k.u*k.u)/(2*k.s),'a = (v^2 - u^2) / (2 s)',`a = (${k.v}^2 - ${k.u}^2)/(2*${k.s})`);
 if(!has('s')&&has('u')&&has('v')&&has('a')&&k.a!==0)return out('s',(k.v*k.v-k.u*k.u)/(2*k.a),'s = (v^2 - u^2) / (2 a)',`s = (${k.v}^2 - ${k.u}^2)/(2*${k.a})`);
 if(!has('u')&&has('v')&&has('a')&&has('s')){const q=k.v*k.v-2*k.a*k.s;if(q<0)throw new Error('No real solution');return out('u',Math.sqrt(q),'u^2 = v^2 - 2 a s (positive root)',`u = sqrt(${k.v}^2 - 2*${k.a}*${k.s})`)}
 if(!has('u')&&has('v')&&has('t')&&has('s')&&k.t!==0)return out('u',2*k.s/k.t-k.v,'u = 2 s / t - v',`u = 2*${k.s}/${k.t} - ${k.v}`);
 if(!has('v')&&has('u')&&has('t')&&has('s')&&k.t!==0)return out('v',2*k.s/k.t-k.u,'v = 2 s / t - u',`v = 2*${k.s}/${k.t} - ${k.u}`);
 if(!has('t')&&has('u')&&has('v')&&has('s')&&(k.u+k.v)!==0)return out('t',2*k.s/(k.u+k.v),'t = 2 s / (u + v)',`t = 2*${k.s}/(${k.u} + ${k.v})`);
 if(!has('a')&&has('u')&&has('t')&&has('s')&&k.t!==0)return out('a',2*(k.s-k.u*k.t)/(k.t*k.t),'a = 2 (s - u t) / t^2',`a = 2*(${k.s} - ${k.u}*${k.t})/${k.t}^2`);
 if(!has('a')&&has('v')&&has('t')&&has('s')&&k.t!==0)return out('a',2*(k.v*k.t-k.s)/(k.t*k.t),'a = 2 (v t - s) / t^2',`a = 2*(${k.v}*${k.t} - ${k.s})/${k.t}^2`);
 if(!has('t')&&has('u')&&has('a')&&has('s')&&k.a!==0){const D=k.u*k.u+2*k.a*k.s;if(D<0)throw new Error('No real time: discriminant negative');const r=[(-k.u+Math.sqrt(D))/k.a,(-k.u-Math.sqrt(D))/k.a].filter(x=>x>=-1e-12).sort((x,y)=>x-y);if(!r.length)throw new Error('No non-negative time');return out('t',r[0],`s = u t + a t^2/2 solved for t (smallest t >= 0)${r.length>1?'; other root '+r[1]:''}`,`t = (-${k.u} + sqrt(${k.u}^2 + 2*${k.a}*${k.s}))/${k.a} (smallest non-negative root)`)}
 return null}
function solve(given){const k={};let n=0;for(const x of V)if(given[x]!==undefined&&given[x]!==null&&given[x]!==''){k[x]=Number(given[x]);if(!isFinite(k[x]))throw new Error('Not a number: '+x);n++}
 if(n<3)throw new Error('Give at least 3 of u, v, a, t, s');const steps=[];
 const orig=Object.assign({},k);
 for(let i=0;i<5&&Object.keys(k).length<5;i++){const r=solveOnce(k);if(!r)break;k[r.name]=r.val;steps.push(r)}
 if(Object.keys(k).length<5)throw new Error('Cannot solve with these values (zero divisor or too few independent values)');
 if(k.t<-1e-12)throw new Error('Negative time');
 // consistency check across all 5 relations
 const chk=close(k.v,k.u+k.a*k.t)&&close(k.s,(k.u+k.v)*k.t/2)&&close(k.s,k.u*k.t+k.a*k.t*k.t/2)&&close(k.v*k.v,k.u*k.u+2*k.a*k.s);
 // if more than 3 given values, they must be consistent
 return {values:k,steps,consistent:chk,given:orig}}
const api={solve};if(typeof module!=='undefined')module.exports=api;else root.Kin=api;
})(this);
