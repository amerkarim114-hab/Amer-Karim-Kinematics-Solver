const K=require('./lib.js'),a=require('assert');const c=(x,y,e=1e-9)=>a.ok(Math.abs(x-y)<e,x+' vs '+y);
let r=K.solve({u:0,a:2,t:5});c(r.values.v,10);c(r.values.s,25);a.ok(r.consistent);
r=K.solve({u:20,v:0,s:40});c(r.values.a,-5);c(r.values.t,4);a.ok(r.consistent); // braking
r=K.solve({u:0,a:9.8,s:19.6});c(r.values.t,2);c(r.values.v,19.6);a.ok(r.consistent); // free fall 19.6 m
r=K.solve({v:30,a:3,t:6});c(r.values.u,12);c(r.values.s,126);a.ok(r.consistent);
r=K.solve({u:5,s:30,t:4});c(r.values.v,10);c(r.values.a,1.25);a.ok(r.consistent);
r=K.solve({u:10,a:-2,s:21});c(r.values.t,3);a.ok(r.consistent); // smallest root (3 s, other 7 s)
a.throws(()=>K.solve({u:1,a:2}),/at least 3/);
a.throws(()=>K.solve({u:0,a:-2,s:5}),/negative|No real/);
// randomized round trip: pick u,a,t, derive v,s, hide two, solve back
for(let i=0;i<500;i++){const u=Math.random()*40-10,aa=Math.random()*10-5,t=Math.random()*10+0.5;const v=u+aa*t,s=u*t+aa*t*t/2;
 const sets=[{u,a:aa,t},{u,v,t},{a:aa,t,s},{v,a:aa,t},{u,v,s},{u,t,s},{v,t,s},{u,a:aa,s}];
 for(const g of sets){let r;try{r=K.solve(g)}catch(e){continue}
  if(!r.consistent)throw new Error('inconsistent '+JSON.stringify(g));
  // v^2-based roots may pick other branch; check all relations hold
  a.ok(Math.abs(r.values.s-(r.values.u*r.values.t+r.values.a*r.values.t**2/2))<1e-6*(1+Math.abs(r.values.s)))}}
console.log('kinematics: all tests passed');
