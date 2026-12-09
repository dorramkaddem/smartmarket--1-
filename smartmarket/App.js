// SmartMarket v2 — nécessite : npx expo install react-native-svg
import React,{useState,useEffect,useRef} from 'react';
import {SafeAreaView,StatusBar,View,Text,ScrollView,TouchableOpacity,TextInput,StyleSheet,Switch,Alert,Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg,{Path,Rect,Circle,Polyline,Text as SText} from 'react-native-svg';

// Catalogue fictif : les informations alimentaires ne sont pas des données réelles.
const C={brand:'#0E7C86',ink:'#10222F',bg:'#F3F6F8',muted:'#5B6F7C',red:'#C93C3C',line:'#E2E9EE',soft:'#E6F3F4',amber:'#F5A524',ok:'#1E8E5A'};

// Icônes SVG (style trait, 24x24)
const IC={
 home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
 list:'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0zM12 7a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
 spark:'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
 user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
 alert:'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
 heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14',check:'M20 6 9 17l-5-5',x:'M18 6 6 18M6 6l12 12',
 chev:'M9 18l6-6-6-6',
 search:'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M21 21l-4.3-4.3',
 sliders:'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
 battery:'M4 7h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM22 11v2',
 wifi:'M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01',
 wifioff:'M2 2l20 20M5 12.55a11 11 0 0 1 5-2.5M1.42 9a16 16 0 0 1 4.7-3M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01',
 cart:'M9 20a1 1 0 1 0 0 2a1 1 0 1 0 0-2M20 20a1 1 0 1 0 0 2a1 1 0 1 0 0-2M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6',
 trash:'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
 swap:'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
 shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
 play:'M5 3l14 9-14 9z',stop:'M6 6h12v12H6z',
 nav:'M3 11l19-9-9 19-2-8z',
 wallet:'M20 12V8H6a2 2 0 0 1 0-4h12v4M4 6v12a2 2 0 0 0 2 2h14v-4M18 12a2 2 0 0 0 0 4h4v-4z',
 help:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
 reset:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5'
};
const Icon=({n,size=22,color=C.ink,sw=2,fill='none'})=><Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><Path d={IC[n]}/></Svg>;

const ZONES=['Entrée','Fruits et légumes','Boulangerie','Produits laitiers','Épicerie','Boissons'];
const ALLERGIES=['Lactose','Gluten','Arachides','Soja','Œufs','Fruits à coque','Fraise'];
const LBL={Lactose:'du lactose',Gluten:'du gluten',Arachides:'des arachides',Soja:'du soja','Œufs':'des œufs','Fruits à coque':'des fruits à coque',Fraise:'de la fraise'};
const said=a=>a.map(x=>LBL[x]||x).join(', ');
const PREFS=['Végétarien','Végétalien','Sans sucre ajouté','Bio'];
const [V,W,N,B]=PREFS;
const mk=(id,name,emoji,z,price,all,tags,alt=[],badge)=>({id,name,emoji,zone:ZONES[z],price,all,tags,alt,badge});
const P=[
 mk(1,'Pommes bio','🍎',1,4.5,[],[V,W,N,B],[2,4]),
 mk(2,'Poires bio','🍐',1,5,[],[V,W,N,B],[1,4]),
 mk(3,'Carottes bio','🥕',1,2.4,[],[V,W,N,B],[6]),
 mk(4,'Bananes','🍌',1,3.2,[],[V,W,N],[1,2]),
 mk(5,'Fraises','🍓',1,8.5,['Fraise'],[V,W,N,B],[1,2,4]),
 mk(6,'Tomates','🍅',1,2.8,[],[V,W,N,B],[3]),
 mk(7,'Pain complet','🍞',2,1.8,['Gluten'],[V,W,N],[8]),
 mk(8,'Pain sans gluten','🥖',2,4.2,[],[V,W,N],[7],'Sans gluten'),
 mk(9,'Croissant','🥐',2,2.5,['Gluten','Lactose','Œufs'],[V],[8]),
 mk(10,'Gâteau aux fraises','🍰',2,12,['Fraise','Gluten','Lactose','Œufs'],[V],[11]),
 mk(11,'Gâteau au citron','🍋',2,11,['Gluten','Œufs'],[V],[10]),
 mk(12,'Baguette tradition','🥖',2,1.2,['Gluten'],[V,W,N],[8]),
 mk(13,'Lait entier','🥛',3,1.9,['Lactose'],[V,N],[14,15]),
 mk(14,'Lait sans lactose','🥛',3,2.6,[],[V,N],[13,15],'Sans lactose'),
 mk(15,'Boisson de riz','🥛',3,5.8,[],[V,W,N],[14,16]),
 mk(16,'Boisson de soja','🥛',3,4.8,['Soja'],[V,W,N],[15,14]),
 mk(17,'Yaourt nature','🥣',3,1.2,['Lactose'],[V,N],[18]),
 mk(18,'Yaourt sans lactose','🥣',3,1.9,[],[V,N],[17],'Sans lactose'),
 mk(19,'Fromage emmental','🧀',3,6.5,['Lactose'],[V],[20]),
 mk(20,'Fromage végétal','🧀',3,8.2,[],[V,W],[19],'Sans lactose'),
 mk(21,'Beurre','🧈',3,4.1,['Lactose'],[V],[22]),
 mk(22,'Margarine végétale','🧈',3,3.4,[],[V,W],[21],'Sans lactose'),
 mk(23,'Beurre de cacahuète','🥜',4,9,['Arachides'],[V,W,N],[26]),
 mk(24,'Purée d’amande','🌰',4,11,['Fruits à coque'],[V,W,N],[26]),
 mk(25,'Confiture de fraises','🍓',4,6.2,['Fraise'],[V,W],[26]),
 mk(26,'Confiture d’abricot','🍑',4,5.9,[],[V,W],[27]),
 mk(27,'Compote sans sucre','🍏',4,3.5,[],[V,W,N],[26]),
 mk(28,'Pâtes classiques','🍝',4,2.2,['Gluten'],[V,W,N],[29]),
 mk(29,'Riz','🍚',4,3.2,[],PREFS,[28]),
 mk(30,'Chocolat aux noisettes','🍫',4,5.9,['Lactose','Fruits à coque'],[V],[31]),
 mk(31,'Chocolat noir','🍫',4,4.9,[],[V,W],[30]),
 mk(32,'Œufs frais','🥚',4,3.6,['Œufs'],[V],[]),
 mk(33,'Flocons d’avoine','🌾',4,3.1,['Gluten'],[V,W,N],[29]),
 mk(34,'Eau minérale','💧',5,0.9,[],[V,W,N],[35]),
 mk(35,'Jus de pomme','🧃',5,3.5,[],[V,W,N],[34,36]),
 mk(36,'Jus d’orange','🍊',5,4.2,[],[V,W,N],[35]),
 mk(37,'Café moulu','☕',5,7.5,[],[V,W,N],[38]),
 mk(38,'Thé vert','🍵',5,4.5,[],[V,W,N],[37])
];
// Plan simplifié : entrée en bas, allée centrale (x=160), rayons de chaque côté.
const RECT=[{x:100,y:350,w:120,h:50},{x:10,y:250,w:90,h:90},{x:10,y:110,w:90,h:130},{x:10,y:10,w:300,h:80},{x:220,y:110,w:90,h:130},{x:220,y:250,w:90,h:90}];
const ANCH=[{x:160,y:345},{x:105,y:295},{x:105,y:170},{x:160,y:95},{x:215,y:170},{x:215,y:295}];
const zp=z=>ANCH[ZONES.indexOf(z)];
const pathPts=(a,b)=>[a,{x:160,y:a.y},{x:160,y:b.y},b];
const plen=pts=>pts.reduce((s,q,i)=>i?s+Math.abs(q.x-pts[i-1].x)+Math.abs(q.y-pts[i-1].y):0,0);
const meters=px=>Math.round(px/8);
const leg=(a,b)=>{const A=zp(a),B=zp(b),dy=B.y-A.y,o=[];if(A.x!==160)o.push('Rejoignez l’allée centrale');if(dy!==0)o.push((dy<0?'Avancez vers le fond du magasin sur ':'Revenez vers l’entrée sur ')+meters(Math.abs(dy))+' m');o.push('Entrez dans le rayon '+b+(B.x===160?'':' (côté '+(B.x<160?'gauche':'droit')+' du plan)'));return o;};
const INITIAL={zone:'Entrée',battery:85,online:true,out:[]};
const START=[{id:1,qty:1,done:false},{id:7,qty:1,done:false},{id:13,qty:1,done:false},{id:28,qty:1,done:false}];
const STEPS=[
 {title:'Arrivée au magasin',patch:{zone:'Entrée',battery:85,online:true,out:[]},all:[]},
 {title:'Proximité des pommes',patch:{zone:ZONES[1]}},
 {title:'Allergie au lactose détectée',patch:{zone:ZONES[3]},all:['Lactose']},
 {title:'Rupture de stock du pain',patch:{zone:ZONES[2],out:[7]}},
 {title:'Batterie faible',patch:{battery:10}},
 {title:'Perte de connexion',patch:{online:false}},
 {title:'Localisation incohérente',patch:{zone:'Inconnue'}},
 {title:'Retour à la normale',patch:{zone:'Entrée',battery:85,online:true,out:[]},all:[]}
];
const money=n=>n.toFixed(2).replace('.',',')+' DT';
const get=id=>P.find(p=>p.id===id);
const uniq=a=>[...new Set(a)];
const toggle=(a,v)=>a.includes(v)?a.filter(x=>x!==v):[...a,v];

export default function App(){
 const [tab,setTab]=useState('Accueil');
 const [list,setList]=useState(START);
 const [all,setAll]=useState([]);
 const [prefs,setPrefs]=useState([]);
 const [name,setName]=useState('');
 const [budget,setBudget]=useState(40);
 const [ctx,setCtx]=useState(INITIAL);
 const [logs,setLogs]=useState([]);
 const [search,setSearch]=useState('');
 const [filter,setFilter]=useState('Tous');
 const [safeOnly,setSafeOnly]=useState(false);
 const [sortMode,setSortMode]=useState('rayon');
 const [stockId,setStockId]=useState(7);
 const [step,setStep]=useState(-1);
 const [running,setRunning]=useState(false);
 const [ready,setReady]=useState(false);
 const [toast,setToast]=useState('');
 const [showCatalog,setShowCatalog]=useState(false);
 const [profileSection,setProfileSection]=useState('Tout');
 const [target,setTarget]=useState(13);
 const [mapSearch,setMapSearch]=useState('');
 const [mapMode,setMapMode]=useState('produit');
 const [favs,setFavs]=useState([]);
 const [undo,setUndo]=useState(null);
 const [helpSeen,setHelpSeen]=useState(false);
 const timer=useRef(null);
 const toastTimer=useRef(null);
 const previous=useRef(null);
 const low=ctx.battery<15;
 const pending=list.filter(x=>!x.done);
 const purchased=list.length-pending.length;
 const total=list.reduce((s,x)=>s+get(x.id).price*x.qty,0);
 const over=total>budget;
 const nearby=pending.filter(x=>get(x.id)?.zone===ctx.zone);
 const risk=p=>p.all.filter(a=>all.includes(a));
 const fits=p=>prefs.every(a=>p.tags.includes(a));
 const issue=p=>risk(p).length>0||(ctx.online&&ctx.out.includes(p.id));
 const alts=p=>(p.alt||[]).map(get).filter(q=>q&&q.id!==p.id&&!risk(q).length&&(!ctx.online||!ctx.out.includes(q.id))).sort((a,b)=>Number(fits(b))-Number(fits(a)));
 const alerts=pending.filter(x=>issue(get(x.id)));
 const route=(()=>{let at=ZONES.includes(ctx.zone)?ctx.zone:'Entrée';const left=uniq(pending.map(x=>get(x.id).zone)),out=[];while(left.length){const from=at;left.sort((a,b)=>plen(pathPts(zp(from),zp(a)))-plen(pathPts(zp(from),zp(b))));at=left.shift();out.push(at);}return out;})();
 const activeRules=[];
 if(nearby.length)activeRules.push({id:'R1',event:'Changement de contexte / liste',condition:'Produit recherché dans le rayon actuel',action:'Prioriser les produits proches'});
 if(pending.some(x=>risk(get(x.id)).length))activeRules.push({id:'R2',event:'Profil ou liste modifié',condition:'Allergène présent dans un produit',action:'Afficher une alerte et une alternative'});
 if(ctx.online&&pending.some(x=>ctx.out.includes(x.id)))activeRules.push({id:'R3',event:'Stock modifié',condition:'Produit recherché indisponible',action:'Proposer un remplacement'});
 if(low)activeRules.push({id:'R4',event:'Batterie modifiée',condition:'Batterie < 15 %',action:'Simplifier les cartes et masquer les illustrations'});
 if(!ctx.online)activeRules.push({id:'R5',event:'Connexion perdue',condition:'Réseau indisponible',action:'Afficher les stocks comme non vérifiés'});
 if(!ZONES.includes(ctx.zone))activeRules.push({id:'R6',event:'Localisation modifiée',condition:'Rayon inconnu ou incohérent',action:'Afficher la liste générale et proposer une localisation manuelle'});
 if(prefs.length)activeRules.push({id:'R7',event:'Préférences modifiées',condition:'Préférences renseignées',action:'Classer les recommandations compatibles en premier'});
 if(over)activeRules.push({id:'R8',event:'Liste modifiée',condition:'Total estimé > budget',action:'Signaler le dépassement de budget'});
 if(route.length>1)activeRules.push({id:'R9',event:'Liste ou position modifiée',condition:'Produits répartis dans plusieurs rayons',action:'Calculer le parcours le plus court'});
 const ruleKey=activeRules.map(r=>r.id).join(',');
 useEffect(()=>{let alive=true;AsyncStorage.getItem('smartmarket-v2').then(raw=>{if(raw&&alive){const d=JSON.parse(raw);setList(d.list||START);setAll(d.all||[]);setPrefs(d.prefs||[]);setName(d.name||'');setBudget(d.budget||40);setFavs(d.favs||[]);setHelpSeen(!!d.helpSeen);}}).catch(()=>{}).finally(()=>{if(alive)setReady(true)});return()=>{alive=false;clearTimeout(timer.current);clearTimeout(toastTimer.current)}},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem('smartmarket-v2',JSON.stringify({list,all,prefs,name,budget,favs,helpSeen})).catch(()=>{});},[ready,list,all,prefs,name,budget,favs,helpSeen]);
 useEffect(()=>{if(!ready)return;const old=previous.current||[];const now=activeRules.map(r=>r.id);const t=new Date().toLocaleTimeString('fr-FR');const entries=activeRules.filter(r=>!old.includes(r.id)).map(r=>({...r,time:t,status:'Activée'}));old.filter(id=>!now.includes(id)).forEach(id=>entries.push({id,time:t,status:'Désactivée',action:'Retour à l’interface adaptée au contexte actuel'}));if(entries.length)setLogs(l=>[...entries.reverse(),...l].slice(0,100));previous.current=now;},[ruleKey,ready]);
 useEffect(()=>{if(!running)return;if(step>=STEPS.length-1){setRunning(false);return;}timer.current=setTimeout(()=>applyStep(step+1),2400);return()=>clearTimeout(timer.current);},[running,step]);
 function notify(s,keep){setToast(s);if(!keep)setUndo(null);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>{setToast('');setUndo(null)},keep?5000:2300);}
 function destructive(msg,fn){setUndo(list);fn();notify(msg,true);}
 function newList(){Alert.alert('Nouvelle liste ?','La liste actuelle sera vidée. Vous pourrez annuler juste après.',[{text:'Annuler',style:'cancel'},{text:'Vider la liste',style:'destructive',onPress:()=>destructive('Liste vidée',()=>setList([]))}]);}
 function resetAll(){Alert.alert('Tout réinitialiser ?','Liste, allergies, préférences, favoris, budget et contexte seront effacés.',[{text:'Annuler',style:'cancel'},{text:'Réinitialiser',style:'destructive',onPress:()=>{setRunning(false);setStep(-1);setCtx(INITIAL);setList([]);setAll([]);setPrefs([]);setName('');setBudget(40);setFavs([]);setLogs([]);setHelpSeen(false);setTab('Accueil');notify('Application réinitialisée');}}]);}
 function patch(p){setCtx(c=>({...c,...p}));}
 function budgetGuard(pr,label,go){if(total<=budget&&total+pr>budget){Alert.alert('Budget dépassé','« '+label+' » porte le total à '+money(total+pr)+' pour un budget de '+money(budget)+'.',[{text:'Annuler',style:'cancel'},{text:'Ajouter quand même',onPress:go},{text:'Augmenter le budget',onPress:()=>{setBudget([20,40,60,100,150].find(b=>b>=total+pr)||Math.ceil((total+pr)/50)*50);go();}}]);return;}go();}
 function doAdd(id){const pr=get(id).price;setList(l=>l.some(x=>x.id===id)?l.map(x=>x.id===id?{...x,qty:x.qty+1,done:false}:x):[...l,{id,qty:1,done:false}]);notify(get(id).name+' ajouté'+(total+pr>budget?' · budget dépassé de '+money(total+pr-budget):''));}
 function addRaw(id){budgetGuard(get(id).price,get(id).name,()=>doAdd(id));}
 function add(id){const p=get(id),r=risk(p);if(!r.length)return addRaw(id);const q=alts(p)[0];Alert.alert('Attention : ce produit contient '+said(r),'Il ne convient pas à votre profil.'+(q?' Alternative conseillée : '+q.name+'.':''),[...(q?[{text:'Choisir '+q.name,onPress:()=>addRaw(q.id)}]:[]),{text:'Ajouter quand même',style:'destructive',onPress:()=>addRaw(id)},{text:'Annuler',style:'cancel'}]);}
 function remove(id){destructive('Produit retiré',()=>setList(l=>l.filter(x=>x.id!==id)));}
 function quantity(id,d){const go=()=>setList(l=>l.map(x=>x.id===id?{...x,qty:Math.max(1,x.qty+d)}:x));if(d>0)budgetGuard(get(id).price,get(id).name,go);else go();}
 function check(id){setList(l=>l.map(x=>x.id===id?{...x,done:!x.done}:x));notify('Liste mise à jour');}
 function replace(id,to){setList(l=>{const old=l.find(x=>x.id===id);if(!old)return l;const rest=l.filter(x=>x.id!==id);return rest.some(x=>x.id===to)?rest.map(x=>x.id===to?{...x,qty:x.qty+old.qty,done:false}:x):[...rest,{id:to,qty:old.qty,done:false}];});notify('Produit remplacé par '+get(to).name);}
 function replaceAll(){destructive('Produits à risque remplacés',()=>alerts.forEach(x=>{const q=alts(get(x.id))[0];if(q)replace(x.id,q.id);}));}
 function applyStep(i){if(i<0||i>=STEPS.length)return;const s=STEPS[i];patch(s.patch);if(s.all)setAll(s.all);setStep(i);notify('Étape '+(i+1)+' : '+s.title);}
 function startDemo(){setRunning(false);setList(START);setPrefs([]);setLogs([]);applyStep(0);setRunning(true);}
 function resetContext(){setRunning(false);setStep(-1);setCtx(INITIAL);notify('Contexte réinitialisé');}

 const Btn=({title,onPress,icon,secondary=false,disabled=false})=><TouchableOpacity accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress} style={[S.btn,secondary&&S.secondary,disabled&&{opacity:.4}]}>{icon?<Icon n={icon} size={18} color={secondary?C.brand:'#fff'}/>:null}<Text style={[S.btnText,secondary&&{color:C.brand}]}>{title}</Text></TouchableOpacity>;
 const Chip=({title,selected,onPress})=><TouchableOpacity accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={[S.chip,selected&&S.chipOn]}>{selected?<Icon n="check" size={14} color="#fff" sw={3}/>:null}<Text style={[S.chipText,selected&&{color:'#fff'}]}>{title}</Text></TouchableOpacity>;
 const Heading=({title,sub})=><View style={S.heading}><Text style={S.h1}>{title}</Text>{sub?<Text style={S.muted}>{sub}</Text>:null}</View>;
 const Banner=({title,body,type='warn',icon})=><View style={[S.banner,type==='error'&&S.error,type==='info'&&S.info]}><Icon n={icon||'alert'} size={20} color={type==='error'?C.red:type==='info'?C.ok:'#9A6400'}/><View style={S.flex}><Text style={[S.bannerTitle,type==='error'&&{color:C.red}]}>{title}</Text>{body?<Text style={S.body}>{body}</Text>:null}</View></View>;
 const Search=({value,onChange})=><View style={S.searchBox}><Icon n="search" size={18} color={C.muted}/><TextInput value={value} onChangeText={onChange} placeholder="Rechercher un produit…" placeholderTextColor={C.muted} style={S.searchInput}/>{value?<TouchableOpacity accessibilityLabel="Effacer la recherche" onPress={()=>onChange('')}><Icon n="x" size={18} color={C.muted}/></TouchableOpacity>:null}</View>;
 const BudgetBar=()=><View><View style={S.row}><Icon n="wallet" size={16} color={over?C.red:C.brand}/><Text style={[S.small,{color:over?C.red:C.muted,fontWeight:'700'}]}>{money(total)} sur {money(budget)}{over?' · budget dépassé':''}</Text></View><View style={S.track}><View style={[S.fill,{width:Math.min(100,total/budget*100)+'%',backgroundColor:over?C.red:C.brand}]}/></View></View>;

 function Product({p,item,compact=false}){
  const a=risk(p);const opts=issue(p)?alts(p):[];const alt=opts[0];const more=opts.slice(1,3);
  const out=ctx.online&&ctx.out.includes(p.id);
  const st=!ctx.online?{t:'Stock non vérifié',c:C.muted,i:'help'}:out?{t:'Rupture de stock',c:C.red,i:'x'}:{t:'En stock',c:C.ok,i:'check'};
  return <View style={[S.card,item?.done&&{opacity:.6},low&&{padding:10},a.length>0&&{borderColor:'#F0C4C4'}]}>
   <View style={S.row}>
    {!low&&!compact&&<View style={S.emojiBox}><Text style={S.emoji}>{p.emoji}</Text></View>}
    <View style={S.flex}>
     <Text style={[S.productName,item?.done&&{textDecorationLine:'line-through'}]}>{p.name}</Text>
     <Text style={S.muted}>{p.zone} · {money(p.price)}</Text>
     <View style={[S.row,{marginTop:4,flexWrap:'wrap'}]}>
      <Icon n={st.i} size={14} color={st.c} sw={3}/><Text style={[S.small,{color:st.c,fontWeight:'700'}]}>{st.t}</Text>
      {p.badge?<View style={S.badge}><Text style={S.badgeText}>{p.badge}</Text></View>:null}
      {ctx.zone===p.zone&&<View style={S.row}><Icon n="pin" size={13} color={C.brand}/><Text style={S.near}>À proximité</Text></View>}
     </View>
     <View style={[S.row,{gap:18}]}><TouchableOpacity accessibilityRole="button" accessibilityLabel={'Localiser '+p.name} onPress={()=>{setTarget(p.id);setMapMode('produit');setTab('Plan')}} style={[S.row,{paddingVertical:8}]}><Icon n="nav" size={15} color={C.brand}/><Text style={{color:C.brand,fontWeight:'700'}}>Localiser</Text></TouchableOpacity><TouchableOpacity accessibilityRole="button" accessibilityLabel={(favs.includes(p.id)?'Retirer des favoris : ':'Ajouter aux favoris : ')+p.name} onPress={()=>setFavs(f=>toggle(f,p.id))} style={[S.row,{paddingVertical:8}]}><Icon n="heart" size={15} color={favs.includes(p.id)?C.red:C.muted} fill={favs.includes(p.id)?C.red:'none'}/><Text style={{color:favs.includes(p.id)?C.red:C.muted,fontWeight:'700'}}>Favori</Text></TouchableOpacity></View>
    </View>
    {item?<TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={'Acheté : '+p.name} accessibilityState={{checked:item.done}} onPress={()=>check(p.id)} style={[S.check,item.done&&S.checkOn]}>{item.done?<Icon n="check" size={22} color="#fff" sw={3}/>:null}</TouchableOpacity>
    :<TouchableOpacity accessibilityRole="button" accessibilityLabel={'Ajouter '+p.name} onPress={()=>add(p.id)} style={S.plus}><Icon n="plus" size={22} color="#fff" sw={2.6}/></TouchableOpacity>}
   </View>
   {item&&<View style={[S.row,{marginTop:8}]}>
    <TouchableOpacity accessibilityLabel="Diminuer la quantité" onPress={()=>quantity(p.id,-1)} style={S.qty}><Icon n="minus" size={18}/></TouchableOpacity>
    <Text style={[S.productName,{minWidth:26,textAlign:'center'}]}>{item.qty}</Text>
    <TouchableOpacity accessibilityLabel="Augmenter la quantité" onPress={()=>quantity(p.id,1)} style={S.qty}><Icon n="plus" size={18}/></TouchableOpacity>
    <View style={S.flex}/><Text style={S.body}>{money(p.price*item.qty)}</Text>
    <TouchableOpacity accessibilityLabel={'Supprimer '+p.name} onPress={()=>remove(p.id)} style={S.remove}><Icon n="trash" size={20} color={C.red}/></TouchableOpacity>
   </View>}
   {!!a.length&&<Banner type="error" title={'Attention : ce produit contient '+said(a)} body="Il ne convient pas à votre profil."/>}
   {!fits(p)&&prefs.length>0&&<Text style={[S.small,{marginTop:8}]}>Ne correspond pas à toutes vos préférences.</Text>}
   {issue(p)&&<View style={S.alt}>
    <View style={S.row}><Icon n="swap" size={16} color={C.brand}/><Text style={S.label}>Alternative proposée</Text></View>
    {alt?<><Text style={S.body}>{alt.emoji} {alt.name} · {money(alt.price)}{alt.badge?' · '+alt.badge:''}</Text>
     <Text style={S.small}>{ctx.online?'Disponible en stock':'Stock non vérifié'}{!fits(alt)?' · Certaines préférences non satisfaites':''}</Text>
     <Btn secondary icon="swap" title={item?'Remplacer par '+alt.name:'Ajouter '+alt.name} onPress={()=>item?replace(p.id,alt.id):addRaw(alt.id)}/></>
    :<Text style={S.body}>Aucune alternative compatible connue.</Text>}
    {more.map(q=><View key={q.id} style={{marginTop:8}}><Text style={S.body}>{q.emoji} {q.name} · {money(q.price)}</Text><Btn secondary title={item?'Choisir '+q.name:'Ajouter '+q.name} onPress={()=>item?replace(p.id,q.id):addRaw(q.id)}/></View>)}
   </View>}
  </View>;
 }

 function renderHome(){
  const tiles=[['list','Ma liste de courses',pending.length+' produit(s) à acheter',()=>{setShowCatalog(false);setTab('Courses')},C.brand],['alert','Mes allergies',all.length?all.join(', '):'Renseigner mes allergies',()=>{setProfileSection('Allergies');setTab('Profil')},C.red],['heart','Mes préférences',prefs.length?prefs.join(', '):'Bio, végétarien, sans sucre…',()=>{setProfileSection('Préférences');setTab('Profil')},C.brand]];
  return <>
   <Heading title={'Bonjour'+(name?' '+name:'')+' !'} sub="Faites vos courses l’esprit tranquille."/>
   {!helpSeen&&<View style={S.card}><View style={S.row}><Icon n="help" size={20} color={C.brand}/><Text style={[S.h2,{flex:1,marginTop:0,marginBottom:0}]}>Premiers pas</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel="Fermer l’aide" onPress={()=>setHelpSeen(true)}><Icon n="x" size={20} color={C.muted}/></TouchableOpacity></View>{[['alert','Déclarez vos allergies dans Profil : les produits à risque sont signalés avec une alternative.'],['list','Ajoutez des produits depuis le catalogue ; le cœur les garde en favoris.'],['pin','Le Plan calcule le parcours le plus court dans le magasin.'],['reset','Chaque suppression peut être annulée pendant 5 secondes.']].map(([i,t])=><View key={t} style={[S.row,{marginTop:8,alignItems:'flex-start'}]}><Icon n={i} size={18} color={C.brand}/><Text style={[S.body,S.flex]}>{t}</Text></View>)}</View>}
   <View style={S.hero}>
    <Text style={S.heroLabel}>Progression</Text>
    <Text style={S.heroBig}>{purchased} / {list.length} achetés</Text>
    <View style={[S.track,{backgroundColor:'#FFFFFF30'}]}><View style={[S.fill,{backgroundColor:'#fff',width:(list.length?purchased/list.length*100:0)+'%'}]}/></View>
    <View style={[S.row,{marginTop:12}]}><Icon n="wallet" size={16} color="#fff"/><Text style={{color:'#fff',fontWeight:'700'}}>{money(total)} / {money(budget)}{over?' · dépassé':''}</Text><View style={S.flex}/><Icon n="pin" size={16} color="#fff"/><Text style={{color:'#fff'}}>{ctx.zone}</Text></View>
   </View>
   {alerts.length>0&&<TouchableOpacity onPress={()=>setTab('Conseils')} style={S.errorNotice}><Icon n="alert" size={22} color={C.red}/><View style={S.flex}><Text style={{color:C.red,fontWeight:'800'}}>{alerts.length} produit(s) à remplacer</Text><Text style={S.small}>Voir les alertes et alternatives</Text></View><Icon n="chev" size={20} color={C.red}/></TouchableOpacity>}
   {tiles.map(([icon,title,sub,action,col])=><TouchableOpacity key={title} accessibilityRole="button" onPress={action} style={S.tile}><View style={[S.tileIcon,{backgroundColor:col===C.red?'#FBE9E9':C.soft}]}><Icon n={icon} size={24} color={col}/></View><View style={S.flex}><Text style={S.productName}>{title}</Text><Text style={S.small} numberOfLines={1}>{sub}</Text></View><Icon n="chev" size={20} color={C.muted}/></TouchableOpacity>)}
   <Btn icon="cart" title="Commencer mes courses" onPress={()=>{setShowCatalog(false);setTab('Courses')}}/>
  </>;
 }

 function renderCourses(){
  const products=P.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())&&(filter==='Tous'||p.zone===filter)&&!(safeOnly&&risk(p).length));
  const sorted=[...list].sort((a,b)=>Number(a.done)-Number(b.done)||(sortMode==='rayon'?route.indexOf(get(a.id).zone)-route.indexOf(get(b.id).zone):Number(get(b.id).zone===ctx.zone)-Number(get(a.id).zone===ctx.zone)));
  const rows=[];let last=null;
  sorted.forEach(x=>{const z=get(x.id).zone;if(sortMode==='rayon'&&!x.done&&z!==last){rows.push(<Text key={'h'+z} style={S.group}>{z}{ctx.zone===z?' · vous êtes ici':''}</Text>);last=z;}rows.push(<Product key={x.id} p={get(x.id)} item={x}/>);});
  return <>
   <Heading title="Mes courses" sub="Choisissez vos produits et cochez-les après achat."/>
   <View style={S.wrap}><Chip title="Ma liste" selected={!showCatalog} onPress={()=>setShowCatalog(false)}/><Chip title="Catalogue" selected={showCatalog} onPress={()=>setShowCatalog(true)}/></View>
   {showCatalog?<>
    <Search value={search} onChange={setSearch}/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:8}}>{['Tous',...ZONES.slice(1)].map(z=><Chip key={z} title={z} selected={filter===z} onPress={()=>setFilter(z)}/>)}</ScrollView>
    <View style={S.wrap}><Chip title="Compatibles avec mon profil" selected={safeOnly} onPress={()=>setSafeOnly(v=>!v)}/></View>
    {products.length?products.map(p=><Product key={p.id} p={p}/>):<Text style={S.muted}>Aucun résultat.</Text>}
   </>:<>
    <View style={S.card}>
     <Text style={S.h2}>{purchased} sur {list.length} achetés</Text>
     <BudgetBar/>
     <Text style={[S.label,{marginTop:12}]}>Budget</Text>
     <View style={S.wrap}>{[20,40,60,100,150].map(b=><Chip key={b} title={b+' DT'} selected={budget===b} onPress={()=>setBudget(b)}/>)}</View>
     <Text style={S.label}>Ordre d’affichage</Text>
     <View style={S.wrap}><Chip title="Parcours du magasin" selected={sortMode==='rayon'} onPress={()=>setSortMode('rayon')}/><Chip title="Proche de moi" selected={sortMode==='proche'} onPress={()=>setSortMode('proche')}/></View>
     <Btn icon="plus" title="Ajouter des produits" onPress={()=>setShowCatalog(true)}/>
     <Btn secondary icon="reset" title="Nouvelle liste" onPress={newList}/>
     {alerts.some(x=>alts(get(x.id))[0])&&<Btn secondary icon="shield" title="Remplacer tous les produits à risque" onPress={replaceAll}/>}
    </View>
    {over&&<Banner type="error" icon="wallet" title={'Budget dépassé de '+money(total-budget)} body="Retirez un produit ou augmentez le budget ci-dessus."/>}
    {favs.length>0&&<><Text style={S.label}>Favoris · ajout en un appui</Text><ScrollView horizontal showsHorizontalScrollIndicator={false}>{favs.map(id=><Chip key={id} title={get(id).emoji+' '+get(id).name} selected={false} onPress={()=>add(id)}/>)}</ScrollView></>}
    {list.length>0&&!pending.length&&<Banner type="info" icon="check" title="Courses terminées !" body={'Total : '+money(total)+(over?' (budget dépassé).':' — dans le budget.')}/>}
    {rows.length?rows:<Banner type="info" icon="list" title="Votre liste est vide" body="Ajoutez des produits depuis le catalogue ou vos favoris."/>}
    {purchased>0&&<Btn secondary icon="trash" title="Retirer les produits achetés" onPress={()=>destructive('Produits achetés retirés',()=>setList(l=>l.filter(x=>!x.done)))}/>}
   </>}
  </>;
 }

 function renderMap(){
  const p=get(target);
  const cur=ZONES.includes(ctx.zone)?ctx.zone:null;
  const parcours=mapMode==='parcours';
  const targets=parcours?route.filter(z=>z!==cur):(p.zone!==cur?[p.zone]:[]);
  const pts=[];if(cur){pts.push(zp(cur));let from=cur;targets.forEach(z=>{pts.push(...pathPts(zp(from),zp(z)).slice(1));from=z;});}
  const next=targets[0];
  const steps=cur&&next?leg(cur,next):[];
  const here=cur?pending.filter(x=>get(x.id).zone===cur):[];
  const count=z=>pending.filter(x=>get(x.id).zone===z).length;
  const sc=!ctx.online?C.muted:ctx.out.includes(p.id)?C.red:C.ok;
  return <>
   <Heading title="Plan du magasin" sub="Position, itinéraire et parcours le plus court."/>
   <View style={S.wrap}><Chip title="Un produit" selected={!parcours} onPress={()=>setMapMode('produit')}/><Chip title={'Mon parcours ('+route.length+' rayons)'} selected={parcours} onPress={()=>setMapMode('parcours')}/></View>
   {!parcours&&<>
    <Search value={mapSearch} onChange={setMapSearch}/>
    <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}>{P.filter(q=>q.name.toLowerCase().includes(mapSearch.toLowerCase())).map(q=><Chip key={q.id} title={q.name} selected={target===q.id} onPress={()=>{setTarget(q.id);setMapSearch('')}}/>)}</ScrollView>
    <View style={S.card}>
     <View style={S.row}>{!low&&<View style={S.emojiBox}><Text style={S.emoji}>{p.emoji}</Text></View>}<View style={S.flex}><Text style={S.h2}>{p.name}</Text><Text style={S.muted}>{p.zone}</Text><Text style={{color:sc,fontWeight:'700'}}>{!ctx.online?'Stock non vérifié':ctx.out.includes(p.id)?'Indisponible':'Disponible'}</Text></View></View>
     {issue(p)&&<Product p={p} item={list.find(x=>x.id===p.id)} compact/>}
    </View>
   </>}
   {low?<Banner icon="battery" title="Plan masqué" body="Économie d’énergie : suivez les instructions écrites."/>:
   <View style={S.card}>
    <Svg width="100%" height={330} viewBox="0 0 320 410">
     <Rect x="110" y="95" width="100" height="250" rx="10" fill="#EEF3F6"/>
     {RECT.map((r,i)=>{const z=ZONES[i];const isT=targets.includes(z)||(!parcours&&p.zone===z);const n=count(z);const w=z.split(' ');const l2=w.slice(1).join(' ');const cx=r.x+r.w/2,cy=r.y+r.h/2;const fg=isT?'#fff':C.ink;return <React.Fragment key={z}>
      <Rect x={r.x} y={r.y} width={r.w} height={r.h} rx="12" fill={isT?C.brand:n?'#FFF0CC':'#E6F3F4'} stroke={cur===z?'#2F80ED':'transparent'} strokeWidth="3" onPress={()=>patch({zone:z})}/>
      <SText pointerEvents="none" x={cx} y={l2?cy-3:cy+4} fontSize="12" fontWeight="bold" fill={fg} textAnchor="middle">{w[0]}</SText>
      {l2?<SText pointerEvents="none" x={cx} y={cy+11} fontSize="12" fontWeight="bold" fill={fg} textAnchor="middle">{l2}</SText>:null}
      {n>0&&i>0?<><Circle pointerEvents="none" cx={r.x+r.w-12} cy={r.y+12} r="10" fill={C.amber}/><SText pointerEvents="none" x={r.x+r.w-12} y={r.y+16} fontSize="12" fontWeight="bold" fill={C.ink} textAnchor="middle">{n}</SText></>:null}
     </React.Fragment>;})}
     {pts.length>1&&<Polyline pointerEvents="none" points={pts.map(q=>q.x+','+q.y).join(' ')} fill="none" stroke={C.ink} strokeWidth="4" strokeDasharray="8,6" strokeLinecap="round" strokeLinejoin="round"/>}
     {parcours&&targets.map((z,i)=><React.Fragment key={'s'+z}><Circle pointerEvents="none" cx={zp(z).x} cy={zp(z).y} r="11" fill={C.ink}/><SText pointerEvents="none" x={zp(z).x} y={zp(z).y+4} fontSize="12" fontWeight="bold" fill="#fff" textAnchor="middle">{i+1}</SText></React.Fragment>)}
     {cur&&<><Circle pointerEvents="none" cx={zp(cur).x} cy={zp(cur).y} r="16" fill="#2F80ED" fillOpacity=".25"/><Circle pointerEvents="none" cx={zp(cur).x} cy={zp(cur).y} r="8" fill="#2F80ED" stroke="#fff" strokeWidth="3"/></>}
    </Svg>
    <Text style={S.small}>Bleu : vous · Plein : destination · Jaune : produits à prendre · Touchez un rayon pour vous y placer. Entrée en bas du plan.</Text>
   </View>}
   <View style={S.card}>
    {!cur?<Banner type="error" title="Position inconnue" body="Touchez un rayon sur le plan ou choisissez-le ci-dessous."/>
    :parcours&&!route.length?<Banner type="info" icon="check" title="Plus rien à chercher" body="Tous vos produits sont achetés, ou la liste est vide."/>
    :next?<>
     <Text style={S.label}>Prochain rayon</Text><Text style={S.h2}>{next}</Text>
     <Text style={[S.h1,{color:C.brand}]}>≈ {meters(plen(pathPts(zp(cur),zp(next))))} m</Text>
     {steps.map((t,i)=><View key={i} style={[S.row,{marginBottom:4}]}><Icon n="nav" size={14} color={C.brand}/><Text style={[S.body,S.flex]}>{t}</Text></View>)}
     {parcours&&targets.length>1&&<Text style={[S.small,{marginTop:6}]}>Parcours total restant : ≈ {meters(plen(pts))} m</Text>}
     <Btn icon="pin" title={'Je suis arrivé : '+next} onPress={()=>{patch({zone:next});notify('Vous êtes au rayon '+next)}}/>
    </>:<Banner type="info" icon="check" title="Vous êtes dans le bon rayon" body={here.length?'Prenez vos produits ci-dessous.':'Aucun autre produit à prendre ici.'}/>}
    {here.length>0&&<><Text style={[S.label,{marginTop:12}]}>À prendre dans ce rayon</Text>{here.map(x=><View key={x.id} style={[S.row,{paddingVertical:6}]}><Text style={{fontSize:22}}>{get(x.id).emoji}</Text><Text style={[S.body,S.flex]}>{get(x.id).name}{x.qty>1?' ×'+x.qty:''}</Text>{issue(get(x.id))&&<Icon n="alert" size={18} color={C.red}/>}<TouchableOpacity accessibilityRole="checkbox" accessibilityLabel={'Acheté : '+get(x.id).name} onPress={()=>check(x.id)} style={S.check}></TouchableOpacity></View>)}</>}
   </View>
   {parcours&&route.length>0&&<View style={S.card}><Text style={S.h2}>Étapes du parcours</Text>{route.map((z,i)=><View key={z} style={[S.step,z===cur&&S.stepOn]}><Text style={{color:C.brand,fontWeight:'800'}}>{i+1}</Text><View style={S.flex}><Text style={S.productName}>{z}</Text><Text style={S.small}>{pending.filter(x=>get(x.id).zone===z).map(x=>get(x.id).name).join(', ')}</Text></View></View>)}</View>}
   <View style={S.card}><Text style={S.h2}>Votre position</Text><Text style={S.muted}>Simulez votre déplacement.</Text><View style={S.wrap}>{[...ZONES,'Inconnue'].map(z=><Chip key={z} title={z} selected={ctx.zone===z} onPress={()=>patch({zone:z})}/>)}</View></View>
  </>;
 }
 function renderReco(){
  const rec=P.filter(p=>!risk(p).length&&(!ctx.online||!ctx.out.includes(p.id))&&!list.some(x=>x.id===p.id)).sort((a,b)=>Number(fits(b))-Number(fits(a))||Number(b.zone===ctx.zone)-Number(a.zone===ctx.zone));
  return <>
   <Heading title="Pour vous" sub="Des suggestions basées sur votre profil et votre contexte."/>
   <Text style={S.h2}>Alternatives nécessaires</Text>
   {alerts.length?alerts.map(x=><Product key={x.id} p={get(x.id)} item={x}/>):<Banner type="info" icon="shield" title="Tout est compatible" body="Aucun remplacement nécessaire pour le moment."/>}
   <Text style={S.h2}>Suggestions personnalisées</Text>
   {rec.slice(0,6).map(p=><Product key={p.id} p={p}/>)}
   <Text style={S.small}>Les préférences classent les suggestions ; les allergènes déclarés excluent les produits incompatibles (données fictives).</Text>
  </>;
 }

 function renderProfile(){
  return <>
   <Heading title={profileSection==='Tout'?'Mon profil':'Mes '+profileSection.toLowerCase()} sub="Personnalisez votre expérience de courses."/>
   <View style={S.wrap}>{['Tout','Allergies','Préférences'].map(t=><Chip key={t} title={t} selected={profileSection===t} onPress={()=>setProfileSection(t)}/>)}</View>
   {profileSection==='Tout'&&<View style={S.card}><Text style={S.label}>Prénom</Text><TextInput style={S.input} value={name} onChangeText={setName} placeholder="Votre prénom" placeholderTextColor={C.muted}/></View>}
   {profileSection!=='Préférences'&&<View style={S.card}><View style={S.row}><Icon n="alert" size={20} color={C.red}/><Text style={S.h2}>Allergies et intolérances</Text></View><Text style={S.muted}>Sélectionnez ce que vous devez éviter.</Text><View style={S.wrap}>{ALLERGIES.map(a=><Chip key={a} title={a} selected={all.includes(a)} onPress={()=>setAll(v=>toggle(v,a))}/>)}</View><Text style={S.small}>Données fictives : vérifiez toujours les étiquettes réelles.</Text></View>}
   {profileSection!=='Allergies'&&<View style={S.card}><View style={S.row}><Icon n="heart" size={20} color={C.brand}/><Text style={S.h2}>Préférences alimentaires</Text></View><View style={S.wrap}>{PREFS.map(a=><Chip key={a} title={a} selected={prefs.includes(a)} onPress={()=>setPrefs(v=>toggle(v,a))}/>)}</View></View>}
   <View style={S.card}><Text style={S.h2}>Aide et données</Text><Btn secondary icon="help" title="Revoir l’aide de démarrage" onPress={()=>{setHelpSeen(false);setTab('Accueil')}}/><Btn secondary icon="reset" title="Tout réinitialiser" onPress={resetAll}/></View>
   <Btn icon="check" title="Enregistrer et revenir à l’accueil" onPress={()=>{notify('Profil enregistré');setTab('Accueil')}}/>
  </>;
 }

 function renderSim(){
  return <>
   <Heading title="Simulateur de contexte" sub="Contrôlez les variables et observez les adaptations de l’IHM."/>
   <View style={S.card}>
    <Text style={S.label}>Environnement · localisation</Text>
    <View style={S.wrap}>{[...ZONES,'Inconnue'].map(z=><Chip key={z} title={z} selected={ctx.zone===z} onPress={()=>patch({zone:z})}/>)}</View>
    <View style={S.row}><Icon n="battery" size={16} color={C.brand}/><Text style={S.label}>Plateforme · batterie : {ctx.battery}%</Text></View>
    <View style={S.wrap}>{[5,10,15,30,60,85,100].map(b=><Chip key={b} title={b+'%'} selected={ctx.battery===b} onPress={()=>patch({battery:b})}/>)}</View>
    <View style={S.row}><Icon n={ctx.online?'wifi':'wifioff'} size={22} color={ctx.online?C.brand:C.muted}/><View style={S.flex}><Text style={S.productName}>Connexion Internet simulée</Text><Text style={S.small}>{ctx.online?'Connectée':'Hors ligne'}</Text></View><Switch accessibilityLabel="Connexion simulée" value={ctx.online} onValueChange={online=>patch({online})} trackColor={{true:C.brand}}/></View>
    <Text style={S.label}>Utilisateur · allergies</Text>
    <View style={S.wrap}>{ALLERGIES.map(a=><Chip key={a} title={a} selected={all.includes(a)} onPress={()=>setAll(v=>toggle(v,a))}/>)}</View>
    <Text style={S.label}>Environnement · stock</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>{P.map(p=><Chip key={p.id} title={p.name} selected={stockId===p.id} onPress={()=>setStockId(p.id)}/>)}</ScrollView>
    <View style={S.row}><View style={S.flex}><Text style={S.productName}>{get(stockId).name}</Text><Text style={S.small}>Stock simulé</Text></View><Switch accessibilityLabel="Produit en stock" value={!ctx.out.includes(stockId)} onValueChange={v=>setCtx(c=>({...c,out:v?c.out.filter(id=>id!==stockId):uniq([...c.out,stockId])}))} trackColor={{true:C.brand}}/></View>
    <Btn secondary icon="reset" title="Réinitialiser le contexte" onPress={resetContext}/>
   </View>
   <View style={S.card}>
    <Text style={S.h2}>Scénario temporel · 8 états</Text>
    <Text style={S.small}>La démo réinitialise la liste et les préférences. Intervalle : 2,4 secondes.</Text>
    <Btn icon={running?'stop':'play'} title={running?'Arrêter la simulation':'Lancer la simulation automatique'} onPress={()=>running?setRunning(false):startDemo()}/>
    <View style={S.row}><View style={S.flex}><Btn secondary disabled={running||step>=STEPS.length-1} title="État suivant" onPress={()=>{if(step===-1){setList(START);setPrefs([]);}applyStep(step+1)}}/></View><View style={S.flex}><Btn secondary title="Recommencer" onPress={()=>{setRunning(false);setStep(-1);setCtx(INITIAL);setAll([]);setList(START);setPrefs([]);setLogs([])}}/></View></View>
    {STEPS.map((s,i)=><View key={i} style={[S.step,step===i&&S.stepOn]}><Text style={{color:step===i?C.brand:C.muted,fontWeight:'bold'}}>T{i}</Text><Icon n={i<step?'check':step===i?'play':'minus'} size={14} color={step===i?C.brand:C.muted} sw={3}/><Text style={[S.body,S.flex]}>{s.title}</Text></View>)}
   </View>
   <Text style={S.h2}>Aperçu des adaptations</Text>
   {nearby.length>0&&<Text style={S.near}>{nearby.length} produit(s) priorisé(s) à proximité.</Text>}
   {alerts.map(x=><Product key={x.id} p={get(x.id)} item={x} compact/>)}
   {!alerts.length&&<Text style={S.muted}>Aucune alerte produit active.</Text>}
   <Text style={S.h2}>Règles ECA actives ({activeRules.length})</Text>
   {activeRules.length?activeRules.map(r=><View key={r.id} style={S.card}><Text style={S.near}>{r.id} · active</Text><Text style={S.body}>E : {r.event}</Text><Text style={S.body}>C : {r.condition}</Text><Text style={S.body}>A : {r.action}</Text></View>):<Text style={S.muted}>Aucune règle active.</Text>}
   <Text style={S.h2}>Journal des transitions ECA</Text>
   <Btn secondary icon="trash" title="Effacer le journal" onPress={()=>setLogs([])}/>
   {logs.map((r,i)=><View key={i} style={S.log}><Text style={S.small}>{r.time} · {r.id} · {r.status}</Text><Text style={S.body}>{r.action}</Text></View>)}
  </>;
 }

 const tabs=[['Accueil','home'],['Courses','list'],['Plan','pin'],['Conseils','spark'],['Profil','user']];
 return <SafeAreaView style={S.safe}><StatusBar barStyle="dark-content" backgroundColor={C.bg}/>
  <View style={S.app}>
   <View style={S.header}>
    <TouchableOpacity accessibilityRole="button" onPress={()=>setTab('Accueil')} style={S.row}><View style={S.logo}><Icon n="cart" size={22} color="#fff"/></View><View><Text style={S.brand}>SmartMarket</Text><Text style={S.small}>Assistant contextuel</Text></View></TouchableOpacity>
    <View style={S.flex}/>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel="Ouvrir la simulation" onPress={()=>setTab('Simulation')} style={[S.simBtn,tab==='Simulation'&&{backgroundColor:C.soft}]}><Icon n="sliders" size={18} color={C.brand}/><Icon n={ctx.online?'wifi':'wifioff'} size={14} color={ctx.online?C.muted:C.red}/><Text style={[S.small,{color:low?C.red:C.muted,fontWeight:'700'}]}>{ctx.battery}%</Text></TouchableOpacity>
   </View>
   <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={S.content} showsVerticalScrollIndicator={false}>
    {low&&<Banner icon="battery" title={'Batterie faible : '+ctx.battery+'%'} body="Mode économie simulé : illustrations masquées, interface simplifiée."/>}
    {!ctx.online&&<Banner icon="wifioff" title="Mode hors ligne" body="Liste disponible localement. Stocks non vérifiés."/>}
    {!ZONES.includes(ctx.zone)&&<Banner type="error" title="Localisation incohérente" body="Le rayon est inconnu. La liste générale reste disponible."/>}
    {!ZONES.includes(ctx.zone)&&tab!=='Plan'&&<Btn secondary icon="pin" title="Choisir manuellement un rayon" onPress={()=>setTab('Plan')}/>}
    {tab==='Accueil'?renderHome():tab==='Courses'?renderCourses():tab==='Plan'?renderMap():tab==='Conseils'?renderReco():tab==='Profil'?renderProfile():renderSim()}
    <View style={{height:96}}/>
   </ScrollView>
   {!!toast&&<View accessibilityLiveRegion="polite" style={S.toast}><Text style={{color:'white',fontWeight:'600',flexShrink:1}}>{toast}</Text>{undo?<TouchableOpacity accessibilityRole="button" accessibilityLabel="Annuler la dernière action" onPress={()=>{setList(undo);setUndo(null);setToast('');}}><Text style={{color:'#7FE0E8',fontWeight:'800'}}>Annuler</Text></TouchableOpacity>:null}</View>}
   <View style={S.nav}>{tabs.map(([t,icon])=><TouchableOpacity key={t} accessibilityRole="tab" accessibilityState={{selected:tab===t}} onPress={()=>{if(t==='Profil')setProfileSection('Tout');setTab(t)}} style={S.navItem}><View style={[S.navIcon,tab===t&&S.navOn]}><Icon n={icon} size={22} color={tab===t?C.brand:C.muted} sw={tab===t?2.4:2}/></View><Text style={[S.navLabel,tab===t&&{color:C.brand,fontWeight:'800'}]}>{t}</Text></TouchableOpacity>)}</View>
  </View>
 </SafeAreaView>;
}

const S=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg,paddingTop:Platform.OS==='android'?StatusBar.currentHeight||0:0},
 app:{flex:1,width:'100%',maxWidth:620,alignSelf:'center',backgroundColor:C.bg},
 header:{flexDirection:'row',alignItems:'center',paddingHorizontal:16,paddingVertical:12},
 logo:{width:42,height:42,borderRadius:14,backgroundColor:C.brand,justifyContent:'center',alignItems:'center',marginRight:9},
 brand:{fontSize:20,fontWeight:'900',color:C.ink,letterSpacing:-.6},
 simBtn:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:12,paddingVertical:9,borderRadius:20,backgroundColor:'#fff',borderWidth:1,borderColor:C.line},
 content:{padding:16,paddingBottom:25},
 heading:{marginBottom:14},
 h1:{fontSize:28,fontWeight:'900',color:C.ink,letterSpacing:-.7,marginBottom:4},
 h2:{fontSize:18,fontWeight:'800',color:C.ink,marginTop:6,marginBottom:8},
 muted:{fontSize:14,color:C.muted,lineHeight:20},
 small:{fontSize:12,color:C.muted,lineHeight:18},
 body:{fontSize:14,color:C.ink,lineHeight:20},
 label:{fontSize:13,fontWeight:'800',color:C.brand,marginVertical:7},
 group:{fontSize:13,fontWeight:'800',color:C.muted,marginTop:10,marginBottom:6},
 card:{backgroundColor:'#fff',borderRadius:22,borderWidth:1,borderColor:C.line,padding:14,marginBottom:12,shadowColor:C.ink,shadowOpacity:.06,shadowRadius:12,shadowOffset:{width:0,height:4},elevation:2},
 hero:{backgroundColor:C.ink,borderRadius:26,padding:20,marginBottom:14},
 heroLabel:{color:'#9FC3CC',fontWeight:'700',fontSize:13},
 heroBig:{fontSize:30,fontWeight:'900',color:'#fff',marginVertical:8,letterSpacing:-.5},
 track:{height:8,borderRadius:20,backgroundColor:C.line,overflow:'hidden',marginTop:6},
 fill:{height:8,borderRadius:20},
 row:{flexDirection:'row',alignItems:'center',gap:6},
 flex:{flex:1},
 wrap:{flexDirection:'row',flexWrap:'wrap',marginVertical:6},
 btn:{minHeight:48,flexDirection:'row',gap:8,justifyContent:'center',alignItems:'center',padding:10,borderRadius:16,backgroundColor:C.brand,marginTop:8},
 btnText:{color:'#fff',fontSize:14,fontWeight:'800',textAlign:'center'},
 secondary:{backgroundColor:C.soft,borderWidth:1,borderColor:'#C5E3E6'},
 chip:{minHeight:40,flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:14,paddingVertical:8,borderRadius:22,backgroundColor:'#fff',borderWidth:1,borderColor:C.line,marginRight:6,marginBottom:6},
 chipOn:{backgroundColor:C.brand,borderColor:C.brand},
 chipText:{fontSize:13,fontWeight:'600',color:C.ink},
 input:{minHeight:48,backgroundColor:C.bg,borderWidth:1,borderColor:C.line,borderRadius:14,paddingHorizontal:13,color:C.ink,fontSize:15,marginVertical:8},
 searchBox:{flexDirection:'row',alignItems:'center',gap:8,minHeight:48,backgroundColor:'#fff',borderWidth:1,borderColor:C.line,borderRadius:16,paddingHorizontal:14,marginVertical:8},
 searchInput:{flex:1,color:C.ink,fontSize:15,paddingVertical:10},
 emojiBox:{width:60,height:60,backgroundColor:C.soft,borderRadius:18,alignItems:'center',justifyContent:'center'},
 emoji:{fontSize:30},
 productName:{color:C.ink,fontWeight:'800',fontSize:16},
 near:{color:C.brand,fontSize:12,fontWeight:'800'},
 badge:{backgroundColor:'#FFF1D6',borderRadius:10,paddingHorizontal:8,paddingVertical:2},
 badgeText:{fontSize:11,fontWeight:'800',color:'#8A5A00'},
 check:{width:46,height:46,borderRadius:15,borderWidth:1.5,borderColor:C.brand,alignItems:'center',justifyContent:'center'},
 checkOn:{backgroundColor:C.brand},
 plus:{width:46,height:46,borderRadius:15,backgroundColor:C.brand,alignItems:'center',justifyContent:'center'},
 qty:{width:44,height:44,backgroundColor:C.soft,borderRadius:14,alignItems:'center',justifyContent:'center'},
 remove:{padding:10,minHeight:44,justifyContent:'center'},
 banner:{flexDirection:'row',gap:10,alignItems:'flex-start',backgroundColor:'#FFF3D5',borderWidth:1,borderColor:'#EBD6A0',borderRadius:16,padding:12,marginVertical:6},
 error:{backgroundColor:'#FDECEC',borderColor:'#F2CCCC'},
 info:{backgroundColor:'#E9F5EE',borderColor:'#CFE8D9'},
 bannerTitle:{color:C.ink,fontWeight:'800',fontSize:14,marginBottom:2},
 alt:{backgroundColor:C.soft,borderRadius:16,padding:12,marginTop:9},
 zone:{width:'47%',minHeight:75,margin:'1.5%',padding:10,backgroundColor:C.soft,borderRadius:16,borderWidth:1,borderColor:'#C5E3E6',alignItems:'center',justifyContent:'center'},
 zoneOn:{backgroundColor:C.brand,borderColor:C.brand},
 zoneLabel:{fontWeight:'800',color:C.ink,textAlign:'center',marginVertical:4},
 step:{flexDirection:'row',alignItems:'center',gap:10,padding:10,borderBottomWidth:1,borderColor:C.line},
 stepOn:{backgroundColor:C.soft,borderRadius:10},
 log:{padding:10,borderBottomWidth:1,borderColor:C.line},
 tile:{flexDirection:'row',alignItems:'center',gap:12,backgroundColor:'#fff',borderWidth:1,borderColor:C.line,borderRadius:20,padding:14,marginBottom:10,minHeight:78},
 tileIcon:{width:46,height:46,borderRadius:14,alignItems:'center',justifyContent:'center'},
 errorNotice:{flexDirection:'row',alignItems:'center',gap:12,padding:14,borderRadius:18,backgroundColor:'#FDECEC',borderWidth:1,borderColor:'#F2CCCC',marginBottom:10},
 locationBox:{backgroundColor:C.soft,padding:14,borderRadius:16,marginVertical:12},
 nav:{position:'absolute',bottom:12,left:12,right:12,flexDirection:'row',backgroundColor:'#fff',borderRadius:26,borderWidth:1,borderColor:C.line,paddingVertical:8,shadowColor:C.ink,shadowOpacity:.12,shadowRadius:16,shadowOffset:{width:0,height:6},elevation:8},
 navItem:{flex:1,alignItems:'center',justifyContent:'center',minHeight:50},
 navIcon:{width:50,height:30,borderRadius:16,alignItems:'center',justifyContent:'center'},
 navOn:{backgroundColor:C.soft},
 navLabel:{fontSize:11,color:C.muted,marginTop:3},
 toast:{position:'absolute',bottom:96,left:16,right:16,padding:13,backgroundColor:C.ink,borderRadius:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:14}
});