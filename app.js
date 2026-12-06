// 1) Create a Supabase project and paste its Project URL and anon/public key below.
// Never put a Supabase service_role key in browser code.
const SUPABASE_URL = "https://pmddwuagymwgwwunppid.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_as7CeJPc9BNZJ9la9WjgRA_6bdjgqvj";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const $ = (id) => document.getElementById(id);
let supabaseClient = null;
let authMode = "signin";
let tasks = [];

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const dateLabel = (value) => new Date(value + "T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
const escapeHTML = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2400)}
function showMessage(id,msg){$(id).textContent=msg}
function setAuthMode(mode){
  authMode=mode;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.auth===mode));
  $("authTitle").textContent=mode==="signin"?"Welcome back":"Create your account";
  $("authSubmit").textContent=mode==="signin"?"Sign in":"Create account";
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setAuthMode(b.dataset.auth)));

function showApp(session){
  const loggedIn=!!session;
  $("authPanel").classList.toggle("hidden",loggedIn);
  $("appPanel").classList.toggle("hidden",!loggedIn);
  $("logoutBtn").classList.toggle("hidden",!loggedIn);
  if(loggedIn){$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});$("dateChip").textContent=dateLabel(todayISO());loadTasks();}
}
async function loadTasks(){
  const {data,error}=await supabaseClient.from("tasks").select("*").order("due_date",{ascending:true}).order("due_time",{ascending:true});
  if(error){toast("Could not load tasks: "+error.message);return}
  tasks=data||[];renderTasks();
}
function renderTasks(){
  const filter=$("filterSelect").value, today=todayISO();
  const visible=tasks.filter(t=>{
    if(filter==="completed")return t.status==="completed";
    if(filter==="active")return t.status!=="completed";
    return true;
  });
  const due=tasks.filter(t=>t.status!=="completed" && t.due_date<=today);
  $("totalCount").textContent=due.length;
  $("doneCount").textContent=tasks.filter(t=>t.status==="completed"&&t.due_date<=today).length;
  $("pendingCount").textContent=due.filter(t=>t.due_date===today).length;
  $("overdueCount").textContent=due.filter(t=>t.due_date<today).length;
  $("taskList").innerHTML=visible.map(t=>{
    const overdue=t.status!=="completed"&&t.due_date<today;
    const badge=t.status==="completed"?'<span class="badge done">Completed</span>':overdue?'<span class="badge">Carried forward</span>':t.due_date===today?'<span class="badge today">Today</span>':'<span class="badge today">Upcoming</span>';
    const when=dateLabel(t.due_date)+(t.due_time?" · "+t.due_time:"");
    return `<article class="task-card ${overdue?"overdue":""} ${t.status==="completed"?"completed":""}">
      <button class="check" data-action="toggle" data-id="${t.id}" aria-label="Mark ${t.status==="completed"?"pending":"completed"}">${t.status==="completed"?"✓":""}</button>
      <div class="task-main">
        <div class="task-top"><div><p class="task-title">${escapeHTML(t.task_title)}</p><p class="client">${escapeHTML(t.client_name)}${t.mobile?" · "+escapeHTML(t.mobile):""}</p></div>${badge}</div>
        <p class="task-meta">${when}</p>
        ${t.remarks?`<p class="remarks-view">${escapeHTML(t.remarks)}</p>`:""}
        <div class="task-actions">
          <button class="text-btn" data-action="edit" data-id="${t.id}">Edit</button>
          ${t.status!=="completed"?`<button class="text-btn" data-action="tomorrow" data-id="${t.id}">Move to tomorrow</button>`:""}
          <button class="text-btn danger" data-action="delete" data-id="${t.id}">Delete</button>
        </div>
      </div></article>`;
  }).join("");
  $("emptyState").classList.toggle("hidden",visible.length>0);
}
$("filterSelect").addEventListener("change",renderTasks);

function resetForm(){
  $("taskForm").reset();$("taskId").value="";$("dueDate").value=todayISO();
  $("formTitle").textContent="Add a follow-up";$("saveBtn").textContent="Save task";$("cancelEdit").classList.add("hidden");
}
$("cancelEdit").addEventListener("click",resetForm);
$("taskForm").addEventListener("submit",async e=>{
  e.preventDefault();showMessage("taskMessage","");
  const id=$("taskId").value;
  const payload={client_name:$("clientName").value.trim(),mobile:$("mobile").value.trim()||null,task_title:$("taskTitle").value.trim(),due_date:$("dueDate").value,due_time:$("dueTime").value||null,remarks:$("remarks").value.trim()||null};
  if(!payload.client_name||!payload.task_title||!payload.due_date)return;
  let result;
  if(id)result=await supabaseClient.from("tasks").update(payload).eq("id",id);
  else result=await supabaseClient.from("tasks").insert(payload);
  if(result.error){showMessage("taskMessage",result.error.message);return}
  resetForm();await loadTasks();toast(id?"Task updated":"Task saved");
});
$("taskList").addEventListener("click",async e=>{
  const b=e.target.closest("button[data-action]");if(!b)return;
  const task=tasks.find(t=>String(t.id)===b.dataset.id);if(!task)return;
  const action=b.dataset.action;
  if(action==="edit"){
    $("taskId").value=task.id;$("clientName").value=task.client_name;$("mobile").value=task.mobile||"";
    $("taskTitle").value=task.task_title;$("dueDate").value=task.due_date;$("dueTime").value=task.due_time||"";$("remarks").value=task.remarks||"";
    $("formTitle").textContent="Edit follow-up";$("saveBtn").textContent="Update task";$("cancelEdit").classList.remove("hidden");
    window.scrollTo({top:0,behavior:"smooth"});return;
  }
  if(action==="delete"&&!confirm("Delete this follow-up permanently?"))return;
  let result;
  if(action==="toggle")result=await supabaseClient.from("tasks").update({status:task.status==="completed"?"pending":"completed"}).eq("id",task.id);
  if(action==="tomorrow"){const d=new Date(task.due_date+"T00:00:00");d.setDate(d.getDate()+1);const next=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;result=await supabaseClient.from("tasks").update({due_date:next}).eq("id",task.id)}
  if(action==="delete")result=await supabaseClient.from("tasks").delete().eq("id",task.id);
  if(result?.error){toast(result.error.message);return}await loadTasks();toast(action==="toggle"?"Task status updated":action==="tomorrow"?"Moved to tomorrow":"Task deleted");
});
$("authForm").addEventListener("submit",async e=>{
  e.preventDefault();showMessage("authMessage","");
  if(!configured){showMessage("authMessage","First add your Supabase URL and anon key in app.js.");return}
  const email=$("email").value.trim(),password=$("password").value;
  const result=authMode==="signin"?await supabaseClient.auth.signInWithPassword({email,password}):await supabaseClient.auth.signUp({email,password});
  if(result.error){showMessage("authMessage",result.error.message);return}
  if(authMode==="signup"&&!result.data.session){showMessage("authMessage","Account created. Check your email to confirm, then sign in.");return}
  showApp(result.data.session);
});
$("logoutBtn").addEventListener("click",async()=>{await supabaseClient.auth.signOut();showApp(null);toast("Signed out")});

if(!configured){$("setupNotice").classList.remove("hidden");}
else{
  supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  supabaseClient.auth.getSession().then(({data})=>showApp(data.session));
  supabaseClient.auth.onAuthStateChange((_event,session)=>showApp(session));
}
resetForm();
