// Each row contains duration, caption, and an optional on-screen note.
const builtInRange={
 "A01a": {
 "wait": 6.776,
 "end": 6.776,
 "freeze": true
 },
 "A01b": {
 "wait": 9.821,
 "end": 9.821,
 "freeze": true
 },
 "A03": {
 "wait": 4.988,
 "end": 4.988,
 "freeze": true
 },
 "A04": {
 "wait": 15.53,
 "end": 15.53,
 "freeze": true
 },
 "A05": {
 "wait": 7.488,
 "end": 7.488,
 "freeze": true
 },
 "A06": {
 "wait": 14.78,
 "end": 14.78,
 "freeze": true
 },
 "A07": {
 "wait": 3.988,
 "end": 3.988,
 "freeze": true
 },
 "A08": {
 "wait": 7.613,
 "end": 7.613,
 "freeze": true
 },
 "A09": {
 "wait": 11.793,
 "end": 11.793,
 "freeze": true
 },
 "A10": {
 "wait": 5.113,
 "end": 5.113,
 "freeze": true
 },
 "A11": {
 "wait": 9.778,
 "end": 9.778,
 "freeze": true
 },
 "A12": {
 "wait": 6.446,
 "end": 6.446,
 "freeze": true
 },
 "A13": {
 "wait": 8.235,
 "end": 8.235,
 "freeze": true
 },
 "A14a": {
 "wait": 9.578,
 "end": 9.578,
 "freeze": true
 },
 "A14b": {
 "wait": 9.821,
 "end": 9.821,
 "freeze": true
 }
};
const builtInClips=new Set(Object.keys(builtInRange));
const fileMap=[[['A01a','A01b'],['A03'],['A04'],['A05','A06'],['A07'],['A11'],['A08','A09'],['A10'],['A12'],['A14a','A14b'],['A13']]];
const timeline={
 A01a:[[1.573,"我的数据线坏了，"],[1.214,"想买根新的。"],[1.033,"不过付款前，"],[1.146,"我想确认这根线"],[1.81,"和我的手机是不是兼容的。"]],
 A01b:[[2.04,"“兼容的”用英语说就是"],[1.2,"compatible。","compatibleIntro"],[0.62,"听，","compatibleIntro"],[1.2,"com‑PAT‑i‑ble。","stressCompatible"],[2.82,"四个音节，重音在第二个音节上。","stressCompatible"],[1.14,"来，跟我读，","compatibleIntro"],[0.801,"compatible。","compatibleIntro"]],
 A03:[[1.55,"诶，等等，"],[1.81,"这里有两根数据线。"],[1.628,"哪根线是 compatible 的？"]],
 A04:[[3.278,"好，这根线和我的手机是兼容的。"],[2.763,"想用英语说和什么什么兼容，"],[1.155,"compatible 后面，","compatible"],[1.051,"要用 with，","compatible with"],[2.145,"比如，“和我的手机兼容”，","compatible with"],[0.392,"就是","compatible with"],[1.752,"compatible with my phone。","compatible with my phone"],[1.32,"跟我连起来读，","compatible with my phone"],[1.674,"compatible with my phone。","compatible with my phone"]],
 A05:[[0.4,""],[2.26,"诶，其实我还想用这根线"],[1.8,"给平板电脑充电。"],[1.52,"像这台苹果平板，"],[1.508,"直接说 iPad 就行。","iPad"]],
 A06:[[1.46,"不管什么牌子，","iPad"],[1.29,"平板电脑都可以叫","iPad"],[1.17,"tablet。","tablet"],[1.88,"想记住这个词很简单，","tablet"],[3.48,"你把它分成 tab 和 let 两部分就好。","tabletParts"],[0.98,"注意听，","tabletParts"],[0.94,"TAB-let，","tabletStress"],[1.9,"重音在 tab 上。","tabletStress"],[1.04,"跟我读，","tablet"],[0.64,"tablet。","tablet"]],
 A07:[[2.98,"诶，桌子上有这么多设备，"],[1.008,"哪个是 tablet？"]],
 A11:[[1.17,"还记得吗？"],[2.2,"和我的手机兼容，可以说"],[3.15,"compatible with my phone。","phonePair"],[3.258,"那和我的平板兼容，该怎么说呢？","phonePairNext"]],
 A08:[[1.469,"线挑好了，"],[2.281,"我还想下个传照片的 App。"],[1.583,"下载前，我想看看"],[2.28,"它支不支持我手机的操作系统。"]],
 A09:[[2.05,"比如 iOS 和安卓，"],[2.16,"就是两种不同的操作系统。"],[0.86,"英语叫"],[1.525,"operating system。","operating system"],[1.22,"分两块听，","operating system"],[1.82,"operating，system。","osParts"],[0.98,"跟我读，","operating system"],[1.178,"operating system。","operating system"]],
 A10:[[1.53,"看这两台手机，"],[2.86,"哪一台显示了 operating system 的信息？"],[0.723,"点给我看。"]],
 A12:[[3.196,"刚才是看线和设备能不能一起用。","tabletPair"],[2.456,"那想说“和我的操作系统兼容”呢，","tabletPairNext"],[0.794,"你会怎么说？","tabletPairNext"]],
 A14a:[[1.85,"回到刚才买线的时候，"],[1.85,"想在付款前问清楚，"],[2.3,"这个和我的手机是否兼容，"],[1.4,"我们可以说"],[2.178,"Is this compatible with my phone?","wholePhone"]],
 A14b:[[1.13,"也就是说，","wholePhone"],[2.13,"在 compatible with my phone 前面","wholePhone"],[2.3,"加上 Is this 来提问就行。","wholePhoneFocus"],[1.75,"来，一起问，","wholePhoneFocus"],[2.511,"Is this compatible with my phone?","wholePhoneFocus"]],
 A13:[[1.036,"总结一下，"],[2.053,"想说 A 和 B 是兼容的，"],[2.208,"就是 A is compatible with B。","A is compatible with B."],[1.594,"接下来，咱们把这个表达","A is compatible with B."],[1.344,"继续练到熟悉吧。","A is compatible with B."]]
};
const clipLabel={A01a:'挑选数据线',A01b:'听清 compatible 的重音',A03:'哪根线能用？',A04:'和我的手机兼容',A05:'接过苹果平板',A06:'读出 tablet 的轻重',A07:'找出平板',A11:'把手机换成平板',A08:'查看传图 App',A09:'两种操作系统',A10:'找到系统信息',A12:'和我的操作系统兼容',A14a:'付款前先问清楚',A14b:'加上 Is this 提问',A13:'总结核心表达'};
const frame8=id=>'v8/'+id+'.jpg?v=9';
const frames=Object.fromEntries(fileMap[0].flat().map(k=>[k,frame8(k)]));
const linesByClip=Object.fromEntries(Object.entries(timeline).map(([k,rows])=>[k,rows.map(r=>r[1]).join('')]));
const script=fileMap.map(groups=>groups.map(keys=>keys.map(k=>linesByClip[k]).join('')));
const timeOf=key=>timeline[key].reduce((sum,row)=>sum+row[0],0);
const feedbackClips={EA01:{key:'E01',duration:5.198,cues:[[0,'再注意一下重音，就能读对。'],[2.33,'听我读，'],[3.2,'compatible'],[4.3,'再来一遍。']]}};
