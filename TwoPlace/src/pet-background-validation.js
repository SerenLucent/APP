export function backgroundHasPixels(image,makeCanvas=()=>document.createElement('canvas')){
 const canvas=makeCanvas();canvas.width=canvas.height=32;
 const context=canvas.getContext('2d',{willReadFrequently:true});
 if(!context)throw Error('방 배경을 확인하지 못했어요.');
 context.drawImage(image,0,0,32,32);
 const pixels=context.getImageData(0,0,32,32).data;
 for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)return true;
 return false;
}
