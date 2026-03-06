import { useState, useRef, useEffect, useCallback } from "react";

const THEMES = {
  aesthetic: { id:"aesthetic",name:"אסתטי יאור",desc:"שמנת · ירוק זית · פסטל",accent:"#6B7C45",accent2:"#A8B87A",bg:"#F7F4EE",card:"#FEFCF8",border:"#E0D9C8",text:"#000000",text2:"#3D3B2F",text3:"#9A9278",grad:"linear-gradient(135deg,#6B7C45 0%,#9AAD6A 60%,#C4D4A0 100%)",headerBg:"linear-gradient(135deg,#6B7C45 0%,#8A9E60 100%)",swatches:["#6B7C45","#A8B87A","#D4E0B8","#F7F4EE","#E8E2D4"],font:"Georgia,'Times New Roman',serif" },
  tech:      { id:"tech",name:"טכנולוגי",desc:"כהה · כחול · נקי",accent:"#0EA5E9",accent2:"#38BDF8",bg:"#0F172A",card:"#1E293B",border:"#334155",text:"#000000",text2:"#CBD5E1",text3:"#64748B",grad:"linear-gradient(135deg,#0EA5E9 0%,#0284C7 60%,#0369A1 100%)",headerBg:"linear-gradient(135deg,#0F172A 0%,#1E293B 100%)",swatches:["#0EA5E9","#38BDF8","#1E293B","#0F172A","#334155"],font:"'Courier New',Consolas,monospace" },
  innovative:{ id:"innovative",name:"חדשני",desc:"אפור · כתום · מודרני",accent:"#F97316",accent2:"#FB923C",bg:"#F4F4F5",card:"#FFFFFF",border:"#E4E4E7",text:"#000000",text2:"#3F3F46",text3:"#A1A1AA",grad:"linear-gradient(135deg,#F97316 0%,#EA580C 60%,#C2410C 100%)",headerBg:"linear-gradient(135deg,#1C1C1E 0%,#3F3F46 100%)",swatches:["#F97316","#FB923C","#1C1C1E","#71717A","#E4E4E7"],font:"'Trebuchet MS','Segoe UI',sans-serif" },
};
const PRIORITIES=[{level:1,label:"דחוף",color:"#E53E3E",bg:"rgba(229,62,62,0.09)",dot:"#FC8181"},{level:2,label:"חשוב",color:"#DD6B20",bg:"rgba(221,107,32,0.09)",dot:"#F6AD55"},{level:3,label:"סובל דיחוי",color:"#2B6CB0",bg:"rgba(43,108,176,0.09)",dot:"#63B3ED"},{level:4,label:"נמוך",color:"#276749",bg:"rgba(39,103,73,0.09)",dot:"#68D391"},{level:5,label:"ללא עדיפות",color:"#718096",bg:"rgba(113,128,150,0.09)",dot:"#CBD5E0"}];
const HABIT_COLORS=["#E53E3E","#DD6B20","#D69E2E","#38A169","#3182CE","#805AD5","#D53F8C","#2D3748"];
const HABIT_ICONS=["💪","🏃","📚","🧘","💧","🥗","😴","✍️","🎯","🎨","🎸","🌿","🏋️","🧠","❤️","⭐"];
const DAYS_HE=["א","ב","ג","ד","ה","ו","ש"];
const DAYS_FULL=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
const DEFAULT_LABELS=[{id:"work",name:"עבודה",color:"#6C63FF"},{id:"personal",name:"אישי",color:"#48BB78"},{id:"urgent",name:"דחוף",color:"#E53E3E"},{id:"health",name:"בריאות",color:"#38B2AC"},{id:"shopping",name:"קניות",color:"#ED8936"}];
const DEFAULT_PROJECTS=[{id:"inbox",name:"Inbox",color:"#6C63FF",icon:"📥"},{id:"personal",name:"אישי",color:"#48BB78",icon:"🏠"},{id:"work",name:"עבודה",color:"#E53E3E",icon:"💼"}];
const PRO_CODE="ים'צשמטאןצקדגןג'ק'ןמשמגךםדקןשצצקזשצקמאםןאשצשרזםעןםאצקיןרשאםהשנרןששגצקשהקקדרןצישיםגקדיןקםישךובהשרשזדיקיקאןצשדישגמקאשד";
const TODAY=new Date().toISOString().split("T")[0];
const TODAYdow=new Date().getDay();
function fmtDate(d){if(!d)return"";if(d===TODAY)return"היום";const dt=new Date(d),diff=Math.ceil((dt-new Date())/86400000);if(diff===1)return"מחר";if(diff<0)return`עבר ${Math.abs(diff)}ד`;return dt.toLocaleDateString("he-IL",{day:"numeric",month:"short"});}
function dateClr(d,T){if(!d)return T.text3;if(d<TODAY)return"#E53E3E";if(d===TODAY)return"#48BB78";return T.text3;}
function last7(){const d=[];for(let i=6;i>=0;i--){const dt=new Date();dt.setDate(dt.getDate()-i);d.push(dt.toISOString().split("T")[0]);}return d;}
const css=`@import url('https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700;800;900&display=swap');*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:rgba(128,128,128,0.22);border-radius:4px;}@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}@keyframes slideIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}@keyframes pop{0%{transform:scale(0.6);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes sparkle{0%{transform:scale(0) rotate(0deg);opacity:1}100%{transform:scale(2) rotate(180deg);opacity:0}}.fu{animation:fadeUp .3s ease both}.fi{animation:fadeIn .2s ease both}.su{animation:slideUp .3s cubic-bezier(.32,.72,0,1) both}.si{animation:slideIn .28s cubic-bezier(.32,.72,0,1) both}.sh{animation:shake .4s ease}.pop{animation:pop .35s cubic-bezier(.175,.885,.32,1.275) both}`;

export default function App(){
  const[screen,setScreen]=useState("theme");
  const[themeId,setThemeId]=useState("innovative");
  const[user,setUser]=useState(null);
  const[tasks,setTasks]=useState([]);
  const[projects,setProjects]=useState(DEFAULT_PROJECTS);
  const[labels,setLabels]=useState(DEFAULT_LABELS);
  const[habits,setHabits]=useState([]);
  const[taskView,setTaskView]=useState("myday");
  const[mainTab,setMainTab]=useState("tasks");
  const[sidebar,setSidebar]=useState(false);
  const[addTaskOpen,setAddTaskOpen]=useState(false);
  const[addHabitOpen,setAddHabitOpen]=useState(false);
  const[editTask,setEditTask]=useState(null);
  const[editHabit,setEditHabit]=useState(null);
  const[detailTask,setDetailTask]=useState(null);
  const[labelMgr,setLabelMgr]=useState(false);
  const[projMgr,setProjMgr]=useState(false);
  const[profileOpen,setProfileOpen]=useState(false);
  const[widgetOpen,setWidgetOpen]=useState(false);
  const[searchOpen,setSearchOpen]=useState(false);
  const[search,setSearch]=useState("");
  const[streak,setStreak]=useState({count:0,lastDay:""});
  const[confettiId,setConfettiId]=useState(null);
  const T=THEMES[themeId]||THEMES.innovative;

  const bumpStreak=useCallback(()=>{
    setStreak(prev=>{
      const today=new Date().toDateString();
      if(prev.lastDay===today)return prev;
      const y=new Date();y.setDate(y.getDate()-1);
      return{count:prev.lastDay===y.toDateString()?prev.count+1:1,lastDay:today};
    });
  },[]);

  const addTask=(t)=>{setTasks(p=>[...p,{...t,id:Date.now(),done:false,steps:[],important:false,myDay:false}]);bumpStreak();if(t.projectId&&!["myday","important","planned","all"].includes(taskView))setTaskView("project:"+t.projectId);};
  const updTask=(id,c)=>setTasks(p=>p.map(t=>t.id===id?{...t,...c}:t));
  const delTask=(id)=>{setTasks(p=>p.filter(t=>t.id!==id));if(detailTask?.id===id)setDetailTask(null);};
  const togDone=(id)=>{updTask(id,{done:!tasks.find(t=>t.id===id)?.done});bumpStreak();};
  const togImportant=(id)=>updTask(id,{important:!tasks.find(t=>t.id===id)?.important});
  const togMyDay=(id)=>updTask(id,{myDay:!tasks.find(t=>t.id===id)?.myDay});

  const addHabit=(h)=>setHabits(p=>[...p,{...h,id:Date.now(),completions:{},streak:0}]);
  const updHabit=(id,c)=>setHabits(p=>p.map(h=>h.id===id?{...h,...c}:h));
  const delHabit=(id)=>setHabits(p=>p.filter(h=>h.id!==id));
  const toggleHabit=(id)=>{
    setHabits(p=>p.map(h=>{
      if(h.id!==id)return h;
      const comps={...h.completions};
      if(comps[TODAY]){delete comps[TODAY];}
      else{comps[TODAY]=true;setConfettiId(id);setTimeout(()=>setConfettiId(null),700);bumpStreak();}
      let s=0;const d=new Date();
      while(true){const k=d.toISOString().split("T")[0];if(comps[k]){s++;d.setDate(d.getDate()-1);}else break;}
      return{...h,completions:comps,streak:s};
    }));
  };

  const todayCount=tasks.filter(t=>t.dueDate===TODAY&&!t.done).length;
  const importantCount=tasks.filter(t=>t.important&&!t.done).length;
  const inboxCount=tasks.filter(t=>t.projectId==="inbox"&&!t.done).length;
  const myDayCount=tasks.filter(t=>t.myDay&&!t.done).length;
  const plannedCount=tasks.filter(t=>t.dueDate&&!t.done).length;
  const habitsToday=habits.filter(h=>h.activeDays?.includes(TODAYdow));
  const habitsDoneToday=habitsToday.filter(h=>!!h.completions?.[TODAY]).length;

  function getViewTasks(){
    let b=tasks;
    if(search)return b.filter(t=>t.text.toLowerCase().includes(search.toLowerCase()));
    if(taskView==="myday")return b.filter(t=>t.myDay);
    if(taskView==="important")return b.filter(t=>t.important);
    if(taskView==="planned")return b.filter(t=>t.dueDate);
    if(taskView==="inbox")return b.filter(t=>t.projectId==="inbox");
    if(taskView==="all")return b;
    if(taskView.startsWith("project:"))return b.filter(t=>t.projectId===taskView.slice(8));
    if(taskView.startsWith("label:"))return b.filter(t=>t.labels?.includes(taskView.slice(6)));
    return b;
  }
  function viewMeta(){
    if(search)return{icon:"🔍",title:'"'+search+'"'};
    const map={myday:{icon:"☀️",title:"היום שלי"},important:{icon:"⭐",title:"חשוב"},planned:{icon:"📅",title:"מתוכנן"},inbox:{icon:"📥",title:"Inbox"},all:{icon:"✅",title:"הכל"}};
    if(map[taskView])return map[taskView];
    if(taskView.startsWith("project:")){const p=projects.find(p=>p.id===taskView.slice(8));return p?{icon:p.icon,title:p.name}:{icon:"📁",title:"פרויקט"};}
    if(taskView.startsWith("label:")){const l=labels.find(l=>l.id===taskView.slice(6));return l?{icon:"🏷️",title:l.name}:{icon:"🏷️",title:"תגית"};}
    return{icon:"📋",title:"משימות"};
  }

  const logout=()=>{setUser(null);setTasks([]);setHabits([]);setStreak({count:0,lastDay:""});setScreen("theme");setTaskView("myday");};
  const vt=getViewTasks();
  const pending=vt.filter(t=>!t.done).sort((a,b)=>a.priority-b.priority);
  const done=vt.filter(t=>t.done);
  const meta=viewMeta();

  if(screen==="theme")return <><style>{css}</style><ThemeSelector onSelect={id=>{setThemeId(id);setScreen("login");}}/></>;
  if(screen==="login")return <><style>{css}</style><LoginScreen T={T} onLogin={u=>{setUser(u);setScreen("code");}}/></>;
  if(screen==="code") return <><style>{css}</style><CodeScreen T={T} onResult={isPro=>{setUser(u=>({...u,isPro}));setScreen("app");}}/></>;

  const hdrTitle=mainTab==="tasks"?meta.icon+" "+meta.title:mainTab==="habits"?"🔥 הרגלים":"📊 סטטיסטיקות";

  return(
    <><style>{css}</>
    <div style={{fontFamily:"'Heebo',sans-serif",direction:"rtl",background:T.bg,height:"100vh",maxWidth:430,margin:"0 auto",display:"flex",flexDirection:"column",overflow:"hidden",position:"relative",color:T.text}}>
      {sidebar&&(
        <div className="fi" style={{position:"absolute",inset:0,zIndex:200,display:"flex"}}>
          <div style={{flex:1,background:"rgba(0,0,0,0.45)",backdropFilter:"blur(3px)"}} onClick={()=>setSidebar(false)}/>
          <SidebarComp T={T} projects={projects} labels={labels} taskView={taskView} user={user} streak={streak}
            counts={{myDay:myDayCount,important:importantCount,today:todayCount,planned:plannedCount,inbox:inboxCount}}
            setTaskView={v=>{setTaskView(v);setMainTab("tasks");setSidebar(false);setSearch("");setSearchOpen(false);}}
            onManageLabels={()=>setLabelMgr(true)} onManageProjects={()=>setProjMgr(true)}
            onProfile={()=>{setProfileOpen(true);setSidebar(false);}}
            onWidget={()=>{setWidgetOpen(true);setSidebar(false);}}
            onLogout={logout}/>
        </div>
      )}
      {/* Header */}
      <div style={{background:T.headerBg,padding:"46px 16px 12px",flexShrink:0,boxShadow:"0 2px 16px rgba(0,0,0,0.14)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <button onClick={()=>setSidebar(true)} style={{background:"rgba(255,255,255,0.15)",border:"none",borderRadius:10,color:"#fff",width:38,height:38,fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>☰</button>
          <div style={{textAlign:"center"}}>
            <div style={{color:"#fff",fontWeight:900,fontSize:17,fontFamily:T.font}}>{hdrTitle}</div>
            {mainTab==="habits"&&<div style={{color:"rgba(255,255,255,0.7)",fontSize:11,marginTop:2}}>{habitsDoneToday}/{habitsToday.length} הושלמו היום</div>}
            {user?.isPro&&<span style={{fontSize:10,background:"rgba(255,255,255,0.2)",color:"#fff",borderRadius:6,padding:"1px 7px",fontWeight:700}}>✦ PRO</span>}
          </div>
          <div style={{display:"flex",gap:5}}>
            <button onClick={()=>setWidgetOpen(true)} style={{background:"rgba(255,165,0,0.22)",border:"none",borderRadius:10,color:"#FFD700",width:38,height:38,cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",lineHeight:1}}>
              <span style={{fontSize:15}}>🔥</span><span style={{fontSize:9,fontWeight:900,color:"#FFE066"}}>{streak.count}</span>
            </button>
            {mainTab==="tasks"&&<button onClick={()=>setSearchOpen(s=>!s)} style={{background:"rgba(255,255,255,0.15)",border:"none",borderRadius:10,color:"#fff",width:38,height:38,fontSize:16,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>🔍</button>}
            <button onClick={()=>mainTab==="tasks"?setAddTaskOpen(true):mainTab==="habits"?setAddHabitOpen(true):null} style={{background:"#fff",border:"none",borderRadius:10,color:T.accent,width:38,height:38,fontSize:24,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:300,boxShadow:"0 2px 8px rgba(0,0,0,0.14)"}}>+</button>
          </div>
        </div>
        {searchOpen&&mainTab==="tasks"&&(
          <div style={{marginTop:10}}>
            <input value={search} onChange={e=>setSearch(e.target.value)} autoFocus placeholder="חיפוש..."
              style={{width:"100%",borderRadius:10,border:"none",padding:"9px 14px",fontSize:14,outline:"none",background:"rgba(255,255,255,0.95)",color:"#000",fontFamily:T.font}}/>
          </div>
        )}
      </div>
      {/* Content */}
      <div style={{flex:1,overflowY:"auto",padding:"8px 12px 80px"}}>
        {mainTab==="tasks"&&(
          <>
            {pending.length===0&&done.length===0&&<EmptyStateComp T={T} meta={meta} name={user?.name} onAdd={()=>setAddTaskOpen(true)} streak={streak}/>}
            {pending.map((task,i)=><TaskRowComp key={task.id} task={task} labels={labels} projects={projects} T={T} onToggle={togDone} onDelete={delTask} onImportant={togImportant} onMyDay={togMyDay} onOpen={setDetailTask} animDelay={i*30}/>)}
            {done.length>0&&<>
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"12px 2px 8px",color:T.text3}}><div style={{flex:1,height:1,background:T.border}}/><span style={{fontSize:11,fontWeight:700}}>הושלמו · {done.length}</span><div style={{flex:1,height:1,background:T.border}}/></div>
              {done.map(t=><TaskRowComp key={t.id} task={t} labels={labels} projects={projects} T={T} onToggle={togDone} onDelete={delTask} onImportant={togImportant} onMyDay={togMyDay} onOpen={setDetailTask} animDelay={0}/>)}
            </>}
          </>
        )}
        {mainTab==="habits"&&<HabitsViewComp habits={habits} T={T} onToggle={toggleHabit} onEdit={setEditHabit} onDelete={delHabit} confettiId={confettiId} onAdd={()=>setAddHabitOpen(true)}/>}
        {mainTab==="stats"&&<StatsViewComp tasks={tasks} habits={habits} streak={streak} T={T}/>}
      </div>
      {/* Bottom Tab Bar */}
      <div style={{position:"absolute",bottom:0,left:0,right:0,background:T.card,borderTop:`1px solid ${T.border}`,display:"flex",alignItems:"stretch",height:62}}>
        {[["tasks","📋","משימות",pending.length],["habits","🔥","הרגלים",habitsToday.length-habitsDoneToday>0?habitsToday.length-habitsDoneToday:0],["stats","📊","סטטיסטיקה",0]].map(([id,icon,label,badge])=>(
          <button key={id} onClick={()=>setMainTab(id)} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"none",border:"none",cursor:"pointer",padding:"8px 4px 10px",position:"relative",gap:2}}>
            <span style={{fontSize:mainTab===id?22:20,transition:"all .15s"}}>{icon}</span>
            <span style={{fontSize:10,fontWeight:mainTab===id?800:500,color:mainTab===id?T.accent:T.text3,fontFamily:T.font,transition:"color .15s"}}>{label}</span>
            {badge>0&&<span style={{position:"absolute",top:6,right:"50%",transform:"translateX(10px)",background:T.accent,color:"#fff",borderRadius:8,minWidth:16,height:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,padding:"0 4px"}}>{badge}</span>}
            {mainTab===id&&<div style={{position:"absolute",bottom:0,left:"20%",right:"20%",height:2.5,background:T.accent,borderRadius:2}}/>}
          </button>
        ))}
        {mainTab==="tasks"&&<button onClick={()=>setAddTaskOpen(true)} style={{position:"absolute",bottom:70,right:16,width:50,height:50,borderRadius:"50%",background:T.grad,border:"none",color:"#fff",fontSize:26,cursor:"pointer",boxShadow:"0 4px 18px rgba(0,0,0,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:300}}>+</button>}
        {mainTab==="habits"&&<button onClick={()=>setAddHabitOpen(true)} style={{position:"absolute",bottom:70,right:16,width:50,height:50,borderRadius:"50%",background:T.grad,border:"none",color:"#fff",fontSize:26,cursor:"pointer",boxShadow:"0 4px 18px rgba(0,0,0,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:300}}>+</button>}
      </div>
      {(addTaskOpen||editTask)&&<TaskSheetComp task={editTask} labels={labels} projects={projects} T={T} onSave={t=>{if(editTask)updTask(editTask.id,t);else addTask({...t,projectId:t.projectId||(taskView.startsWith("project:")?taskView.slice(8):"inbox")});setAddTaskOpen(false);setEditTask(null);}} onClose={()=>{setAddTaskOpen(false);setEditTask(null);}}/>}
      {(addHabitOpen||editHabit)&&<HabitSheetComp habit={editHabit} T={T} onSave={h=>{if(editHabit)updHabit(editHabit.id,h);else addHabit(h);setAddHabitOpen(false);setEditHabit(null);}} onClose={()=>{setAddHabitOpen(false);setEditHabit(null);}}/>}
      {detailTask&&<TaskDetailComp task={tasks.find(t=>t.id===detailTask.id)||detailTask} labels={labels} projects={projects} T={T} onUpdate={updTask} onDelete={delTask} onToggle={togDone} onImportant={togImportant} onMyDay={togMyDay} onClose={()=>setDetailTask(null)}/>}
      {labelMgr&&<LabelMgrComp labels={labels} T={T} onAdd={l=>setLabels(p=>[...p,{id:Date.now().toString(),...l}])} onDelete={id=>{setLabels(p=>p.filter(l=>l.id!==id));setTasks(p=>p.map(t=>({...t,labels:t.labels?.filter(l=>l!==id)||[]})));}} onClose={()=>setLabelMgr(false)}/>}
      {projMgr&&<ProjMgrComp projects={projects} T={T} onAdd={pr=>setProjects(p=>[...p,{id:Date.now().toString(),...pr}])} onDelete={id=>{setProjects(p=>p.filter(pr=>pr.id!==id));setTasks(p=>p.map(t=>t.projectId===id?{...t,projectId:"inbox"}:t));}} onClose={()=>setProjMgr(false)}/>}
      {profileOpen&&<ProfileSheetComp user={user} T={T} onUpdate={u=>setUser(p=>({...p,...u}))} onClose={()=>setProfileOpen(false)} onLogout={logout}/>}
      {widgetOpen&&<WidgetPanelComp tasks={tasks} habits={habits} T={T} streak={streak} onClose={()=>setWidgetOpen(false)}/>}
    </div>
    </>
  );
}

function ThemeSelector({onSelect}){
  const[hov,setHov]=useState(null);
  return(
    <div style={{fontFamily:"'Heebo',sans-serif",direction:"rtl",minHeight:"100vh",maxWidth:430,margin:"0 auto",background:"#111",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"28px 20px"}}>
      <div className="fu">
        <div style={{textAlign:"center",marginBottom:30}}><div style={{fontSize:50,marginBottom:10}}>✦</div><h1 style={{color:"#fff",fontSize:28,fontWeight:900,letterSpacing:-1,marginBottom:8}}>SuperTodo</h1><p style={{color:"rgba(255,255,255,0.5)",fontSize:14,lineHeight:1.7}}>לא היה לי כוח לחשוב על מוטו, תרקדו 🕺💃</p></div>
        <p style={{color:"rgba(255,255,255,0.65)",fontSize:14,fontWeight:700,marginBottom:16,textAlign:"center"}}>בחר עיצוב:</p>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {Object.values(THEMES).map(t=>(
            <button key={t.id} onClick={()=>onSelect(t.id)} onMouseEnter={()=>setHov(t.id)} onMouseLeave={()=>setHov(null)}
              style={{background:hov===t.id?"rgba(255,255,255,0.1)":"rgba(255,255,255,0.05)",border:`2px solid ${hov===t.id?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.1)"}`,borderRadius:18,padding:"14px 16px",cursor:"pointer",textAlign:"right",transition:"all .2s"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div style={{display:"flex",gap:6}}>{t.swatches.map((s,i)=><div key={i} style={{width:20,height:20,borderRadius:6,background:s,border:"1.5px solid rgba(255,255,255,0.12)"}}/>)}</div>
                <div><div style={{color:"#fff",fontWeight:800,fontSize:16}}>{t.name}</div><div style={{color:"rgba(255,255,255,0.4)",fontSize:12}}>{t.desc}</div></div>
              </div>
              <div style={{background:t.bg,borderRadius:10,padding:"10px 12px"}}>
                {[["55%","25%"],["40%","18%"]].map(([w1,w2],i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginBottom:i===0?5:0,opacity:1-i*0.2}}>
                    <div style={{width:12,height:12,borderRadius:"50%",border:`2px solid ${i===0?t.accent:t.text3}`}}/><div style={{height:7,background:"#000",borderRadius:4,width:w1,opacity:0.65}}/><div style={{height:5,background:t.accent,borderRadius:8,width:w2,opacity:0.8,marginRight:"auto"}}/>
                  </div>
                ))}
                <div style={{height:1,background:t.border,margin:"6px 0"}}/>
                <div style={{display:"flex",gap:4}}>{["💪","📚","💧"].map(ic=><div key={ic} style={{fontSize:12,background:t.accent+"22",borderRadius:6,padding:"2px 5px"}}>{ic}</div>)}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function LoginScreen({T,onLogin}){
  const[name,setName]=useState("");const[email,setEmail]=useState("");const[err,setErr]=useState("");
  const sub=()=>{if(!name.trim())return setErr("יש להזין שם");if(!email.includes("@"))return setErr("אימייל לא תקין");onLogin({name:name.trim(),email:email.trim().toLowerCase(),avatar:null});};
  return(
    <div style={{fontFamily:"'Heebo',sans-serif",direction:"rtl",background:T.grad,minHeight:"100vh",maxWidth:430,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"center",padding:28}}>
      <div className="fu" style={{width:"100%",maxWidth:360}}>
        <div style={{textAlign:"center",marginBottom:28}}><div style={{fontSize:50,marginBottom:8}}>✦</div><h1 style={{color:"#fff",fontSize:26,fontWeight:900,letterSpacing:-1,fontFamily:T.font}}>SuperTodo</h1><p style={{color:"rgba(255,255,255,0.7)",fontSize:13,marginTop:6}}>לא היה לי כוח לחשוב על מוטו, תרקדו 🕺</p></div>
        <div style={{background:"rgba(255,255,255,0.97)",borderRadius:20,padding:26,boxShadow:"0 24px 48px rgba(0,0,0,0.2)"}}>
          <h2 style={{fontSize:20,fontWeight:800,color:"#000",marginBottom:20,textAlign:"center",fontFamily:T.font}}>יצירת חשבון</h2>
          {[["שם מלא","ישראל ישראלי",name,setName,"text"],["אימייל","me@email.com",email,setEmail,"email"]].map(([lb,ph,v,s,tp])=>(
            <div key={lb} style={{marginBottom:14}}><label style={{fontSize:12,color:"#555",fontWeight:700,display:"block",marginBottom:6}}>{lb}</label><input value={v} onChange={e=>s(e.target.value)} placeholder={ph} type={tp} dir={tp==="email"?"ltr":"rtl"} onKeyDown={e=>e.key==="Enter"&&sub()} style={{width:"100%",border:`2px solid ${T.border}`,borderRadius:10,padding:"11px 14px",fontSize:15,outline:"none",color:"#000",fontFamily:T.font,transition:"border .2s"}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/></div>
          ))}
          {err&&<div style={{color:"#E53E3E",fontSize:12,marginBottom:10,background:"#FFF5F5",padding:"7px 12px",borderRadius:8}}>⚠️ {err}</div>}
          <button onClick={sub} style={{width:"100%",background:T.grad,color:"#fff",border:"none",borderRadius:12,padding:14,fontSize:16,fontWeight:800,cursor:"pointer",fontFamily:T.font}}>המשך ←</button>
        </div>
      </div>
    </div>
  );
}

function CodeScreen({T,onResult}){
  const[code,setCode]=useState("");const[shake,setShake]=useState(false);const[hint,setHint]=useState("");
  const sub=()=>{if(!code.trim()){onResult(false);return;}if(code.trim()===PRO_CODE){onResult(true);return;}setShake(true);setHint("קוד שגוי — ממשיכים ללא Pro");setTimeout(()=>setShake(false),500);};
  return(
    <div style={{fontFamily:"'Heebo',sans-serif",direction:"rtl",background:T.grad,minHeight:"100vh",maxWidth:430,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"center",padding:28}}>
      <div className="fu" style={{width:"100%",maxWidth:360}}>
        <div style={{textAlign:"center",marginBottom:28}}><div style={{fontSize:46,marginBottom:8}}>🔑</div><h1 style={{color:"#fff",fontSize:22,fontWeight:900,fontFamily:T.font}}>קוד הפעלה</h1><p style={{color:"rgba(255,255,255,0.7)",fontSize:13,marginTop:6}}>הזן קוד Pro או לחץ "דלג"</p></div>
        <div style={{background:"rgba(255,255,255,0.97)",borderRadius:20,padding:26,boxShadow:"0 24px 48px rgba(0,0,0,0.2)"}}>
          <div style={{background:T.accent+"12",borderRadius:14,padding:"13px 15px",marginBottom:18,border:`1px solid ${T.accent}30`}}>
            <div style={{fontSize:13,fontWeight:800,color:T.accent,marginBottom:6}}>✦ גרסת Pro:</div>
            {["משימות, הרגלים ותגיות ללא הגבלה","Day Streak + Widget","מערכת הרגלים מלאה עם אנליטיקס"].map(f=><div key={f} style={{fontSize:12,color:"#555",marginBottom:3}}>✓ {f}</div>)}
          </div>
          <textarea value={code} onChange={e=>setCode(e.target.value)} rows={3} placeholder="הדבק קוד Pro..." className={shake?"sh":""}
            style={{width:"100%",border:`2px solid ${hint?"#E53E3E":T.border}`,borderRadius:10,padding:"11px 14px",fontSize:12,outline:"none",resize:"none",fontFamily:"monospace",direction:"ltr",color:"#000",transition:"border .2s"}}
            onFocus={e=>{e.target.style.borderColor=T.accent;setHint("");}} onBlur={e=>e.target.style.borderColor=hint?"#E53E3E":T.border}/>
          {hint&&<div style={{color:"#E53E3E",fontSize:12,margin:"6px 0 10px"}}>⚠️ {hint}</div>}
          <div style={{display:"flex",gap:10,marginTop:hint?4:14}}>
            <button onClick={()=>onResult(false)} style={{flex:1,padding:11,border:`1.5px solid ${T.border}`,borderRadius:12,background:"transparent",fontSize:14,cursor:"pointer",color:"#555",fontFamily:T.font}}>דלג</button>
            <button onClick={sub} style={{flex:2,padding:11,border:"none",borderRadius:12,background:T.grad,fontSize:14,fontWeight:800,color:"#fff",cursor:"pointer",fontFamily:T.font}}>הפעל ←</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyStateComp({T,meta,name,onAdd,streak}){
  return(
    <div className="fu" style={{textAlign:"center",padding:"52px 24px",color:T.text3}}>
      <div style={{fontSize:60,marginBottom:14}}>{meta.icon}</div>
      <div style={{fontSize:18,fontWeight:800,color:T.text2,marginBottom:6,fontFamily:T.font}}>שלום, {name}!</div>
      <div style={{fontSize:13,color:T.text3,lineHeight:1.7,marginBottom:20}}>{meta.desc||"הרשימה ריקה. הוסף משימה!"}</div>
      {streak.count>0&&<div style={{display:"inline-flex",alignItems:"center",gap:8,background:T.accent+"15",border:`1.5px solid ${T.accent}35`,borderRadius:14,padding:"8px 16px",marginBottom:20,color:T.accent}}><span style={{fontSize:20}}>🔥</span><span style={{fontWeight:800,fontSize:14}}>{streak.count} ימים ברצף!</span></div>}
      <br/>
      <button onClick={onAdd} style={{background:T.grad,color:"#fff",border:"none",borderRadius:14,padding:"13px 28px",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:T.font}}>+ הוסף משימה ראשונה</button>
    </div>
  );
}

function HabitsViewComp({habits,T,onToggle,onEdit,onDelete,confettiId,onAdd}){
  const todayH=habits.filter(h=>h.activeDays?.includes(TODAYdow));
  const otherH=habits.filter(h=>!h.activeDays?.includes(TODAYdow));
  const days=last7();
  if(habits.length===0)return(
    <div className="fu" style={{textAlign:"center",padding:"52px 20px",color:T.text3}}>
      <div style={{fontSize:62,marginBottom:14}}>🔥</div>
      <div style={{fontSize:18,fontWeight:800,color:T.text2,marginBottom:8,fontFamily:T.font}}>אין הרגלים עדיין</div>
      <div style={{fontSize:13,color:T.text3,lineHeight:1.7,marginBottom:24}}>בנה הרגלים יומיים חזקים.<br/>כל רצף מתחיל מיום אחד.</div>
      <button onClick={onAdd} style={{background:T.grad,color:"#fff",border:"none",borderRadius:14,padding:"13px 28px",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:T.font}}>+ הוסף הרגל ראשון</button>
    </div>
  );
  return(
    <div>
      {/* Week overview */}
      <div className="fu" style={{background:T.card,borderRadius:14,padding:"14px 14px 12px",marginBottom:10,border:`1px solid ${T.border}`,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
        <div style={{fontSize:12,fontWeight:800,color:T.text3,marginBottom:10,letterSpacing:0.4}}>השבוע</div>
        <div style={{display:"flex",gap:4}}>
          {days.map(d=>{
            const isToday=d===TODAY;
            const dow=new Date(d).getDay();
            const doneCount=habits.filter(h=>h.activeDays?.includes(dow)&&h.completions?.[d]).length;
            const totalCount=habits.filter(h=>h.activeDays?.includes(dow)).length;
            const pct=totalCount>0?doneCount/totalCount:0;
            return(
              <div key={d} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{fontSize:10,color:isToday?T.accent:T.text3,fontWeight:isToday?800:400}}>{DAYS_HE[dow]}</div>
                <div style={{width:28,height:28,borderRadius:"50%",background:pct===0?"transparent":pct<0.5?T.accent+"33":pct<1?T.accent+"88":T.accent,border:`2px solid ${isToday?T.accent:T.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:pct===1?"#fff":T.text3,transition:"all .3s"}}>
                  {pct===1?"✓":totalCount>0?doneCount:"·"}
                </div>
                <div style={{fontSize:9,color:T.text3}}>{new Date(d).getDate()}</div>
              </div>
            );
          })}
        </div>
      </div>
      {todayH.length>0&&<>
        <div style={{fontSize:12,color:T.text3,fontWeight:800,padding:"6px 4px 6px",letterSpacing:0.4}}>היום · {DAYS_FULL[TODAYdow]}</div>
        {todayH.map((h,i)=><HabitRowComp key={h.id} habit={h} T={T} days={days} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} isConfetti={confettiId===h.id} animDelay={i*40}/>)}
      </>}
      {otherH.length>0&&<>
        <div style={{fontSize:12,color:T.text3,fontWeight:800,padding:"10px 4px 6px",letterSpacing:0.4}}>שאר ימים</div>
        {otherH.map((h,i)=><HabitRowComp key={h.id} habit={h} T={T} days={days} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} isConfetti={false} animDelay={i*30} muted/>)}
      </>}
    </div>
  );
}

function HabitRowComp({habit,T,days,onToggle,onEdit,onDelete,isConfetti,animDelay,muted}){
  const doneToday=!!habit.completions?.[TODAY];
  const weekDone=days.filter(d=>habit.completions?.[d]).length;
  const total=days.filter(d=>habit.activeDays?.includes(new Date(d).getDay())).length||1;
  const pct=Math.round((weekDone/total)*100);
  return(
    <div className="fu" style={{background:T.card,borderRadius:14,marginBottom:8,border:`1px solid ${doneToday?habit.color+"40":T.border}`,overflow:"hidden",boxShadow:doneToday?`0 2px 12px ${habit.color}22`:"0 1px 4px rgba(0,0,0,0.05)",animationDelay:`${animDelay}ms`,opacity:muted?.65:1,transition:"all .3s"}}>
      <div style={{display:"flex",alignItems:"center",padding:"12px 12px 10px",gap:11}}>
        <button onClick={()=>onToggle(habit.id)} style={{width:46,height:46,borderRadius:14,background:doneToday?habit.color:T.bg,border:`2.5px solid ${doneToday?habit.color:T.border}`,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:doneToday?18:22,transition:"all .2s",flexShrink:0,boxShadow:doneToday?`0 3px 10px ${habit.color}44`:"none",position:"relative"}}>
          {isConfetti&&<span style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,animation:"sparkle .7s ease both"}}>✨</span>}
          <span style={{filter:doneToday?"brightness(10)":"none"}}>{doneToday?"✓":habit.icon}</span>
        </button>
        <div style={{flex:1,minWidth:0}} onClick={()=>onEdit(habit)} role="button" tabIndex={0}>
          <div style={{fontSize:15,fontWeight:700,color:doneToday?T.text3:"#000",textDecoration:doneToday?"line-through":"none",marginBottom:4,fontFamily:T.font}}>{habit.name}</div>
          <div style={{height:4,background:T.border,borderRadius:2,marginBottom:5,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${pct}%`,background:habit.color,borderRadius:2,transition:"width .5s ease"}}/>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <div style={{display:"flex",gap:3}}>{days.map(d=><div key={d} style={{width:8,height:8,borderRadius:"50%",background:habit.completions?.[d]?habit.color:T.border,transition:"background .2s"}}/>)}</div>
            <span style={{fontSize:11,color:T.text3,marginRight:"auto"}}>{pct}% השבוע</span>
            {habit.streak>0&&<span style={{fontSize:11,color:"#F59E0B",fontWeight:700}}>🔥 {habit.streak}</span>}
          </div>
        </div>
        <button onClick={()=>onDelete(habit.id)} style={{background:"none",border:"none",color:T.text3,fontSize:18,cursor:"pointer",padding:2}}>×</button>
      </div>
    </div>
  );
}

function HabitSheetComp({habit,T,onSave,onClose}){
  const[name,setName]=useState(habit?.name||"");
  const[icon,setIcon]=useState(habit?.icon||"💪");
  const[color,setColor]=useState(habit?.color||"#E53E3E");
  const[activeDays,setActiveDays]=useState(habit?.activeDays||[0,1,2,3,4,5,6]);
  const[err,setErr]=useState("");
  const ref=useRef();useEffect(()=>{setTimeout(()=>ref.current?.focus(),100);},[]);
  const togDay=(d)=>setActiveDays(p=>p.includes(d)?p.filter(x=>x!==d):[...p,d]);
  const save=()=>{if(!name.trim())return setErr("יש להזין שם");if(activeDays.length===0)return setErr("בחר לפחות יום אחד");onSave({name:name.trim(),icon,color,activeDays});};
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",zIndex:300,display:"flex",alignItems:"flex-end",backdropFilter:"blur(4px)"}}>
      <div className="su" style={{background:T.card,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"88vh",overflowY:"auto",direction:"rtl",fontFamily:T.font}}>
        <div style={{width:40,height:4,background:T.border,borderRadius:2,margin:"10px auto 0"}}/>
        <div style={{padding:"16px 18px 32px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <h2 style={{fontSize:18,fontWeight:800,color:"#000"}}>{habit?"✏️ עריכת הרגל":"🔥 הרגל חדש"}</h2>
            <button onClick={onClose} style={{background:"none",border:"none",fontSize:21,color:T.text3,cursor:"pointer"}}>×</button>
          </div>
          {/* Preview */}
          <div style={{display:"flex",justifyContent:"center",marginBottom:18}}>
            <div style={{width:68,height:68,borderRadius:20,background:color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,boxShadow:`0 6px 20px ${color}55`}}>{icon}</div>
          </div>
          {/* Name */}
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,color:T.text3,fontWeight:700,display:"block",marginBottom:5}}>שם ההרגל</label>
            <input ref={ref} value={name} onChange={e=>{setName(e.target.value);setErr("");}} placeholder="שתה 8 כוסות מים..."
              style={{width:"100%",border:`2px solid ${T.border}`,borderRadius:10,padding:"11px 13px",fontSize:15,outline:"none",color:"#000",background:T.bg,fontFamily:T.font,transition:"border .2s"}}
              onFocus={e=>e.target.style.borderColor=color} onBlur={e=>e.target.style.borderColor=T.border}/>
            {err&&<div style={{color:"#E53E3E",fontSize:12,marginTop:6}}>⚠️ {err}</div>}
          </div>
          {/* Icons */}
          <div style={{marginBottom:14}}>
            <label style={{fontSize:12,color:T.text3,fontWeight:700,display:"block",marginBottom:8}}>אייקון</label>
            <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
              {HABIT_ICONS.map(ic=><button key={ic} onClick={()=>setIcon(ic)} style={{width:40,height:40,borderRadius:10,border:`2px solid ${icon===ic?color:T.border}`,background:icon===ic?color+"15":T.bg,fontSize:20,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s"}}>{ic}</button>)}
            </div>
          </div>
          {/* Colors */}
          <div style={{marginBottom:16}}>
            <label style={{fontSize:12,color:T.text3,fontWeight:700,display:"block",marginBottom:8}}>צבע</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {HABIT_COLORS.map(c=><button key={c} onClick={()=>setColor(c)} style={{width:34,height:34,borderRadius:"50%",background:c,border:`3px solid ${color===c?"#fff":"transparent"}`,outline:color===c?`2px solid ${c}`:"none",cursor:"pointer",transition:"all .15s",boxShadow:color===c?`0 2px 8px ${c}88`:"none"}}/>)}
              <input type="color" value={color} onChange={e=>setColor(e.target.value)} style={{width:34,height:34,borderRadius:"50%",border:`2px solid ${T.border}`,cursor:"pointer",padding:2}}/>
            </div>
          </div>
          {/* Days */}
          <div style={{marginBottom:18}}>
            <label style={{fontSize:12,color:T.text3,fontWeight:700,display:"block",marginBottom:8}}>ימים פעילים</label>
            <div style={{display:"flex",gap:5,justifyContent:"space-between"}}>
              {DAYS_HE.map((d,i)=><button key={i} onClick={()=>togDay(i)} style={{flex:1,padding:"9px 2px",border:`2px solid ${activeDays.includes(i)?color:T.border}`,borderRadius:10,background:activeDays.includes(i)?color+"15":T.bg,fontSize:13,fontWeight:activeDays.includes(i)?800:400,color:activeDays.includes(i)?color:"#000",cursor:"pointer",transition:"all .15s",fontFamily:T.font}}>{d}</button>)}
            </div>
            <div style={{display:"flex",gap:8,marginTop:8}}>
              {[["כל הימים",[0,1,2,3,4,5,6]],["ימי חול",[0,1,2,3,4]],['סופ"ש',[5,6]]].map(([lb,ds])=><button key={lb} onClick={()=>setActiveDays(ds)} style={{flex:1,padding:"7px",border:`1px solid ${T.border}`,borderRadius:8,background:T.bg,fontSize:11,cursor:"pointer",color:T.text2,fontFamily:T.font}}>{lb}</button>)}
            </div>
          </div>
          <button onClick={save} style={{width:"100%",background:color,color:"#fff",border:"none",borderRadius:12,padding:13,fontSize:15,fontWeight:800,cursor:"pointer",boxShadow:`0 4px 14px ${color}44`,fontFamily:T.font}}>{habit?"שמור ✓":"הוסף הרגל ✓"}</button>
        </div>
      </div>
    </div>
  );
}

function StatsViewComp({tasks,habits,streak,T}){
  const done=tasks.filter(t=>t.done).length;
  const total=tasks.length;
  const overdue=tasks.filter(t=>t.dueDate&&t.dueDate<TODAY&&!t.done).length;
  const todayDone=tasks.filter(t=>t.done&&t.dueDate===TODAY).length;
  const days=last7();
  const priCounts=PRIORITIES.map(p=>({...p,count:tasks.filter(t=>t.priority===p.level&&!t.done).length}));
  const habitStats=habits.map(h=>{const active=days.filter(d=>h.activeDays?.includes(new Date(d).getDay())).length;const doneD=days.filter(d=>h.completions?.[d]).length;return{...h,weekPct:active>0?Math.round((doneD/active)*100):0};}).sort((a,b)=>b.weekPct-a.weekPct);
  return(
    <div style={{paddingTop:4}}>
      <div className="fu" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
        {[{label:"הושלמו",val:done,icon:"✅",color:"#48BB78"},{label:"רצף יומי",val:streak.count+"d",icon:"🔥",color:"#F59E0B"},{label:"היום",val:todayDone,icon:"☀️",color:T.accent},{label:"באיחור",val:overdue,icon:"⚠️",color:"#E53E3E"}].map(c=>(
          <div key={c.label} style={{background:T.card,borderRadius:14,padding:"14px 14px 12px",border:`1px solid ${T.border}`,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
            <div style={{fontSize:22,marginBottom:6}}>{c.icon}</div>
            <div style={{fontSize:26,fontWeight:900,color:c.color,lineHeight:1,fontFamily:T.font}}>{c.val}</div>
            <div style={{fontSize:12,color:T.text3,marginTop:3,fontWeight:600}}>{c.label}</div>
          </div>
        ))}
      </div>
      <div className="fu" style={{background:T.card,borderRadius:14,padding:"14px",border:`1px solid ${T.border}`,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
        <div style={{fontSize:13,fontWeight:800,color:"#000",marginBottom:12}}>📊 משימות לפי עדיפות</div>
        {priCounts.filter(p=>p.count>0).map(p=>(
          <div key={p.level} style={{marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:12,color:p.color,fontWeight:700}}>{p.label}</span><span style={{fontSize:12,color:T.text3,fontWeight:600}}>{p.count}</span></div>
            <div style={{height:6,background:T.border,borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min((p.count/Math.max(total,1))*100,100)}%`,background:p.color,borderRadius:3,transition:"width .8s ease"}}/></div>
          </div>
        ))}
        {priCounts.every(p=>p.count===0)&&<div style={{color:T.text3,fontSize:13,textAlign:"center",padding:"8px 0"}}>אין משימות פתוחות 🎉</div>}
      </div>
      {habitStats.length>0&&(
        <div className="fu" style={{background:T.card,borderRadius:14,padding:"14px",border:`1px solid ${T.border}`,marginBottom:12,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
          <div style={{fontSize:13,fontWeight:800,color:"#000",marginBottom:12}}>🔥 ביצועי הרגלים (7 ימים)</div>
          {habitStats.map(h=>(
            <div key={h.id} style={{marginBottom:12}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                <span style={{fontSize:16}}>{h.icon}</span>
                <span style={{fontSize:13,fontWeight:700,color:"#000",flex:1,fontFamily:T.font}}>{h.name}</span>
                <span style={{fontSize:12,color:h.weekPct>=80?"#48BB78":h.weekPct>=50?T.accent:"#E53E3E",fontWeight:800}}>{h.weekPct}%</span>
              </div>
              <div style={{height:8,background:T.border,borderRadius:4,overflow:"hidden",marginBottom:4}}><div style={{height:"100%",width:`${h.weekPct}%`,background:h.color,borderRadius:4,transition:"width .8s ease"}}/></div>
              <div style={{display:"flex",gap:3}}>{days.map(d=><div key={d} style={{flex:1,height:5,borderRadius:2,background:h.completions?.[d]?h.color:T.border}}/>) }</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TaskRowComp({task,labels,projects,T,onToggle,onDelete,onImportant,onMyDay,onOpen,animDelay}){
  const pri=PRIORITIES.find(p=>p.level===task.priority)||PRIORITIES[4];
  const tl=labels.filter(l=>task.labels?.includes(l.id));
  const proj=projects.find(p=>p.id===task.projectId);
  return(
    <div className="fu" style={{background:T.card,borderRadius:14,marginBottom:7,border:`1px solid ${T.border}`,boxShadow:"0 1px 4px rgba(0,0,0,0.05)",animationDelay:`${animDelay}ms`,opacity:task.done?.65:1}}>
      <div style={{display:"flex",alignItems:"flex-start",padding:"11px 12px 9px",gap:10}}>
        <button onClick={()=>onToggle(task.id)} style={{width:22,height:22,borderRadius:"50%",border:`2.5px solid ${task.done?"#999":pri.color}`,background:task.done?"#999":"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,flexShrink:0,marginTop:1,transition:"all .15s"}}>{task.done&&"✓"}</button>
        <div style={{flex:1,minWidth:0}} onClick={()=>onOpen(task)} role="button" tabIndex={0} onKeyDown={e=>e.key==="Enter"&&onOpen(task)}>
          <div style={{fontSize:14.5,color:task.done?T.text3:"#000",textDecoration:task.done?"line-through":"none",marginBottom:4,fontWeight:500,lineHeight:1.4,fontFamily:T.font}}>{task.text}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:5,alignItems:"center"}}>
            <span style={{fontSize:11,background:pri.bg,color:pri.color,borderRadius:6,padding:"2px 7px",fontWeight:700,border:`1px solid ${pri.color}20`}}>{pri.label}</span>
            {task.dueDate&&<span style={{fontSize:11,color:dateClr(task.dueDate,T),fontWeight:600}}>📅 {fmtDate(task.dueDate)}</span>}
            {task.myDay&&<span style={{fontSize:11,color:"#F59E0B",fontWeight:600}}>☀️</span>}
            {proj&&proj.id!=="inbox"&&<span style={{fontSize:11,color:proj.color,fontWeight:600}}>{proj.icon}</span>}
            {tl.map(l=><span key={l.id} style={{fontSize:11,color:l.color,background:l.color+"18",borderRadius:6,padding:"2px 7px",fontWeight:600}}>@ {l.name}</span>)}
          </div>
        </div>
        <div style={{display:"flex",gap:2,flexShrink:0}}>
          <button onClick={()=>onImportant(task.id)} style={{background:"none",border:"none",color:task.important?"#F59E0B":T.text3,fontSize:15,cursor:"pointer",padding:2}}>⭐</button>
          <button onClick={()=>onDelete(task.id)} style={{background:"none",border:"none",color:T.text3,fontSize:18,cursor:"pointer",padding:2}}>×</button>
        </div>
      </div>
    </div>
  );
}

function TaskDetailComp({task,labels,projects,T,onUpdate,onDelete,onToggle,onImportant,onMyDay,onClose}){
  const[stepText,setStepText]=useState("");
  const pri=PRIORITIES.find(p=>p.level===task.priority)||PRIORITIES[4];
  const addStep=()=>{if(!stepText.trim())return;onUpdate(task.id,{steps:[...(task.steps||[]),{id:Date.now(),text:stepText.trim(),done:false}]});setStepText("");};
  const proj=projects.find(p=>p.id===task.projectId);
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.5)",zIndex:300,display:"flex",alignItems:"stretch",backdropFilter:"blur(3px)"}}>
      <div style={{flex:1}} onClick={onClose}/>
      <div className="si" style={{width:310,background:T.card,height:"100%",overflowY:"auto",direction:"rtl",fontFamily:T.font,boxShadow:"-8px 0 32px rgba(0,0,0,0.15)"}}>
        <div style={{background:pri.bg,padding:"20px 16px 16px",borderBottom:`1px solid ${T.border}`}}>
          <div style={{display:"flex",alignItems:"flex-start",gap:10}}>
            <button onClick={()=>onToggle(task.id)} style={{width:24,height:24,borderRadius:"50%",border:`2.5px solid ${task.done?"#999":pri.color}`,background:task.done?"#999":"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:13,flexShrink:0,marginTop:2}}>{task.done&&"✓"}</button>
            <div style={{flex:1}}><div style={{fontSize:16,fontWeight:700,color:"#000",lineHeight:1.4,textDecoration:task.done?"line-through":"none"}}>{task.text}</div><div style={{fontSize:12,color:pri.color,fontWeight:700,marginTop:4}}>{pri.label}</div></div>
            <button onClick={onClose} style={{background:"none",border:"none",fontSize:20,color:T.text3,cursor:"pointer"}}>×</button>
          </div>
          <div style={{display:"flex",gap:8,marginTop:14}}>
            <button onClick={()=>onMyDay(task.id)} style={{flex:1,padding:"7px 8px",border:`1.5px solid ${task.myDay?"#F59E0B":T.border}`,borderRadius:10,background:task.myDay?"#FEF3C7":"transparent",cursor:"pointer",fontSize:11,color:task.myDay?"#92400E":T.text2,fontFamily:T.font}}>☀️ {task.myDay?"מהיום":"להיום"}</button>
            <button onClick={()=>onImportant(task.id)} style={{flex:1,padding:"7px 8px",border:`1.5px solid ${task.important?"#F59E0B":T.border}`,borderRadius:10,background:task.important?"#FEF3C7":"transparent",cursor:"pointer",fontSize:11,color:task.important?"#92400E":T.text2,fontFamily:T.font}}>⭐ {task.important?"חשוב":"סמן"}</button>
          </div>
        </div>
        <div style={{padding:"14px 16px"}}>
          <div style={{marginBottom:14}}>
            <div style={{fontSize:12,color:T.text3,fontWeight:700,marginBottom:8}}>שלבים</div>
            {(task.steps||[]).map(s=>(
              <div key={s.id} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 0",borderBottom:`1px solid ${T.border}`}}>
                <button onClick={()=>onUpdate(task.id,{steps:(task.steps||[]).map(x=>x.id===s.id?{...x,done:!x.done}:x)})} style={{width:17,height:17,borderRadius:"50%",border:`2px solid ${s.done?T.accent:T.text3}`,background:s.done?T.accent:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:10,flexShrink:0}}>{s.done&&"✓"}</button>
                <span style={{flex:1,fontSize:13,color:s.done?T.text3:"#000",textDecoration:s.done?"line-through":"none"}}>{s.text}</span>
                <button onClick={()=>onUpdate(task.id,{steps:(task.steps||[]).filter(x=>x.id!==s.id)})} style={{background:"none",border:"none",color:T.text3,fontSize:15,cursor:"pointer"}}>×</button>
              </div>
            ))}
            <div style={{display:"flex",gap:8,marginTop:8}}>
              <input value={stepText} onChange={e=>setStepText(e.target.value)} placeholder="+ הוסף שלב" onKeyDown={e=>e.key==="Enter"&&addStep()} style={{flex:1,border:`1.5px solid ${T.border}`,borderRadius:8,padding:"7px 10px",fontSize:13,outline:"none",color:"#000",background:T.bg,fontFamily:T.font}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>
              <button onClick={addStep} style={{background:T.accent,color:"#fff",border:"none",borderRadius:8,padding:"7px 12px",cursor:"pointer",fontWeight:700,fontSize:13}}>+</button>
            </div>
          </div>
          <div style={{marginBottom:12}}><div style={{fontSize:12,color:T.text3,fontWeight:700,marginBottom:5}}>📝 הערה</div><textarea value={task.description||""} onChange={e=>onUpdate(task.id,{description:e.target.value})} placeholder="הערה..." rows={2} style={{width:"100%",border:`1.5px solid ${T.border}`,borderRadius:8,padding:"8px 10px",fontSize:13,outline:"none",resize:"none",color:"#000",background:T.bg,fontFamily:T.font}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/></div>
          <div style={{marginBottom:12}}><div style={{fontSize:12,color:T.text3,fontWeight:700,marginBottom:5}}>📅 תאריך יעד</div><input type="date" value={task.dueDate||""} onChange={e=>onUpdate(task.id,{dueDate:e.target.value})} style={{border:`1.5px solid ${T.border}`,borderRadius:8,padding:"7px 10px",fontSize:13,outline:"none",width:"100%",color:"#000",background:T.bg}}/></div>
          {proj&&<div style={{fontSize:11,color:T.text3,marginBottom:14}}>{proj.icon} {proj.name}</div>}
          <button onClick={()=>{onDelete(task.id);onClose();}} style={{width:"100%",padding:"10px",border:`1.5px solid #FCA5A5`,borderRadius:10,background:"#FFF5F5",color:"#E53E3E",cursor:"pointer",fontWeight:700,fontSize:13,fontFamily:T.font}}>🗑 מחק משימה</button>
        </div>
      </div>
    </div>
  );
}

function TaskSheetComp({task,labels,projects,T,onSave,onClose}){
  const[text,setText]=useState(task?.text||"");const[desc,setDesc]=useState(task?.description||"");const[dueDate,setDueDate]=useState(task?.dueDate||"");const[priority,setPriority]=useState(task?.priority||5);const[projectId,setProjectId]=useState(task?.projectId||"inbox");const[selLabels,setSelLabels]=useState(task?.labels||[]);const[tab,setTab]=useState("main");const[err,setErr]=useState("");
  const ref=useRef();useEffect(()=>{setTimeout(()=>ref.current?.focus(),100);},[]);
  const togLabel=(id)=>setSelLabels(p=>p.includes(id)?p.filter(l=>l!==id):[...p,id]);
  const save=()=>{if(!text.trim())return setErr("יש להזין שם");onSave({text,description:desc,dueDate,priority,projectId,labels:selLabels});};
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",zIndex:300,display:"flex",alignItems:"flex-end",backdropFilter:"blur(4px)"}}>
      <div className="su" style={{background:T.card,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"88vh",overflowY:"auto",direction:"rtl",fontFamily:T.font}}>
        <div style={{width:40,height:4,background:T.border,borderRadius:2,margin:"10px auto 0"}}/>
        <div style={{display:"flex",borderBottom:`1px solid ${T.border}`,padding:"0 14px"}}>
          {[["main","✏️ משימה"],["labels","🏷️"],["project","📁"],["priority","🚩"]].map(([t,lb])=><button key={t} onClick={()=>setTab(t)} style={{flex:1,padding:"11px 4px 9px",border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:tab===t?800:500,color:tab===t?T.accent:T.text3,borderBottom:tab===t?`2.5px solid ${T.accent}`:"2.5px solid transparent",fontFamily:T.font}}>{lb}</button>)}
        </div>
        <div style={{padding:"16px 16px 30px"}}>
          {tab==="main"&&<>
            <input ref={ref} value={text} onChange={e=>{setText(e.target.value);setErr("");}} placeholder="שם המשימה" style={{width:"100%",border:"none",borderBottom:`2px solid ${err?"#E53E3E":T.border}`,padding:"8px 0 10px",fontSize:17,fontWeight:700,outline:"none",color:"#000",marginBottom:12,fontFamily:T.font}} onFocus={e=>e.target.style.borderBottomColor=T.accent} onBlur={e=>e.target.style.borderBottomColor=err?"#E53E3E":T.border}/>
            {err&&<div style={{color:"#E53E3E",fontSize:12,marginBottom:8}}>⚠️ {err}</div>}
            <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder="תיאור..." rows={2} style={{width:"100%",border:`1.5px solid ${T.border}`,borderRadius:10,padding:"8px 10px",fontSize:13,outline:"none",resize:"none",color:"#000",marginBottom:14,background:T.bg,fontFamily:T.font}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>
            <label style={{fontSize:12,color:T.text3,fontWeight:700,display:"block",marginBottom:5}}>📅 תאריך יעד</label>
            <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} style={{border:`1.5px solid ${T.border}`,borderRadius:10,padding:"8px 10px",fontSize:14,outline:"none",width:"100%",color:"#000",background:T.bg}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>
          </>}
          {tab==="labels"&&<div style={{display:"flex",flexWrap:"wrap",gap:8}}>{labels.map(l=><button key={l.id} onClick={()=>togLabel(l.id)} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",border:`2px solid ${selLabels.includes(l.id)?l.color:T.border}`,borderRadius:20,background:selLabels.includes(l.id)?l.color+"15":T.bg,cursor:"pointer"}}><span style={{width:10,height:10,borderRadius:"50%",background:l.color}}/><span style={{fontSize:13,color:selLabels.includes(l.id)?l.color:"#000",fontWeight:selLabels.includes(l.id)?700:400}}>{l.name}</span>{selLabels.includes(l.id)&&<span style={{color:l.color,fontSize:11}}>✓</span>}</button>)}</div>}
          {tab==="project"&&<div style={{display:"flex",flexDirection:"column",gap:8}}>{projects.map(p=><button key={p.id} onClick={()=>setProjectId(p.id)} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",border:`2px solid ${projectId===p.id?p.color:T.border}`,borderRadius:12,background:projectId===p.id?p.color+"10":T.bg,cursor:"pointer"}}><span style={{fontSize:18}}>{p.icon}</span><span style={{flex:1,fontSize:14,fontWeight:projectId===p.id?700:400,color:projectId===p.id?p.color:"#000",fontFamily:T.font}}>{p.name}</span>{projectId===p.id&&<span style={{color:p.color,fontWeight:700}}>✓</span>}</button>)}</div>}
          {tab==="priority"&&<div style={{display:"flex",flexDirection:"column",gap:8}}>{PRIORITIES.map(p=><button key={p.level} onClick={()=>setPriority(p.level)} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",border:`2px solid ${priority===p.level?p.color:T.border}`,borderRadius:12,background:priority===p.level?p.bg:T.bg,cursor:"pointer"}}><span style={{width:13,height:13,borderRadius:"50%",background:p.color,flexShrink:0}}/><span style={{flex:1,fontSize:14,fontWeight:priority===p.level?700:400,color:priority===p.level?p.color:"#000",fontFamily:T.font}}>{p.label}</span>{priority===p.level&&<span style={{color:p.color,fontWeight:700}}>✓</span>}</button>)}</div>}
          <div style={{display:"flex",gap:10,marginTop:16}}>
            <button onClick={onClose} style={{flex:1,padding:"12px",border:`1.5px solid ${T.border}`,borderRadius:12,background:T.bg,fontSize:14,cursor:"pointer",color:"#000",fontWeight:600,fontFamily:T.font}}>ביטול</button>
            <button onClick={save} style={{flex:2,padding:"12px",border:"none",borderRadius:12,background:T.grad,fontSize:15,fontWeight:800,color:"#fff",cursor:"pointer",fontFamily:T.font}}>{task?"שמור ✓":"הוסף ✓"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarComp({T,projects,labels,taskView,setTaskView,counts,onManageLabels,onManageProjects,onProfile,onWidget,onLogout,user,streak}){
  const item=(v,icon,label,count,color)=>{const active=taskView===v;return(<button key={v} onClick={()=>setTaskView(v)} style={{display:"flex",alignItems:"center",gap:11,width:"100%",padding:"10px 18px",background:active?T.accent+"15":"none",border:"none",cursor:"pointer",color:active?T.accent:"#000",fontWeight:active?700:400,fontSize:14,textAlign:"right",borderRight:`3px solid ${active?T.accent:"transparent"}`,transition:"all .15s",fontFamily:T.font}}><span style={{fontSize:17,color:color||(active?T.accent:T.text3)}}>{icon}</span><span style={{flex:1}}>{label}</span>{count>0&&<span style={{background:active?T.accent:T.border,color:active?"#fff":T.text3,borderRadius:10,padding:"1px 8px",fontSize:11,fontWeight:700}}>{count}</span>}</button>);};
  return(
    <div className="si" style={{width:285,background:T.card,height:"100%",overflow:"auto",boxShadow:"-6px 0 28px rgba(0,0,0,0.1)",display:"flex",flexDirection:"column",direction:"rtl",fontFamily:T.font}}>
      <div style={{background:T.headerBg,padding:"36px 18px 18px"}}>
        <div style={{display:"flex",alignItems:"center",gap:11,marginBottom:12}}>
          <div style={{width:46,height:46,borderRadius:"50%",overflow:"hidden",border:"2.5px solid rgba(255,255,255,0.35)",flexShrink:0,background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,color:"#fff",cursor:"pointer"}} onClick={onProfile}>
            {user?.avatar?<img src={user.avatar} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="פרופיל"/>:(user?.name?.[0]||"👤")}
          </div>
          <div><div style={{color:"#fff",fontWeight:800,fontSize:15}}>{user?.name}</div><div style={{color:"rgba(255,255,255,0.6)",fontSize:11}}>{user?.email}</div></div>
        </div>
        <div style={{background:"rgba(255,255,255,0.14)",borderRadius:10,padding:"8px 12px",display:"flex",alignItems:"center",gap:8,cursor:"pointer"}} onClick={onWidget}>
          <span style={{fontSize:18}}>🔥</span><div><div style={{color:"#FFE066",fontWeight:900,fontSize:16,lineHeight:1}}>{streak.count} ימים</div><div style={{color:"rgba(255,255,255,0.55)",fontSize:11}}>רצף יומי</div></div>
          {user?.isPro&&<span style={{marginRight:"auto",fontSize:10,background:"rgba(255,255,255,0.2)",color:"#fff",borderRadius:6,padding:"2px 7px",fontWeight:700}}>✦ PRO</span>}
        </div>
      </div>
      <nav style={{paddingTop:6,flex:1}}>
        {item("myday","☀️","היום שלי",counts.myDay,"#F59E0B")}
        {item("important","⭐","חשוב",counts.important,"#F59E0B")}
        {item("planned","📅","מתוכנן",counts.planned,"#48BB78")}
        {item("inbox","📥","Inbox",counts.inbox)}
        {item("all","✅","כל המשימות",0)}
        <div style={{borderTop:`1px solid ${T.border}`,margin:"6px 0"}}/>
        <div style={{padding:"4px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:11,color:T.text3,fontWeight:800,letterSpacing:0.4}}>פרויקטים</span><button onClick={onManageProjects} style={{background:"none",border:"none",color:T.accent,fontSize:12,cursor:"pointer",fontWeight:700}}>+ ערוך</button></div>
        {projects.map(p=>item("project:"+p.id,p.icon,p.name,0,p.color))}
        <div style={{borderTop:`1px solid ${T.border}`,margin:"6px 0"}}/>
        <div style={{padding:"4px 18px",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontSize:11,color:T.text3,fontWeight:800,letterSpacing:0.4}}>תגיות</span><button onClick={onManageLabels} style={{background:"none",border:"none",color:T.accent,fontSize:12,cursor:"pointer",fontWeight:700}}>+ ערוך</button></div>
        {labels.map(l=>item("label:"+l.id,"🏷️",l.name,0,l.color))}
      </nav>
      <div style={{borderTop:`1px solid ${T.border}`,padding:"6px 0 22px"}}>
        <button onClick={onProfile} style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"10px 18px",background:"none",border:"none",cursor:"pointer",color:"#000",fontSize:14,fontFamily:T.font}}><span style={{fontSize:17}}>👤</span> עריכת חשבון</button>
        <button onClick={onWidget} style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"10px 18px",background:"none",border:"none",cursor:"pointer",color:"#000",fontSize:14,fontFamily:T.font}}><span style={{fontSize:17}}>📱</span> Widget</button>
        <button onClick={onLogout} style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"10px 18px",background:"none",border:"none",cursor:"pointer",color:"#E53E3E",fontSize:14,fontFamily:T.font,fontWeight:600}}><span style={{fontSize:17}}>🚪</span> התנתק</button>
      </div>
    </div>
  );
}

function ProfileSheetComp({user,T,onUpdate,onClose,onLogout}){
  const[name,setName]=useState(user?.name||"");const[email,setEmail]=useState(user?.email||"");const[avatar,setAvatar]=useState(user?.avatar||null);const[saved,setSaved]=useState(false);
  const fileRef=useRef();
  const handleImg=(e)=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>setAvatar(ev.target.result);r.readAsDataURL(f);};
  const save=()=>{if(!name.trim()||!email.includes("@"))return;onUpdate({name:name.trim(),email:email.trim(),avatar});setSaved(true);setTimeout(()=>{setSaved(false);onClose();},900);};
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",zIndex:300,display:"flex",alignItems:"flex-end",backdropFilter:"blur(4px)",fontFamily:T.font}}>
      <div className="su" style={{background:T.card,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"85vh",overflowY:"auto",padding:"18px 18px 34px",direction:"rtl"}}>
        <div style={{width:40,height:4,background:T.border,borderRadius:2,margin:"0 auto 14px"}}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}><h2 style={{fontSize:18,fontWeight:800,color:"#000"}}>👤 עריכת חשבון</h2><button onClick={onClose} style={{background:"none",border:"none",fontSize:21,color:T.text3,cursor:"pointer"}}>×</button></div>
        <div style={{display:"flex",justifyContent:"center",marginBottom:8}}>
          <div style={{position:"relative",cursor:"pointer"}} onClick={()=>fileRef.current?.click()}>
            <div style={{width:78,height:78,borderRadius:"50%",background:T.grad,display:"flex",alignItems:"center",justifyContent:"center",fontSize:32,color:"#fff",fontWeight:800,overflow:"hidden",border:`3px solid ${T.accent}`}}>
              {avatar?<img src={avatar} style={{width:"100%",height:"100%",objectFit:"cover"}} alt="avatar"/>:(name?.[0]||"?")}
            </div>
            <div style={{position:"absolute",bottom:0,left:0,width:24,height:24,background:T.accent,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",border:`2px solid ${T.card}`,fontSize:13}}>📷</div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleImg} style={{display:"none"}}/>
        </div>
        <p style={{textAlign:"center",fontSize:12,color:T.text3,marginBottom:16}}>לחץ לשינוי תמונת פרופיל</p>
        {[["שם מלא","ישראל ישראלי",name,setName,"text"],["אימייל","me@email.com",email,setEmail,"email"]].map(([lb,ph,v,s,tp])=>(
          <div key={lb} style={{marginBottom:13}}><label style={{fontSize:12,color:T.text3,fontWeight:700,display:"block",marginBottom:5}}>{lb}</label><input value={v} onChange={e=>s(e.target.value)} placeholder={ph} type={tp} dir={tp==="email"?"ltr":"rtl"} style={{width:"100%",border:`2px solid ${T.border}`,borderRadius:10,padding:"10px 13px",fontSize:15,outline:"none",color:"#000",background:T.bg,fontFamily:T.font,transition:"border .2s"}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/></div>
        ))}
        {user?.isPro&&<div style={{background:T.accent+"12",borderRadius:12,padding:"11px 14px",marginBottom:16,border:`1px solid ${T.accent}25`,display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:20}}>✦</span><div><div style={{fontSize:13,fontWeight:800,color:T.accent}}>חשבון Pro פעיל</div><div style={{fontSize:11,color:T.text3}}>גישה לכל הפיצ'רים</div></div></div>}
        <button onClick={save} style={{width:"100%",background:saved?"#48BB78":T.grad,color:"#fff",border:"none",borderRadius:12,padding:13,fontSize:15,fontWeight:800,cursor:"pointer",transition:"background .3s",fontFamily:T.font,marginBottom:10}}>{saved?"✓ נשמר!":"שמור שינויים"}</button>
        <button onClick={()=>{onLogout();onClose();}} style={{width:"100%",padding:12,border:`1.5px solid #FCA5A5`,borderRadius:12,background:"#FFF5F5",color:"#E53E3E",cursor:"pointer",fontWeight:700,fontSize:14,fontFamily:T.font}}>🚪 התנתק מהחשבון</button>
      </div>
    </div>
  );
}

function LabelMgrComp({labels,T,onAdd,onDelete,onClose}){
  const[name,setName]=useState("");const[color,setColor]=useState("#6C63FF");
  const add=()=>{if(!name.trim())return;onAdd({name:name.trim(),color});setName("");};
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",zIndex:300,display:"flex",alignItems:"flex-end",backdropFilter:"blur(4px)",fontFamily:T.font}}>
      <div className="su" style={{background:T.card,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"78vh",overflowY:"auto",padding:"18px 18px 34px",direction:"rtl"}}>
        <div style={{width:40,height:4,background:T.border,borderRadius:2,margin:"0 auto 14px"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h2 style={{fontSize:17,fontWeight:800,color:"#000"}}>🏷️ ניהול תגיות</h2><button onClick={onClose} style={{background:"none",border:"none",fontSize:21,color:T.text3,cursor:"pointer"}}>×</button></div>
        {labels.map(l=><div key={l.id} style={{display:"flex",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.border}`,gap:10}}><span style={{width:13,height:13,borderRadius:"50%",background:l.color,flexShrink:0}}/><span style={{flex:1,fontSize:14,color:"#000"}}>{l.name}</span><button onClick={()=>onDelete(l.id)} style={{background:"none",border:"none",color:T.text3,fontSize:18,cursor:"pointer"}}>🗑</button></div>)}
        <div style={{display:"flex",gap:8,marginTop:16,alignItems:"center"}}>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="שם תגית" onKeyDown={e=>e.key==="Enter"&&add()} style={{flex:1,border:`1.5px solid ${T.border}`,borderRadius:10,padding:"9px 11px",fontSize:14,outline:"none",color:"#000",background:T.bg,fontFamily:T.font}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>
          <input type="color" value={color} onChange={e=>setColor(e.target.value)} style={{width:38,height:38,borderRadius:8,border:`1.5px solid ${T.border}`,cursor:"pointer",padding:2}}/>
          <button onClick={add} style={{background:T.grad,color:"#fff",border:"none",borderRadius:10,padding:"9px 14px",fontWeight:700,cursor:"pointer",fontSize:14,fontFamily:T.font}}>+ הוסף</button>
        </div>
      </div>
    </div>
  );
}

function ProjMgrComp({projects,T,onAdd,onDelete,onClose}){
  const[name,setName]=useState("");const[color,setColor]=useState("#6C63FF");const[icon,setIcon]=useState("📋");
  const add=()=>{if(!name.trim())return;onAdd({name:name.trim(),color,icon});setName("");};
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",zIndex:300,display:"flex",alignItems:"flex-end",backdropFilter:"blur(4px)",fontFamily:T.font}}>
      <div className="su" style={{background:T.card,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"78vh",overflowY:"auto",padding:"18px 18px 34px",direction:"rtl"}}>
        <div style={{width:40,height:4,background:T.border,borderRadius:2,margin:"0 auto 14px"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h2 style={{fontSize:17,fontWeight:800,color:"#000"}}>📁 ניהול פרויקטים</h2><button onClick={onClose} style={{background:"none",border:"none",fontSize:21,color:T.text3,cursor:"pointer"}}>×</button></div>
        {projects.map(p=><div key={p.id} style={{display:"flex",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.border}`,gap:10}}><span style={{fontSize:18}}>{p.icon}</span><span style={{width:11,height:11,borderRadius:"50%",background:p.color,flexShrink:0}}/><span style={{flex:1,fontSize:14,color:"#000"}}>{p.name}</span>{p.id!=="inbox"&&<button onClick={()=>onDelete(p.id)} style={{background:"none",border:"none",color:T.text3,fontSize:18,cursor:"pointer"}}>🗑</button>}</div>)}
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:16,alignItems:"center"}}>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="שם פרויקט" onKeyDown={e=>e.key==="Enter"&&add()} style={{flex:1,minWidth:100,border:`1.5px solid ${T.border}`,borderRadius:10,padding:"9px 11px",fontSize:14,outline:"none",color:"#000",background:T.bg,fontFamily:T.font}} onFocus={e=>e.target.style.borderColor=T.accent} onBlur={e=>e.target.style.borderColor=T.border}/>
          <input value={icon} onChange={e=>setIcon(e.target.value)} placeholder="😀" style={{width:46,border:`1.5px solid ${T.border}`,borderRadius:10,padding:"9px 6px",fontSize:17,outline:"none",textAlign:"center",background:T.bg}}/>
          <input type="color" value={color} onChange={e=>setColor(e.target.value)} style={{width:38,height:38,borderRadius:8,border:`1.5px solid ${T.border}`,cursor:"pointer",padding:2}}/>
          <button onClick={add} style={{background:T.grad,color:"#fff",border:"none",borderRadius:10,padding:"9px 14px",fontWeight:700,cursor:"pointer",fontSize:14,fontFamily:T.font}}>+ הוסף</button>
        </div>
      </div>
    </div>
  );
}

function WidgetPanelComp({tasks,habits,T,streak,onClose}){
  const pending=tasks.filter(t=>!t.done).length;
  const todayH=habits.filter(h=>h.activeDays?.includes(TODAYdow));
  const doneH=todayH.filter(h=>!!h.completions?.[TODAY]).length;
  const[copied,setCopied]=useState(false);
  const widgetHTML=`<div style="font-family:sans-serif;background:${T.grad};border-radius:16px;padding:14px;color:#fff;width:160px;min-height:160px;"><div style="font-size:11px;opacity:.75;margin-bottom:6px">SuperTodo</div><div style="font-size:30px;font-weight:900;line-height:1">${pending}</div><div style="font-size:11px;opacity:.8;margin-bottom:10px">משימות פתוחות</div><div style="display:flex;gap:8px;align-items:center"><span>🔥</span><span style="font-weight:900;font-size:17px">${streak.count}</span></div>${todayH.length>0?`<div style="font-size:11px;margin-top:8px;opacity:.9">🔥 ${doneH}/${todayH.length} הרגלים</div>`:""}</div>`;
  const copy=()=>{try{navigator.clipboard.writeText(widgetHTML);}catch{}setCopied(true);setTimeout(()=>setCopied(false),2000);};
  return(
    <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.52)",zIndex:300,display:"flex",alignItems:"flex-end",backdropFilter:"blur(4px)",fontFamily:T.font}}>
      <div className="su" style={{background:T.card,borderRadius:"20px 20px 0 0",width:"100%",maxHeight:"85vh",overflowY:"auto",padding:"18px 18px 34px",direction:"rtl"}}>
        <div style={{width:40,height:4,background:T.border,borderRadius:2,margin:"0 auto 14px"}}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}><h2 style={{fontSize:18,fontWeight:800,color:"#000"}}>📱 Widget</h2><button onClick={onClose} style={{background:"none",border:"none",fontSize:21,color:T.text3,cursor:"pointer"}}>×</button></div>
        <div style={{display:"flex",justifyContent:"center",marginBottom:20}}>
          <div style={{background:T.grad,borderRadius:20,padding:18,color:"#fff",width:165,minHeight:165,boxShadow:"0 8px 32px rgba(0,0,0,0.18)"}}>
            <div style={{fontSize:11,opacity:.75,marginBottom:6}}>SuperTodo</div>
            <div style={{fontSize:32,fontWeight:900,lineHeight:1}}>{pending}</div>
            <div style={{fontSize:11,opacity:.8,marginBottom:12}}>משימות פתוחות</div>
            <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:18}}>🔥</span><span style={{fontWeight:900,fontSize:17}}>{streak.count}</span></div>
            {todayH.length>0&&<div style={{fontSize:11,marginTop:8,opacity:.9}}>🔥 {doneH}/{todayH.length} הרגלים</div>}
          </div>
        </div>
        <div style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:10,padding:10,fontSize:10,fontFamily:"monospace",color:T.text2,overflowX:"auto",whiteSpace:"pre-wrap",wordBreak:"break-all",lineHeight:1.6,direction:"ltr",maxHeight:90,overflowY:"auto",marginBottom:14}}>{widgetHTML}</div>
        <button onClick={copy} style={{width:"100%",background:copied?"#48BB78":T.grad,color:"#fff",border:"none",borderRadius:12,padding:13,fontSize:15,fontWeight:800,cursor:"pointer",transition:"background .3s",fontFamily:T.font}}>{copied?"✓ הועתק!":"📋 העתק קוד Widget"}</button>
      </div>
    </div>
  );
}
