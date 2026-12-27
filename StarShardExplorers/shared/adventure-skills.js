export function skillBalance(level=1){
 const current=Math.max(1,Math.min(10,Math.floor(Number(level)||1)));
 const upgrades=current-1,extraMeteors=Math.floor(upgrades/2);
 // A new meteor adds 10 percentage points per hit. Other upgrades add 30.
 const meteorPower=100+extraMeteors*10+(upgrades-extraMeteors)*30;
 return {
  level:current,
  spinDuration:3.5+(current-1)*.5,
  tailMultiplier:30+(current-1)*2+(current===10?2:0),
  tailStunChance:current/10,
  meteorCount:5+extraMeteors,
  meteorMultiplier:meteorPower/100,
  slamCoverage:.5+(current-1)/18,
  ultimateMultiplier:1+upgrades*.1, // Kuki’s slam
 };
}
