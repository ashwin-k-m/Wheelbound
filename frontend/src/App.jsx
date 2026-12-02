import React, { useEffect, useState } from "react";
import { NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { CircleDot, Library, Scale, Settings as SettingsIcon, Sparkles, Dices, Library as CollectionIcon, Trash2 } from "lucide-react";

async function api(path, options) {
  const res = await fetch(`/api${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Request failed");
  return res.status === 204 ? null : res.json();
}

function Layout({ children }) {
  return <div className="shell"><a className="skip-link" href="#main-content">Skip to main content</a><aside className="sidebar">
    <div className="brand"><span className="brand-mark"><Dices size={20} aria-hidden="true"/></span>WHEELBOUND</div>
    <nav className="nav">
      <NavLink to="/" end><Sparkles size={17} aria-hidden="true"/>Home</NavLink>
      <NavLink to="/create"><CircleDot size={17} aria-hidden="true"/>Character Generator</NavLink>
      <NavLink to="/collection"><CollectionIcon size={17} aria-hidden="true"/>Character Collection</NavLink>
      <NavLink to="/wheels"><Library size={17} aria-hidden="true"/>Wheel Library</NavLink>
      <NavLink to="/compare"><Scale size={17} aria-hidden="true"/>Compare Characters</NavLink>
      <NavLink to="/settings"><SettingsIcon size={17} aria-hidden="true"/>Settings</NavLink>
    </nav>
  </aside><main className="content" id="main-content" tabIndex={-1}>{children}</main></div>;
}

function Home() {
  const navigate = useNavigate();
  const [stats,setStats]=useState({characters:0,wheels:0});
  const [characters,setCharacters]=useState([]);
  useEffect(()=>{
    let active=true;
    api("/stats").then(data=>{if(active)setStats(data)}).catch(()=>{});
    api("/characters").then(data=>{if(active)setCharacters(data)}).catch(()=>{});
    return()=>{active=false};
  },[]);
  return <div className="hero"><motion.section initial={{opacity:0,y:18}} animate={{opacity:1,y:0}}>
    <div className="eyebrow">The Fates Await</div><h1>Forge a legend<br/>from the wheel.</h1>
    <p className="hero-copy">Race across the threads of destiny. Every spin reveals a new origin, power, flaw, and fate.</p>
    <button className="primary" onClick={()=>navigate("/create")}><Dices size={18}/> START SPINNING</button>
    <div className="stats-row"><div className="metric"><strong>{stats.characters}</strong><span>Characters forged</span></div><div className="metric"><strong>{stats.wheels}</strong><span>Available wheels</span></div><div className="metric"><strong>{characters.length?characters[0].profile?.rarity||"Unique":"Unwritten"}</strong><span>Latest character</span></div></div>
  </motion.section><div className="orb-wrap"><motion.div className="orb" initial={{scale:.8,opacity:0}} animate={{scale:1,opacity:1}} transition={{duration:.8}}/></div></div>;
}

function WheelVisual({ options, rotation, name, busy, disabled, onSpin, selectedName, animationDuration, probabilityNotice }) {
  const prefersReducedMotion=useReducedMotion();
  const [isScrollingOptions,setIsScrollingOptions]=useState(false);
  const optionsListRef=React.useRef(null);
  const scrollIdleTimerRef=React.useRef(null);
  const enabled=(options||[]).filter(option=>option.enabled!==false);
  const configuredTotal=enabled.reduce((sum,option)=>sum+Math.max(0,Number(option.weight)||0),0);
  const useEqualWeights=!Number.isFinite(configuredTotal)||configuredTotal<=0;
  const total=useEqualWeights?enabled.length:configuredTotal;
  const weightFor=option=>useEqualWeights?1:Math.max(0,Number(option.weight)||0);
  let cursor=0;
  const palette=["#38264a","#6d5026","#294050","#542934","#32513e","#614c78","#7a3d3a","#3f5570"];
  const shortLabel=(label)=>{
    const words=label.trim().split(/\s+/);
    if(enabled.length>=25)return words.length>1?words.map(word=>word[0]).join("").slice(0,3):label.slice(0,2);
    if(enabled.length>=15)return words.length>1?words.map(word=>word[0]).join("").slice(0,4):label.slice(0,4);
    return label.length>11?`${label.slice(0,9)}…`:label;
  };
  const segments=enabled.map((option,index)=>{
    const weight=weightFor(option);
    const angle=360*weight/total;
    const start=cursor;cursor+=angle;
    const mid=start+angle/2;
    const rad=mid*Math.PI/180;
    const tx=Math.cos(rad)*132;
    const ty=Math.sin(rad)*132;
    const long=angle>=180;
    const x1=240+180*Math.cos(start*Math.PI/180);
    const y1=240+180*Math.sin(start*Math.PI/180);
    const x2=240+180*Math.cos((start+angle)*Math.PI/180);
    const y2=240+180*Math.sin((start+angle)*Math.PI/180);
    return { option,index,start,angle,mid,path:`M240 240 L${x1} ${y1} A180 180 0 ${long?1:0} 1 ${x2} ${y2} Z`,tx,ty };
  });
  useEffect(()=>{if(optionsListRef.current)optionsListRef.current.scrollTop=0},[name,options]);
  useEffect(()=>()=>window.clearTimeout(scrollIdleTimerRef.current),[]);
  function handleOptionsScroll(){
    setIsScrollingOptions(true);
    window.clearTimeout(scrollIdleTimerRef.current);
    scrollIdleTimerRef.current=window.setTimeout(()=>setIsScrollingOptions(false),180);
  }
  useEffect(()=>{
    const list=optionsListRef.current;
    const item=list?.querySelector(".selected-option");
    if(!list||!item)return;
    const listRect=list.getBoundingClientRect();
    const itemRect=item.getBoundingClientRect();
    let scrollTop=list.scrollTop;
    if(itemRect.top<listRect.top)scrollTop+=itemRect.top-listRect.top-4;
    else if(itemRect.bottom>listRect.bottom)scrollTop+=itemRect.bottom-listRect.bottom+4;
    if(scrollTop!==list.scrollTop)list.scrollTo({top:scrollTop,behavior:prefersReducedMotion?"auto":"smooth"});
  },[selectedName,prefersReducedMotion]);
  return <div className="wheel-visual"><div className="wheel-heading"><h2 id="active-wheel-heading">{name}</h2><small aria-live="polite">{enabled.length} options</small></div><div className={`wheel${busy?" is-spinning":""}`} role="group" aria-label={`${name} wheel. Use the Spin button to start.`} aria-describedby="wheel-instructions" aria-busy={busy}><div className="pointer" aria-hidden="true"/><svg className="wheel-segments-svg" viewBox="0 0 480 480" style={{transform:`rotate(${rotation}deg)`,transitionDuration:`${prefersReducedMotion?1:animationDuration}ms`}} role="img" aria-label={`${name} wheel with ${enabled.length} options`}>
    {segments.map((segment,index)=><g className={selectedName===segment.option.name?"wheel-segment-winner":undefined} key={segment.option.id||segment.option.name||index}><title>{segment.option.name}</title><path d={segment.path} fill={palette[index%palette.length]} stroke="rgba(218,188,124,.55)" strokeWidth="1.5"/><text className={`wheel-segment-label${selectedName===segment.option.name?" winner-label":""}`} x={240+segment.tx} y={240+segment.ty} fill={selectedName===segment.option.name?"#fff5c7":"#f2e9cf"} fontSize={enabled.length>24?9:enabled.length>16?10:enabled.length>10?11:13} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${segment.mid+90} ${240+segment.tx} ${240+segment.ty})`}>{shortLabel(segment.option.name)}</text></g>)}
  </svg><button className="wheel-center" type="button" onClick={()=>onSpin()} disabled={disabled} aria-label={busy?`${name} wheel is spinning`:disabled?`${name} wheel generation is complete`:`Spin ${name} wheel`}>{busy?"...":"SPIN"}</button></div><p className="wheel-hint" id="wheel-instructions">Use the Spin button to play. Scroll the option list to browse; the selected result will scroll into view.</p><section className="wheel-legend" aria-labelledby="wheel-options-heading"><h3 id="wheel-options-heading">Wheel options</h3>{probabilityNotice&&<p className="racial-influence" role="status">{probabilityNotice}</p>}<ol ref={optionsListRef} onScroll={handleOptionsScroll} className={`wheel-option-list${isScrollingOptions?" is-scrolling":""}`} aria-label={`${name} options`} tabIndex={0}>{enabled.map((option,index)=><motion.li className={selectedName===option.name?"selected-option":""} key={option.id||option.name} initial={prefersReducedMotion?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={prefersReducedMotion?{duration:0}:{delay:Math.min(index*.014,.28),duration:.24}}><i aria-hidden="true">{String(index+1).padStart(2,"0")}</i><span className="wheel-option-name">{option.name}</span></motion.li>)}</ol></section></div>;
}

function Create() {
  const navigate=useNavigate();
  const prefersReducedMotion=useReducedMotion();
  const [form,setForm]=useState({characterName:"",creatorName:"",mode:"standard",bonusWheels:true,randomName:true});
  const [session,setSession]=useState(null);const [spin,setSpin]=useState(null);const [winnerName,setWinnerName]=useState(null);const [rotation,setRotation]=useState(0);const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [saved,setSaved]=useState(false);
  const [duration,setDuration]=useState(5000);
  const [muted,setMuted]=useState(false);
  const [wheelOptions,setWheelOptions]=useState([]);
  const [probabilityNotice,setProbabilityNotice]=useState("");
  const [currentWheelName,setCurrentWheelName]=useState("Race");
  const audioContextRef=React.useRef(null);
  const [liveProfile,setLiveProfile]=useState({
    name:"",creatorName:"",race:"Not Generated",subrace:"Not Generated",alignment:"Not Generated",size:"Not Generated",
    strength:"Not Generated",speed:"Not Generated",durability:"Not Generated",iq:"Not Generated",fighting:"Not Generated",
    weapon:"Not Generated",weaponMastery:"Not Generated",weaponEnchantment:"None",
    archetype:"Not Generated",archetypeSubtype:"Not Generated",powers:[],powerMastery:[],specialAbilities:[],
    weakness:"Not Generated",chaosForce:"Not Generated",apexForce:"Not Generated"
  });

  function playTick() {
    if(muted) return;
    try {
      const AudioContext=window.AudioContext||window.webkitAudioContext;
      if(!audioContextRef.current) audioContextRef.current=new AudioContext();
      const ctx=audioContextRef.current;
      const oscillator=ctx.createOscillator();
      const gain=ctx.createGain();
      oscillator.type="triangle"; oscillator.frequency.value=180;
      gain.gain.setValueAtTime(.025,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.035);
      oscillator.connect(gain);gain.connect(ctx.destination);
      oscillator.start();oscillator.stop(ctx.currentTime+.035);
    } catch {}
  }
  function updateLiveProfile(wheelId,result) {
    setLiveProfile(previous=>{
      const next={...previous};
      if(wheelId==="race"){next.race=result;next.subrace="Not Generated"}
      if(wheelId==="alignment")next.alignment=result;
      if(wheelId==="size")next.size=result;
      if(wheelId==="strength")next.strength=result;
      if(wheelId==="speed")next.speed=result;
      if(wheelId==="durability")next.durability=result;
      if(wheelId==="iq")next.iq=result;
      if(wheelId==="fighting")next.fighting=result;
      if(wheelId==="weapon")next.weapon=result;
      if(wheelId==="weaponMastery")next.weaponMastery=result;
      if(wheelId==="weaponEnchantment")next.weaponEnchantment=result;
      if(wheelId==="archetype"){next.archetype=result;next.archetypeSubtype="Not Generated"}
      if(wheelId==="extraPower")next.powers=[...previous.powers.filter(power=>power!==result),result];
      if(wheelId==="powerMastery")next.powerMastery=[...previous.powerMastery.filter(mastery=>mastery!==result),result];
      if(wheelId==="weakness")next.weakness=result;
      if(wheelId==="chaosForce")next.chaosForce=result;
      if(wheelId==="apexForce")next.apexForce=result;
      if(["elfType","elementType","devilEmotion","vampireType","werewolfType","dragonType"].includes(wheelId))next.subrace=result;
      if(["mageRank","ninjaRank","gladiatorType","weaverType","royalty","god","mount","armor"].includes(wheelId))next.archetypeSubtype=result;
      if(["holyPower","cursedPower","mutation","lichPower","stealthSkill","blessing","trick","primordial","champion"].includes(wheelId))next.specialAbilities=[...previous.specialAbilities.filter(value=>value!==result),result];
      return next;
    });
  }
  async function begin(){
    setBusy(true);setMessage("");
    try{
      const created=await api("/sessions",{method:"POST",body:JSON.stringify(form)});
      setSession(created);
      setLiveProfile(previous=>({...previous,name:created.characterName,creatorName:created.creatorName||"None"}));
      const preview=await api(`/sessions/${created._id}/next-wheel`);
      if(!preview)throw new Error("No available wheel was found for this session");
      setCurrentWheelName(preview.name);
      setWheelOptions(preview.options||[]);
      setProbabilityNotice(preview.racialInfluence?.message||"");
    }catch(error){setMessage(error.message)}finally{setBusy(false)}
  }
  async function spinOnce(){
    if(!session||busy||session.status==="completed")return;
    setWinnerName(null);setBusy(true);setMessage("");
    try{
      const response=await api(`/sessions/${session._id}/spin`,{method:"POST"});
      const result=response.result;
      if(!result){setSession(response.session);setWheelOptions([]);setProbabilityNotice("");return}
      const options=result.wheelConfigurationSnapshot?.options||result.wheel?.options?.filter(option=>option.enabled!==false)||[];
      setWheelOptions(options);
      setCurrentWheelName(result.wheel?.name||"Wheel");
      setProbabilityNotice(result.racialInfluence?.message||"");
      const finalAngle=result.finalRotationAngle??0;
      setRotation(value=>value+4*360+(finalAngle-(value%360)));
      const previewPromise=response.session.status==="completed"
        ?Promise.resolve(null)
        :api(`/sessions/${session._id}/next-wheel`);
      playTick();
      const spinDuration=prefersReducedMotion?1:duration;
      const tickCount=Math.max(4,Math.min(18,spinDuration/250));
      for(let index=0;index<tickCount;index++){
        await new Promise(resolve=>setTimeout(resolve,spinDuration/tickCount));
        playTick();
      }
      await new Promise(resolve=>setTimeout(resolve,Math.max(0,spinDuration-tickCount*(spinDuration/tickCount))));
      setSpin(result);
      setWinnerName(result.selected?.name||null);
      updateLiveProfile(result.next?.wheelId||result.wheel?.wheelId,result.selected?.name);
      setSession(response.session);
      const preview=await previewPromise;
      if(preview){
        if(!prefersReducedMotion)await new Promise(resolve=>setTimeout(resolve,900));
        setWheelOptions(preview.options||[]);
        setCurrentWheelName(preview.name);
        setProbabilityNotice(preview.racialInfluence?.message||"");
        setWinnerName(null);
      }
    }catch(error){setMessage(error.message)}finally{setBusy(false)}
  }
  async function autoSpin(){
    if(!session||busy)return;
    setWinnerName(null);setBusy(true);setMessage("");
    try{
      const completed=await api(`/sessions/${session._id}/auto-spin`,{method:"POST"});
      setSession(completed);
      const last=completed.completedSpins.at(-1);
      if(last){
        setSpin({wheel:{name:last.name,wheelId:last.wheelId},selected:{name:last.result}});
        for(const spin of completed.completedSpins)updateLiveProfile(spin.wheelId,spin.result);
        if(last.probabilityDistribution){
          setWheelOptions(last.probabilityDistribution);
          setCurrentWheelName(last.name);
          setProbabilityNotice(last.racialInfluence?.message||"");
        }else{
          const final=await api(`/wheels/${last.wheelId}`);
          if(final){setWheelOptions(final.options||[]);setCurrentWheelName(final.name||last.name)}
          setProbabilityNotice("");
        }
        setWinnerName(last.result);
      }
    }catch(error){setMessage(error.message)}finally{setBusy(false)}
  }
  async function save(){if(!session||busy||saved)return;setBusy(true);setMessage("");try{const character=await api("/characters",{method:"POST",body:JSON.stringify({sessionId:session._id})});setSaved(true);navigate(`/character/${character._id}`)}catch(error){setMessage(error.message)}finally{setBusy(false)}}
  if(!session)return <div className="create-page"><motion.header className="generator-intro" initial={prefersReducedMotion?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:prefersReducedMotion?0:.35}}><span className="eyebrow">Character Genesis</span><h1>Define the soul</h1><p>Choose your generation settings, then let the wheels shape a new legend.</p></motion.header><form className="generator-setup" aria-labelledby="setup-heading" onSubmit={event=>{event.preventDefault();begin()}}><h2 id="setup-heading">Generation settings</h2><div className="form-grid">
    <label className="field">Character name<input value={form.characterName} placeholder="Leave blank for a fate-chosen name" onChange={e=>setForm({...form,characterName:e.target.value})}/></label>
    <label className="field">Creator name (optional)<input value={form.creatorName} onChange={e=>setForm({...form,creatorName:e.target.value})}/></label>
    <label className="field">Naming method<select value={form.randomName?"random":"custom"} onChange={e=>setForm({...form,randomName:e.target.value==="random"})}><option value="random">Random name</option><option value="custom">Custom name</option></select></label>
    <label className="field">Spin mode<select value={form.mode} onChange={e=>setForm({...form,mode:e.target.value})}><option value="standard">Standard</option><option value="advanced">Advanced</option></select></label>
    <label className="field">Bonus wheels<select value={String(form.bonusWheels)} onChange={e=>setForm({...form,bonusWheels:e.target.value==="true"})}><option value="true">Enabled</option><option value="false">Disabled</option></select></label>
  </div>{message&&<p className="error-message" role="alert">{message}</p>}<button className="primary setup-submit" type="submit" disabled={busy} aria-busy={busy}>{busy?"CREATING...":"BEGIN GENERATION"}</button></form></div>;
  const completed=session.completedSpins||[];
  const categoryGroups=[
    ["Identity",["race","alignment","size"]],
    ["Physical",["strength","speed","durability"]],
    ["Mental",["iq","fighting"]],
    ["Combat",["weapon","weaponMastery","weaponEnchantment"]],
    ["Archetype",["archetype"]],
    ["Powers",["extraPower","powerMastery"]],
    ["Special",["weakness","chaosForce","apexForce"]]
  ];
  const completedIds=new Set(completed.map(item=>item.wheelId));
  const progress=Math.min(100,Math.round((completedIds.size/17)*100));
  return <div className="create-page"><motion.header className="generator-intro" initial={prefersReducedMotion?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:prefersReducedMotion?0:.35}}><span className="eyebrow">Character Genesis · {session.status==="completed"?"Complete":"In progress"}</span><h1>{session.status==="completed"?"Your legend is complete":"Forge your character"}</h1><p>Spin each wheel to reveal a new attribute. Your character takes shape as you go.</p></motion.header><div className="generator-layout"><div className="category-progress" role="list" aria-label="Progress by character category">{categoryGroups.map(([title,ids])=>{const done=ids.filter(id=>completedIds.has(id)).length;return <div className={`category-chip ${done===ids.length?"complete":done?"partial":""}`} role="listitem" aria-label={`${title}: ${done} of ${ids.length} generated`} key={title}><span>{title}</span><small>{done}/{ids.length}</small></div>})}</div><div className="generation-progress" role="progressbar" aria-label="Character generation progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-valuetext={`${completedIds.size} of 17 spins completed`}><span style={{width:`${progress}%`}}/></div>
  <div className="generator"><div className="wheel-card"><WheelVisual options={wheelOptions} rotation={rotation} name={currentWheelName||spin?.wheel?.name||"Race"} busy={busy} disabled={busy||session.status==="completed"} onSpin={spinOnce} selectedName={winnerName} animationDuration={duration} probabilityNotice={probabilityNotice}/></div>
    <section className="spin-panel" aria-labelledby="spin-panel-heading"><div className={`spin-status${busy?" is-busy":session.status==="completed"?" is-complete":""}`} role="status" aria-live="polite" aria-atomic="true"><span className="status-dot" aria-hidden="true"/>{busy?"Currently spinning":session.status==="completed"?"All spins completed":"Ready to spin"} · Spin {completed.length+1}</div><h2 id="spin-panel-heading">{spin?.wheel?.name||"Awaiting fate"}</h2>
      {session.pendingWheels?.length>0&&<div className="pending-wheels"><strong>Up next</strong><ul aria-label="Upcoming wheels">{session.pendingWheels.slice(0,3).map(x=><li key={x.wheelId}>{x.wheelId}</li>)}</ul></div>}
      <motion.div className="result" key={spin?.selected?.name} initial={prefersReducedMotion?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:prefersReducedMotion?0:.3}} aria-live="polite" aria-atomic="true"><span className="eyebrow">Latest result</span><strong className="result-name">{spin?.selected?.name||"Spin the wheel"}</strong><small>{spin?.selected?.description||"Your next attribute will be revealed here."}</small></motion.div>
      <div className="history" role="list" aria-label="Recent spin results">{completed.slice(-8).map((x,i)=><span className="history-chip" role="listitem" key={`${x.wheelId}-${i}`}>{x.name}: {x.result}</span>)}</div>
      <div className="spin-actions"><button className="primary" onClick={spinOnce} disabled={busy||session.status==="completed"}>{busy?"SPINNING":"SPIN ONE WHEEL"}</button><button className="secondary" onClick={autoSpin} disabled={busy||session.status==="completed"}>AUTO SPIN</button>{session.status==="completed"&&<button className="secondary" onClick={save} disabled={busy||saved}>{saved?"SAVED":busy?"SAVING":"SAVE CHARACTER"}</button>}</div>
      <div className="spin-settings"><label className="field duration-field">Spin duration<select value={duration} onChange={e=>setDuration(Number(e.target.value))}><option value={5000}>Normal · 5 sec</option><option value={2500}>Quick · 2.5 sec</option><option value={1}>Skip animation</option></select></label><button className="secondary sound-toggle" aria-pressed={!muted} onClick={()=>setMuted(v=>!v)}>{muted?"SOUND OFF":"SOUND ON"}</button></div>
      {message&&<p className="error-message" role="alert">{message}</p>}
    </section></div>
    <aside className="live-profile" aria-labelledby="live-profile-label live-profile-heading"><div className="live-profile-head"><div><span className="eyebrow" id="live-profile-label">Live Character</span><h2 id="live-profile-heading">{liveProfile.name||"Unnamed Wanderer"}</h2></div><small>{completed.length} results</small></div>
      <div className="live-profile-grid">
        {[["Creator",liveProfile.creatorName],["Race",liveProfile.race],["Race Subtype",liveProfile.subrace],["Alignment",liveProfile.alignment],["Size",liveProfile.size],
          ["Strength",liveProfile.strength],["Speed",liveProfile.speed],["Durability",liveProfile.durability],["IQ",liveProfile.iq],["Fighting Capability",liveProfile.fighting],
          ["Weapon",liveProfile.weapon],["Weapon Mastery",liveProfile.weaponMastery],["Weapon Enchantment",liveProfile.weaponEnchantment],
          ["Archetype",liveProfile.archetype],["Archetype Subtype",liveProfile.archetypeSubtype],
          ["Extra Powers",liveProfile.powers.length?liveProfile.powers.join(", "):"Not Generated"],["Power Mastery",liveProfile.powerMastery.length?liveProfile.powerMastery.join(", "):"Not Generated"],
          ["Special Abilities",liveProfile.specialAbilities.length?liveProfile.specialAbilities.join(", "):"None"],["Weakness",liveProfile.weakness],
          ["Chaos Force",liveProfile.chaosForce],["Apex Force",liveProfile.apexForce]].map(([label,value])=><motion.div className="live-stat" layout key={label} initial={prefersReducedMotion?false:{opacity:.5}} animate={{opacity:1}} transition={{duration:prefersReducedMotion?0:.25}}><span>{label}</span><motion.strong key={`${label}-${value}`} initial={prefersReducedMotion?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:prefersReducedMotion?0:.22}}>{value||"Not Applicable"}</motion.strong></motion.div>)}
      </div>
    </aside>
    {session.status==="completed"&&<motion.section className="final-reveal" aria-labelledby="final-reveal-heading" initial={prefersReducedMotion?false:{opacity:0,y:18,scale:.98}} animate={{opacity:1,y:0,scale:1}} transition={{duration:prefersReducedMotion?0:.4}}><div className="final-avatar" aria-hidden="true">{(liveProfile.name||"U").charAt(0)}</div><div><span className="eyebrow">Character reveal complete</span><h2 id="final-reveal-heading">{liveProfile.name||"Unnamed Wanderer"}</h2><p>{liveProfile.race} · {liveProfile.archetype} · {liveProfile.weapon} · {liveProfile.apexForce}</p><div className="reveal-actions"><button className="primary" onClick={save} disabled={busy||saved}>{saved?"Character saved":"Save Character"}</button><button className="secondary" onClick={()=>navigate("/create")}>Generate Another</button>{saved&&<button className="secondary" onClick={()=>navigate("/collection")}>View Full Profile</button>}<button className="secondary" onClick={()=>window.scrollTo({top:0,behavior:"smooth"})}>Replay Generation</button></div></div></motion.section>}
  </div></div>;
}

function Collection() {
  const [characters,setCharacters]=useState([]);const [query,setQuery]=useState("");const [race,setRace]=useState("");const [rarity,setRarity]=useState("");const [sort,setSort]=useState("newest");
  useEffect(()=>{
    let active=true;
    api("/characters").then(data=>{if(active)setCharacters(data)}).catch(()=>{});
    return()=>{active=false};
  },[]);
  const visible=characters
    .filter(x=>(!query||x.name.toLowerCase().includes(query.toLowerCase()))&&(!race||x.profile?.race===race)&&(!rarity||x.rarity===rarity));
  async function duplicate(character){const copy=await api(`/characters/${character._id}/duplicate`,{method:"POST"});setCharacters(items=>[copy,...items])}
  function exportCharacter(character){const blob=new Blob([JSON.stringify(character,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=`${character.name.replace(/[^a-z0-9]+/gi,"-").toLowerCase()}-${character.uniqueCardId||"character"}.json`;link.click();URL.revokeObjectURL(url)}
  async function downloadCard(character){
    const canvas=document.createElement("canvas");canvas.width=900;canvas.height=520;
    const ctx=canvas.getContext("2d");const gradient=ctx.createLinearGradient(0,0,900,520);gradient.addColorStop(0,"#17141d");gradient.addColorStop(1,"#38264a");ctx.fillStyle=gradient;ctx.fillRect(0,0,900,520);
    ctx.strokeStyle="#c5a45f";ctx.lineWidth=12;ctx.strokeRect(12,12,876,496);
    ctx.fillStyle="#f3df9e";ctx.font="bold 52px Georgia";ctx.fillText(character.name,55,100);
    ctx.font="26px Georgia";ctx.fillStyle="#ddd4bc";ctx.fillText(`${character.profile?.race||"Unknown"} · ${character.profile?.archetypes?.[0]||"Wanderer"}`,55,155);
    ctx.font="24px Arial";ctx.fillText(`Rarity: ${character.rarity||"Common"}`,55,220);ctx.fillText(`Power: ${character.powerScore||0} · ${character.powerTier||"Weak"}`,55,260);ctx.fillText(`Weapon: ${character.profile?.weapon||"Unarmed"}`,55,300);ctx.fillText(`Signature: ${character.profile?.powers?.[0]||"None"}`,55,340);ctx.fillStyle="#9d8a58";ctx.font="18px monospace";ctx.fillText(character.uniqueCardId||"WHEELBOUND",55,430);
    const link=document.createElement("a");link.href=canvas.toDataURL("image/png");link.download=`${character.name.replace(/[^a-z0-9]+/gi,"-").toLowerCase()}-card.png`;link.click();
  }
  async function shareCharacter(character){const url=`${window.location.origin}/character/${character._id}`;if(navigator.share){await navigator.share({title:character.name,text:`View ${character.name} on Wheelbound`,url})}else{await navigator.clipboard?.writeText(url);window.alert("Character share link copied")}}
  async function importCharacter(event){const file=event.target.files?.[0];if(!file)return;const imported=await api("/characters/import",{method:"POST",body:await file.text()});setCharacters(items=>[imported,...items]);event.target.value=""}
  const rarityRank={Common:1,Uncommon:2,Rare:3,Epic:4,Legendary:5,Mythical:6,Divine:7,Transcendent:8,Celestial:9,Absolute:10};
  const sorted=[...visible].sort((a,b)=>{
    if(sort==="power") return (b.powerScore||0)-(a.powerScore||0);
    if(sort==="oldest") return new Date(a.createdAt)-new Date(b.createdAt);
    if(sort==="name") return a.name.localeCompare(b.name);
    if(sort==="rarity") return (rarityRank[b.rarity]||0)-(rarityRank[a.rarity]||0);
    return new Date(b.createdAt)-new Date(a.createdAt);
  });
  return <div><div className="eyebrow">Archive</div><h2>Character Collection</h2><div className="toolbar"><input placeholder="Search characters" value={query} onChange={e=>setQuery(e.target.value)}/><select value={race} onChange={e=>setRace(e.target.value)}><option value="">All races</option>{[...new Set(characters.map(x=>x.profile?.race).filter(Boolean))].map(x=><option key={x}>{x}</option>)}</select><select value={rarity} onChange={e=>setRarity(e.target.value)}><option value="">All rarities</option>{["Common","Uncommon","Rare","Epic","Legendary","Mythical","Divine","Transcendent","Celestial","Absolute"].map(x=><option key={x}>{x}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="rarity">Highest rarity</option><option value="power">Highest power</option><option value="name">Alphabetical</option></select><label className="secondary">IMPORT JSON<input type="file" accept="application/json" onChange={importCharacter} hidden/></label></div>{sorted.length?<div className="grid-page">{sorted.map(x=><article className="card character-card" key={x._id}><a href={`/character/${x._id}`} style={{textDecoration:"none",color:"inherit"}}><span className="eyebrow">{x.profile?.race}</span><h3>{x.name}</h3><p className="card-rarity">{x.rarity||"Common"} · {x.powerTier||"Weak"} · {x.powerScore||0} power</p><p>{x.profile?.role||"Neutral"} · {x.profile?.weapon||"Unarmed"} · {x.profile?.powers?.[0]||"No signature power"}</p><small style={{color:"#817b8a"}}>{x.uniqueCardId||"Wheelbound Card"}</small></a><div style={{display:"flex",gap:6,marginTop:12,flexWrap:"wrap"}}><button className="secondary" onClick={()=>duplicate(x)}>DUPLICATE</button><button className="secondary" onClick={()=>exportCharacter(x)}>EXPORT</button><button className="secondary" onClick={()=>downloadCard(x)}>PNG</button><button className="secondary" onClick={()=>shareCharacter(x)}>SHARE</button></div></article>)}</div>:<div className="empty">{characters.length?"No characters match these filters.":"No characters have been forged yet."}</div>}</div>;
}

function CharacterPage() {
  const {id}=useParams();const navigate=useNavigate();const [character,setCharacter]=useState(null);
  const [tab,setTab]=useState("Overview");
  const [replayIndex,setReplayIndex]=useState(0);
  const [replayPlaying,setReplayPlaying]=useState(false);
  const [replaySpeed,setReplaySpeed]=useState(1);
  useEffect(()=>{
    let active=true;
    api(`/characters/${id}`).then(data=>{if(active)setCharacter(data)}).catch(()=>{if(active)navigate("/collection")});
    return()=>{active=false};
  },[id,navigate]);
  useEffect(()=>{
    if(!replayPlaying||replayIndex>=((character?.spinHistory||[]).length-1))return;
    const timer=setTimeout(()=>setReplayIndex(index=>Math.min((character?.spinHistory||[]).length-1,index+1)),1000/replaySpeed);
    return()=>clearTimeout(timer);
  },[replayPlaying,replayIndex,replaySpeed,character]);
  async function remove(){if(!window.confirm("Delete this character permanently?"))return;await api(`/characters/${id}`,{method:"DELETE"});navigate("/collection")}
  async function favorite(){const next=!character.favorite;await api(`/characters/${id}`,{method:"PUT",body:JSON.stringify({favorite:next})}).catch(async()=>{await api(`/characters/${id}/favorite`,{method:"POST",body:JSON.stringify({favorite:next})}).catch(()=>{})});setCharacter({...character,favorite:next})}
  if(!character)return null;const p=character.profile||{};
  const details=[["Race",p.race],["Role",p.role],["Height / Size",p.height],["Strength",p.strength],["Speed",p.speed],["Durability",p.durability],["IQ",p.iq],["Fighting",p.fighting],["Weapon",p.weapon],["Weapon Mastery",p.weaponMastery],["Enchantment",p.enchantments?.join(", ")||"None"],["Powers",p.powers?.join(", ")||"None"],["Weakness",p.weakness],["Chaos Force",p.chaosForce],["Apex Force",p.apexForce],["Mount",p.mount||"None"],["Armor",p.armor||"None"]];
  const history=character.spinHistory||[];
  return <div className="profile"><div className="profile-head"><div><div className="eyebrow">Character Sheet · {character.uniqueCardId||"Wheelbound Card"}</div><h1>{character.name}</h1><p style={{color:"#91899a"}}>{p.archetypes?.join(" / ")||"Wanderer"} · {character.rarity||"Common"} · {character.powerTier||"Weak"} · Created by {character.creatorName||"Unknown"}</p></div><div style={{display:"flex",gap:8}}><button className="secondary" onClick={favorite}>{character.favorite?"★ FAVORITE":"☆ FAVORITE"}</button><button className="danger" onClick={remove}><Trash2 size={16}/> Delete</button></div></div>
    <div className="tabs">{["Overview","Stats","Powers","Equipment","Rarity","Power Ranking","Spin History","Replay"].map(name=><button className={`tab ${tab===name?"active":""}`} key={name} onClick={()=>setTab(name)}>{name}</button>)}</div>
    {tab==="Overview"&&<div className="profile-grid">{details.map(([label,value])=><div className="detail" key={label}><span>{label}</span><strong>{value||"Unknown"}</strong></div>)}</div>}
    {tab==="Stats"&&<div className="profile-grid">{details.slice(3,8).map(([label,value])=><div className="detail" key={label}><span>{label}</span><strong>{value||"Unknown"}</strong></div>)}</div>}
    {tab==="Powers"&&<div className="profile-grid"><div className="detail"><span>Extra Powers</span><strong>{p.powers?.join(", ")||"None"}</strong></div><div className="detail"><span>Power Mastery</span><strong>{p.powerMastery?.join(", ")||"None"}</strong></div><div className="detail"><span>Weakness</span><strong>{p.weakness||"No Weakness"}</strong></div></div>}
    {tab==="Equipment"&&<div className="profile-grid">{details.slice(8,11).map(([label,value])=><div className="detail" key={label}><span>{label}</span><strong>{value||"None"}</strong></div>)}</div>}
    {tab==="Rarity"&&<div className="profile-grid"><div className="detail"><span>Rarity</span><strong className="card-rarity">{character.rarity||"Common"}</strong></div><div className="detail"><span>Rarity score</span><strong>{character.rarityScore||0} / 100</strong></div><div className="detail"><span>Apex Force</span><strong>{p.apexForce||"None"}</strong></div></div>}
    {tab==="Power Ranking"&&<div><div className="profile-grid"><div className="detail"><span>Power score</span><strong className="power-score">{character.powerScore||0} / 1000</strong></div><div className="detail"><span>Power tier</span><strong>{character.powerTier||"Weak"}</strong></div><div className="detail"><span>Weakness penalty</span><strong>{character.powerBreakdown?.weaknessPenalty||0}</strong></div></div><details style={{marginTop:18,color:"#aaa3b3"}}><summary>HOW THIS CHARACTER WAS RANKED</summary><pre style={{whiteSpace:"pre-wrap",color:"#d5cda8"}}>{JSON.stringify(character.powerBreakdown||{},null,2)}</pre></details></div>}
    {tab==="Spin History"&&<div className="timeline">{history.length?history.map((spin,index)=><div className="timeline-row" key={index}><strong>{String(spin.spinNumber||index+1).padStart(2,"0")}</strong><div><strong>{spin.name||spin.wheelId}</strong><small>{spin.spinType||"primary"}</small></div><div><strong>{spin.result}</strong>{spin.triggeredBy&&<small> · {spin.triggeredBy}</small>}</div></div>):<div className="empty">No saved spin history is available.</div>}</div>}
    {tab==="Replay"&&<div><div className="toolbar"><button className="secondary" disabled={replayIndex<=0} onClick={()=>setReplayIndex(v=>Math.max(0,v-1))}>Previous</button><button className="primary" onClick={()=>{if(!history.length)return;if(replayIndex>=history.length-1)setReplayIndex(0);setReplayPlaying(value=>!value)}}>{replayPlaying?"Pause":replayIndex>0?"Resume":"Play"}</button><button className="secondary" disabled={replayIndex>=history.length-1} onClick={()=>setReplayIndex(v=>Math.min(history.length-1,v+1))}>Next</button><button className="secondary" onClick={()=>{setReplayPlaying(false);setReplayIndex(0)}}>Restart replay</button><select value={replaySpeed} onChange={e=>setReplaySpeed(Number(e.target.value))}><option value={.5}>0.5x</option><option value={1}>1x</option><option value={2}>2x</option><option value={4}>4x</option></select></div>{history.length?<div className="timeline-row"><strong>{String(replayIndex+1).padStart(2,"0")}</strong><div><strong>{history[replayIndex]?.name||history[replayIndex]?.wheelId}</strong><small>{history[replayIndex]?.spinType||"primary"}</small></div><div><strong>{history[replayIndex]?.result}</strong><small> · saved probability: {(history[replayIndex]?.probability||0).toFixed(2)}%</small></div></div>:<div className="empty">Replay data is unavailable.</div>}</div>}
  </div>;
}

function Wheels(){
  const [wheels,setWheels]=useState([]);const [selected,setSelected]=useState(null);const [query,setQuery]=useState("");const [message,setMessage]=useState("");
  useEffect(()=>{
    let active=true;
    api("/wheels").then(data=>{if(active)setWheels(data)}).catch(()=>{});
    return()=>{active=false};
  },[]);
  async function save(){try{await api(`/wheels/${selected.wheelId}`,{method:"PUT",body:JSON.stringify(selected)});setWheels(await api("/wheels"));setMessage("Wheel saved")}catch(error){setMessage(error.message)}}
  async function reset(){if(!window.confirm("Reset all wheel changes to defaults?"))return;await api("/wheels/reset",{method:"POST"});setWheels(await api("/wheels"));setSelected(null);setMessage("All wheels reset")}
  function addOption(){setSelected({...selected,options:[...(selected.options||[]),{id:`option-custom-${Date.now()}`,name:"Custom Option",rarity:"Common",weight:10,enabled:true,description:"",effects:[],triggers:[]}]})}
  function removeOption(index){setSelected({...selected,options:selected.options.filter((_,optionIndex)=>optionIndex!==index)})}
  const visible=wheels.filter(wheel=>wheel.name.toLowerCase().includes(query.toLowerCase())||wheel.wheelId.toLowerCase().includes(query.toLowerCase()));
  return <div><div className="eyebrow">Rule Library</div><h2>Wheel Management</h2><div className="toolbar"><input placeholder="Search wheels" value={query} onChange={e=>setQuery(e.target.value)}/><button className="secondary" onClick={reset}>RESET DEFAULTS</button></div><div className="grid-page">{visible.map(w=><div className="card" key={w.wheelId} style={{cursor:"pointer"}} onClick={()=>setSelected(JSON.parse(JSON.stringify(w))) }><span className="eyebrow">{w.enabled?"Enabled":"Disabled"}</span><h3>{w.name}</h3><p>{w.description||"No description"} · {w.options?.length||0} options</p></div>)}</div>{selected&&<div className="profile" style={{marginTop:20}}><label className="field">Wheel name<input value={selected.name} onChange={e=>setSelected({...selected,name:e.target.value})}/></label><label className="field" style={{marginTop:12}}>Description<input value={selected.description||""} onChange={e=>setSelected({...selected,description:e.target.value})}/></label><div className="profile-grid">{selected.options?.map((o,i)=>{const total=(selected.options||[]).filter(option=>option.enabled!==false).reduce((sum,option)=>sum+Math.max(0,Number(option.weight)||0),0);const probability=total?100*Math.max(0,Number(o.weight)||0)/total:0;return <div className="detail" key={o.id||i}><label className="field">Name<input value={o.name||""} onChange={e=>{const options=[...selected.options];options[i]={...options[i],name:e.target.value};setSelected({...selected,options})}}/></label><label className="field" style={{marginTop:8}}>Weight<input type="number" min="0" value={o.weight||0} onChange={e=>{const options=[...selected.options];options[i]={...options[i],weight:Number(e.target.value)};setSelected({...selected,options})}}/></label><small style={{display:"block",margin:"8px 0",color:"#cbb77f"}}>{probability.toFixed(2)}% · {o.rarity||"Common"}</small><label className="field">Enabled<select value={String(o.enabled!==false)} onChange={e=>{const options=[...selected.options];options[i]={...options[i],enabled:e.target.value==="true"};setSelected({...selected,options})}}><option value="true">Enabled</option><option value="false">Disabled</option></select></label><button className="danger" style={{marginTop:10}} onClick={()=>removeOption(i)}>DELETE OPTION</button></div>})}</div><div style={{display:"flex",gap:10,marginTop:18}}><button className="secondary" onClick={addOption}>ADD OPTION</button><button className="primary" onClick={save}>SAVE WHEEL</button></div>{message&&<p className="error-message">{message}</p>}</div>}</div>;
}

function Compare(){
  const [characters,setCharacters]=useState([]);
  useEffect(()=>{
    let active=true;
    api("/characters").then(data=>{if(active)setCharacters(data)}).catch(()=>{});
    return()=>{active=false};
  },[]);
  const [a,setA]=useState("");const [b,setB]=useState("");const one=characters.find(x=>x._id===a);const two=characters.find(x=>x._id===b);
  const scale=["Feeble","Weak","Below Average","Average","Above Average","Strong","Durable","Peak Human","Skilled","Expert","Superhuman","Master","Grandmaster","Herculean","Monstrous","Godlike","Boundless"];
  function rankValue(value){const index=scale.indexOf(value);if(index>=0)return index;return ["Foolish","Animalistic","Rookie","Beginner","Novice","Amateur","Intermediate","Advanced","Legendary Fighter"].includes(value)?10:0}
  const fields=[["race","Race"],["role","Alignment"],["height","Size"],["strength","Strength"],["speed","Speed"],["durability","Durability"],["iq","IQ"],["fighting","Fighting Capability"],["weapon","Weapon"],["weaponMastery","Weapon Mastery"],["enchantments","Weapon Enchantment"],["powers","Extra Powers"],["powerMastery","Power Mastery"],["weakness","Weakness"],["chaosForce","Chaos Force"],["apexForce","Apex Force"]];
  function value(character,key){const result=character.profile?.[key];return Array.isArray(result)?result.join(", ")||(key==="enchantments"?"None":"None"):result||"Unknown"}
  const commonScaleCompare=["strength","speed","durability","iq","fighting","weaponMastery","chaosForce"];
  return <div><div className="eyebrow">Side by side</div><h2>Compare Characters</h2><div className="toolbar"><select value={a} onChange={e=>setA(e.target.value)}><option value="">First character</option>{characters.map(x=><option key={x._id} value={x._id}>{x.name}</option>)}</select><select value={b} onChange={e=>setB(e.target.value)}><option value="">Second character</option>{characters.map(x=><option key={x._id} value={x._id}>{x.name}</option>)}</select></div>{one&&two?<><div className="profile-grid">{fields.map(([key,label])=>{const left=value(one,key),right=value(two,key);const comparable=commonScaleCompare.includes(key);const leftRank=rankValue(left),rightRank=rankValue(right);return <div className="detail" key={key}><span>{label}</span><strong><span className={comparable&&leftRank>rightRank?"comparison-higher":""}>{left}</span><br/><small style={{color:"#817b8a"}}>vs</small><br/><span className={comparable&&rightRank>leftRank?"comparison-higher":""}>{right}</span></strong></div>})}<div className="detail"><span>Rarity</span><strong>{one.rarity||"Common"} / {two.rarity||"Common"}</strong></div><div className="detail"><span>Overall Power Ranking</span><strong>{one.powerScore||0} / {two.powerScore||0}</strong></div></div><div className="empty" style={{marginTop:18,padding:20}}>Comparison summary: {one.name} has {(one.powerScore||0)>= (two.powerScore||0)?`the same or higher configured power score`:`the lower configured power score`} than {two.name}. This is a fictional ranking, not an automatic fight winner.</div></>:<div className="empty">Select two characters to compare their attributes.</div>}</div>;
}
function Settings(){
  const [preferences,setPreferences]=useState(()=>{try{return JSON.parse(localStorage.getItem("wheelbound-settings"))||{animation:"Enhanced",sound:true,reducedMotion:false}}catch{return{animation:"Enhanced",sound:true,reducedMotion:false}}});
  function update(key,value){const next={...preferences,[key]:value};setPreferences(next);localStorage.setItem("wheelbound-settings",JSON.stringify(next));document.documentElement.dataset.reducedMotion=String(next.reducedMotion)}
  useEffect(()=>{document.documentElement.dataset.reducedMotion=String(preferences.reducedMotion)},[]);
  return <div><div className="eyebrow">Preferences</div><h2>Settings</h2><div className="card" style={{maxWidth:500}}><h3>Experience</h3><p>Configure animation, sound and motion preferences. Settings persist in this browser.</p><label className="field">Animation<select value={preferences.animation} onChange={e=>update("animation",e.target.value)}><option>Enhanced</option><option>Quick</option><option>Skip</option></select></label><label className="field" style={{marginTop:12}}>Sound<select value={String(preferences.sound)} onChange={e=>update("sound",e.target.value==="true")}><option value="true">Enabled</option><option value="false">Muted</option></select></label><label className="field" style={{marginTop:12}}>Reduced motion<select value={String(preferences.reducedMotion)} onChange={e=>update("reducedMotion",e.target.value==="true")}><option value="false">Off</option><option value="true">On</option></select></label></div></div>
}

export default function App(){return <Layout><Routes><Route path="/" element={<Home/>}/><Route path="/create" element={<Create/>}/><Route path="/collection" element={<Collection/>}/><Route path="/character/:id" element={<CharacterPage/>}/><Route path="/wheels" element={<Wheels/>}/><Route path="/compare" element={<Compare/>}/><Route path="/settings" element={<Settings/>}/></Routes></Layout>}
