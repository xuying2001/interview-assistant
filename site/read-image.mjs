// Local, horizontal-line PP-OCRv4 inference. Receives only a downscaled bitmap.
let ort,det,rec,keys
const assets=new URL('./reader/',import.meta.url).href
async function get(name){
 const r=await fetch(assets+name,{cache:'force-cache'})
 if(!r.ok)throw Error('组件加载失败，请检查网络后重试')
 return new Uint8Array(await r.arrayBuffer())
}
async function load(progress){
 if(rec&&det)return
 progress('加载本地文字识别组件',.02)
 ort=await import(assets+'ort.wasm.min.mjs')
 ort.env.wasm.numThreads=1
 ort.env.wasm.simd=true
 ort.env.wasm.proxy=false
 ort.env.wasm.wasmPaths=assets
 ort.env.logLevel='error'
 const opt={executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:false,enableMemPattern:false}
 const files=await Promise.all([get('ch_PP-OCRv4_det_infer.onnx'),get('ch_PP-OCRv4_rec_infer.onnx'),get('ppocr_keys_v1.txt')])
 keys=['',...new TextDecoder().decode(files[2]).trimEnd().split(/\r?\n/),' ']
 progress('初始化中文识别模型',.12)
 det=await ort.InferenceSession.create(files[0],opt)
 rec=await ort.InferenceSession.create(files[1],opt)
}
const cap=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
function surface(w,h){
 const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d',{willReadFrequently:true})
}
function input(ctx,w,h,normalize){
 const rgba=ctx.getImageData(0,0,w,h).data,n=w*h,f=new Float32Array(n*3)
 const means=normalize?[.485,.456,.406]:[.5,.5,.5],sd=normalize?[.229,.224,.225]:[.5,.5,.5]
 for(let c=0;c<3;c++){
  const m=means[c],s=sd[c]
  for(let i=0,j=2-c;i<n;i++,j+=4)f[c*n+i]=(rgba[j]/255-m)/s
 }
 return new ort.Tensor('float32',f,[1,3,h,w])
}
async function forward(s,t){
 const values=await s.run({[s.inputNames[0]]:t})
 t.dispose?.()
 return values[s.outputNames[0]]
}
function lineBoxes(raw,w,h){
 const bin=new Uint8Array(w*h),queue=new Int32Array(w*h),boxes=[]
 for(let i=0;i<bin.length;i++)bin[i]=raw[i]>.30?1:0
 for(let k=0;k<bin.length;k++){
  if(!bin[k])continue
  let end=1,sum=0,l=w,r=0,a=h,b=0
  bin[k]=0;queue[0]=k
  for(let i=0;i<end;i++){
   const j=queue[i],x=j%w,y=(j/w)|0
   l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=Math.max(b,y);sum+=raw[j]
   if(x>0&&bin[j-1]){queue[end++]=j-1;bin[j-1]=0}
   if(x<w-1&&bin[j+1]){queue[end++]=j+1;bin[j+1]=0}
   if(y>0&&bin[j-w]){queue[end++]=j-w;bin[j-w]=0}
   if(y<h-1&&bin[j+w]){queue[end++]=j+w;bin[j+w]=0}
  }
  const dh=b-a+1,dw=r-l+1
  if(end<10||dh<3||dw<3||dh>dw*3||sum/end<.46)continue
  const pad=cap(.78*dw*dh/(dw+dh),2,dh*.82)
  boxes.push({x:Math.max(0,l-pad),y:Math.max(0,a-pad),r:Math.min(w,r+1+pad),b:Math.min(h,b+1+pad),cy:(a+b)/2})
 }
 return boxes.sort((a,b)=>a.cy-b.cy).slice(0,230)
}
async function readLine(src,box){
 const w=box.r-box.x,h=box.b-box.y
 if(w<=1||h<=1)return null
 const tw=cap(Math.round(48*w/h),16,1600),width=Math.max(96,Math.ceil(tw/16)*16)
 const temp=surface(width,48)
 temp.fillStyle='#808080';temp.fillRect(0,0,width,48)
 temp.drawImage(src,box.x,box.y,w,h,0,0,tw,48)
 const t=await forward(rec,input(temp,width,48,false))
 const n=t.dims[2],data=t.data
 let str='',prev=-1,sum=0,count=0
 for(let i=0;i<data.length;i+=n){
   let best=0
   for(let j=1;j<n;j++)if(data[i+j]>data[i+best])best=j
   if(best&&best!==prev){str+=keys[best]||'';sum+=data[i+best];count++}
   prev=best
 }
 t.dispose?.()
 str=str.trim()
 if(!str||sum/Math.max(1,count)<.44)return null
 return {...box,str,confidence:sum/count}
}
export async function scan(bitmap,progress){
 await load(progress)
 const ow=bitmap.width,oh=bitmap.height
 const scale=Math.min(1.6,1080/ow)
 const parts=Math.ceil(oh*scale/1150),step=oh/parts
 const todo=[]
 for(let part=0;part<parts;part++){
  const overlap=Math.min(160,.11*step)
  const sy=Math.max(0,part*step-overlap),hh=Math.min(oh,(part+1)*step+overlap)-sy
  const w=Math.max(32,Math.round(ow*scale/32)*32),h=Math.max(32,Math.round(hh*scale/32)*32)
  progress('定位文字区域',.16+.2*part/parts)
  const ctx=surface(w,h)
  ctx.fillStyle='white';ctx.fillRect(0,0,w,h)
  ctx.drawImage(bitmap,0,sy,ow,hh,0,0,w,h)
  const t=await forward(det,input(ctx,w,h,true))
  const boxes=lineBoxes(t.data,t.dims[3],t.dims[2])
  t.dispose?.()
  for(const z of boxes){
   const cy=sy+z.cy/h*hh
   if(cy<part*step||cy>=(part+1)*step)continue
   todo.push({x:z.x/w*ow,r:z.r/w*ow,y:sy+z.y/h*hh,b:sy+z.b/h*hh,cy})
  }
 }
 if(todo.length>450)throw Error('图片过长，请分段截图后上传')
 const lines=[]
 for(const [i,box] of todo.entries()){
  if(i%2===0)progress('正在识别文字 '+(i+1)+' / '+todo.length,.36+.63*i/todo.length)
  let line=await readLine(bitmap,box)
  if((!line||line.confidence<.76)&&box.r-box.x>20){
   const pad=(box.b-box.y)*.07
   const retry=await readLine(bitmap,{...box,y:box.y+pad,b:box.b-pad})
   if(retry&&(!line||retry.confidence>line.confidence&&retry.str.length>=line.str.length*.76))line=retry
  }
  if(line)lines.push(line)
 }
 const rows=[]
 lines.sort((a,b)=>a.cy-b.cy)
 for(const line of lines){
  const row=rows.at(-1),first=row?.[0]
  if(row&&Math.abs(line.cy-first.cy)<.4*Math.min(first.b-first.y,line.b-line.y))row.push(line)
  else rows.push([line])
 }
 progress('整理段落',1)
 return {text:rows.map(g=>g.sort((a,b)=>a.x-b.x).map(l=>l.str).join(' ')).join('\n'),weak:lines.filter(q=>q.confidence<.8).length}
}
if(typeof document==='undefined'&&typeof self!=='undefined'){
 self.onmessage=async e=>{
  const b=e.data
  try{const result=await scan(b,(message,fraction)=>postMessage({message,fraction}));postMessage({result})}
  catch(error){postMessage({error:error.message?.slice(0,150)||'无法识别'})}
  finally{b.close?.()}
 }
}


