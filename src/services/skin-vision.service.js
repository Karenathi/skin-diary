// Local experimental image measurements, not clinical assessments.
let modelPromise;
async function model(){
 if(!modelPromise) modelPromise=(async()=>{
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
 const {FaceLandmarker,FilesetResolver}=await import(base+'/vision_bundle.mjs');
 const files=await FilesetResolver.forVisionTasks(base+'/wasm');
 return FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',delegate:'CPU'},canvas:document.createElement('canvas'),runningMode:'IMAGE',numFaces:1});
 })().catch(e=>{modelPromise=null;throw e;});
 return modelPromise;
}
export async function analyzePhotos(photos){
 const detector=await model(); const results=[];
 for(const angle of ['front','left','right']){
 const img=new Image(); await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=photos[angle];});
 const faces=detector.detect(img).faceLandmarks;
 if(faces.length!==1){results.push({angle,valid:false});continue;}
 const points=faces[0], canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
 const {data}=ctx.getImageData(0,0,canvas.width,canvas.height);
 const radius=Math.max(2,Math.round(Math.abs(points[234].x-points[454].x)*canvas.width*.055));
 let red=0,bright=0,count=0;
 for(const index of [50,280,10]){
 const x=Math.round(points[index].x*canvas.width),y=Math.round(points[index].y*canvas.height);
 for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
 if(dx*dx+dy*dy>radius*radius||x+dx<0||y+dy<0||x+dx>=canvas.width||y+dy>=canvas.height)continue;
 const i=((y+dy)*canvas.width+x+dx)*4,r=data[i],g=data[i+1],b=data[i+2];
 red+=(r-g)/(r+g+b+1);bright+=Math.min(r,g,b)>210?1:0;count++;
 }}
 results.push({angle,valid:count>0,redColorIndex:count?Math.round(red/count*1000)/1000:null,brightPixelPercent:count?Math.round(bright/count*1000)/10:null});
 }
 return {method:'experimental-image-signals-v1',analyzedAt:new Date().toISOString(),results};
}
