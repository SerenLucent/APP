// The arrow follows the most recent boundary crossed by this uncommitted draft.
export function levelReadout(name,saved,preview=saved){
 const {level,progress,required}=preview;
 const label=level>saved.level?'Lv.'+(level-1)+' → Lv.'+level:'Lv.'+level;
 const heading='<strong>'+name+' '+label+'</strong>';
 if(!required)return heading+'<small>최고 레벨</small><progress value="1" max="1" aria-label="최고 레벨"></progress>';
 const shard=(import.meta.env?.BASE_URL??'/')+'adventure/star-shard-v1.png';
 return heading+'<small class="stats-next-level">다음 레벨 <img src="'+shard+'" alt="별조각"> '+progress.toLocaleString()+' / '+required.toLocaleString()+'</small>'+
  '<progress value="'+progress+'" max="'+required+'" aria-label="다음 레벨까지 투자한 별조각"></progress>';
}
