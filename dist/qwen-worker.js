let generator
self.onmessage=async({data})=>{
 try{
  if(!generator){
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   generator=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{
    device:'wasm',dtype:'q8',progress_callback:e=>{
     if(e.status==='progress'&&e.file.endsWith('.onnx'))postMessage({status:'Downloading model · '+Math.floor(e.progress)+'%'})
     if(e.status==='done'&&e.file.endsWith('.onnx'))postMessage({status:'Preparing model…'})
    }
   })
   postMessage({ready:true})
   return
  }
  const output=await generator([
    {role:'system',content:'Extract the confirmed event time. Keep a booking until explicitly changed or cancelled. Suggestions are not decisions. Return exactly one 24-hour HH:MM or NONE if no confirmed time remains.'},
    {role:'user',content:'Conversation:\n'+data+'\nWhich time is confirmed?'}
  ],{max_new_tokens:16,do_sample:false,return_full_text:false})
  const result=output[0].generated_text
  postMessage({answer:(typeof result==='string'?result:result.at(-1).content).trim()})
 }catch(error){postMessage({error:String(error).slice(0,200)})}
}
