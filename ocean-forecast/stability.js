function full(z,n){
 let E=0,Z=0,P=0;
 for(let i=1;i<n*n;i++){let k=freq(i%n,n)**2+freq(i/n|0,n)**2,a=z[2*i]**2+z[2*i+1]**2;
 E+=.5*a/k;Z+=.5*a;P+=a*k}
 return {E,Z,P}
}
function inspect(z,n){
 let [u,v,dx,dy]=lifts(z),a=R(z.slice()),speed=0,peak=0;
 for(let i=0;i<n*n;i++){
 speed=Math.max(speed,Math.abs(u[i])+Math.abs(v[i]));peak=Math.max(peak,Math.abs(a[i]));
 u[i]=-u[i]*dx[i]-v[i]*dy[i]
 }
 let k=band(F(u),n);
 for(let i=1;i<n*n;i++){
 let b=nu*(freq(i%n,n)**2+freq(i/n|0,n)**2);k[2*i]-=b*z[2*i];k[2*i+1]-=b*z[2*i+1]
 }
 return {...full(z,n),k,speed,peak,finite:Number.isFinite(peak+speed)&&peak<1e4}
}
function* integrate(input,cap=32){
 const n=Math.sqrt(input.length/2),K=Math.floor(n/3),dx=TAU/n,mu=2*nu*K*K;
 let w=input.slice(),a=inspect(w,n),elapsed=0;
 let info={side:n,sub:0,h:0,cfl:0,retries:0,maxDefect:0,elapsed:0};
 if(!a.finite)throw Error('输入非有限或超出积分范围');
 function advance(k,t){let x=w.slice();for(let i=0;i<x.length;i++)x[i]+=t*k[i];return inspect(x,n)}
 while(elapsed<dt){
 let left=dt-elapsed;
 let limit=Math.min(.04,.52*dx/Math.max(a.speed,1e-15),.45/mu),h=left/Math.max(1,Math.ceil(left/limit-1e-10));
 if(info.sub>=cap||h<.000625)throw Error('达到单帧 '+cap+' 子步或最小步长限制');
 let accepted=false;
 for(let it=0;it<8&&h>=.000625;it++){
 let b=advance(a.k,h/2),c=b.finite?advance(b.k,h/2):b,d=c.finite?advance(c.k,h):c;
 if(d.finite){
 let x=w.slice();for(let i=0;i<w.length;i++)x[i]+=h*(a.k[i]+2*b.k[i]+2*c.k[i]+d.k[i])/6;
 let next=inspect(x,n),cfl=h*Math.max(a.speed,b.speed,c.speed,d.speed,next.speed)/dx;
 let mean=k=>(a[k]+2*b[k]+2*c[k]+d[k])/6;
 let defect=Math.max(Math.abs(next.E-a.E+2*h*nu*mean('Z'))/Math.max(a.E,1e-18),Math.abs(next.Z-a.Z+h*nu*mean('P'))/Math.max(a.Z,1e-18));
 if(next.finite&&cfl<=.60&&next.E<=a.E*(1+1e-10)+1e-20&&next.Z<=a.Z*(1+1e-10)+1e-20&&defect<1e-5){
 elapsed=left===h?dt:elapsed+h;
 w=x;a=next;Object.assign(info,{elapsed,sub:info.sub+1,h,cfl:Math.max(info.cfl,cfl),maxDefect:Math.max(info.maxDefect,defect),E:a.E,Z:a.Z,peak:a.peak,speed:a.speed});
 accepted=true;yield info;break
 }}
 info.retries++;h/=2;yield info
 }
 if(!accepted)throw Error('阶段检查或全谱收支未通过')
 }
 return {w,info}
}