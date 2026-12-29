function measures(a){
 const z=F(a),spec=arr(16);let E=0,Z=0;
 for(let i=1;i<1024;i++){
 let s=freq(i%32,32)**2+freq(i>>5,32)**2,q=(z[2*i]**2+z[2*i+1]**2)/2;
 if(!q)continue;E+=q/s;Z+=q;spec[Math.round(Math.sqrt(s))]+=q/s
 }
 return {E,Z,spec,z}
}
function state(a,b,c){
 let d=b.map((v,i)=>v-a[i]),A=measures(a),B=measures(b),e=0,p=0,s=0,h=0;
 for(let i=0;i<1024;i++){e+=d[i]**2;p+=a[i]*b[i];s+=(c[i]-a[i])**2;h+=a[i]**2}
 return {a,b,c,A,B,d,e:h<1e-21?null:Math.sqrt(e/h),coarse:h<1e-21?null:Math.sqrt(s/h),corr:A.Z*B.Z<1e-45?NaN:p/(2048*Math.sqrt(A.Z*B.Z))}
}
