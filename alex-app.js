import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const SUPABASE_URL="https://jnknqdezpfvdikhutsqg.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_v3D3xpQiTeMlEW4PWQ1f6A_f17C48KQ";
const db=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=id=>document.getElementById(id);
let currentUser=null, selectedId=null, handoffs=[];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const when=s=>new Date(s).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"});
function statusClass(s){return s==="completed"||s==="owner_replied"?"done":s==="in_progress"?"progress":"open"}
function setWorkspace(user){currentUser=user;$("loginCard").classList.toggle("hidden",!!user);$("workspace").classList.toggle("hidden",!user);$("signout").classList.toggle("hidden",!user);$("connection").textContent=user?("Signed in · "+(user.email||"owner")):"Not signed in";}
async function refreshAll(){
 if(!currentUser)return;
 const [h,m,a]=await Promise.all([
  db.from("handoff_items").select("*").order("created_at",{ascending:false}).limit(100),
  db.from("handoff_messages").select("*").eq("sender","owner").order("created_at",{ascending:false}).limit(30),
  db.from("audit_events").select("*").order("created_at",{ascending:false}).limit(30)
 ]);
 if(h.error||m.error||a.error){$("connection").textContent="Database error";$("handoffs").innerHTML='<p class="error">'+esc((h.error||m.error||a.error).message)+'</p>';return;}
 handoffs=h.data||[];
 $("handoffs").innerHTML=handoffs.length?handoffs.map(x=>'<div class="item"><div class="row"><h4>'+esc(x.title)+'</h4><span class="status '+statusClass(x.status)+'">'+esc(x.status.replaceAll("_"," "))+'</span></div><p>'+esc(x.details)+'</p><div class="row"><small class="muted">'+esc(x.category)+' · '+when(x.created_at)+'</small><button class="btn" data-open="'+x.id+'">Open</button></div></div>').join(""):'<p class="muted">No owner actions are waiting. When Alex creates a blocker, it will appear here.</p>';
 document.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>openHandoff(b.dataset.open)));
 $("ownerMessages").innerHTML=(m.data||[]).length?m.data.map(x=>'<div class="message owner"><div class="meta">'+when(x.created_at)+'</div>'+esc(x.body)+'</div>').join(""):'<p class="muted">No owner messages yet.</p>';
 $("audit").innerHTML=(a.data||[]).length?a.data.map(x=>'<div class="item"><div class="meta">'+when(x.created_at)+' · '+esc(x.actor)+'</div><p>'+esc(x.summary)+'</p></div>').join(""):'<p class="muted">No activity yet.</p>';
 if(selectedId)openHandoff(selectedId);
}
async function openHandoff(id){
 selectedId=id;const item=handoffs.find(x=>x.id===id);if(!item)return;
 $("selectedStatus").className="status "+statusClass(item.status);$("selectedStatus").textContent=item.status.replaceAll("_"," ");
 const {data,error}=await db.from("handoff_messages").select("*").eq("handoff_id",id).order("created_at",{ascending:true});
 if(error){$("selected").innerHTML='<p class="error">'+esc(error.message)+'</p>';return;}
 $("selected").innerHTML='<h4>'+esc(item.title)+'</h4><p class="muted">'+esc(item.category)+' · Priority: '+esc(item.priority)+' · Created '+when(item.created_at)+'</p><p>'+esc(item.details)+'</p><div>'+((data||[]).map(x=>'<div class="message '+(x.sender==="owner"?"owner":"")+'"><div class="meta">'+esc(x.sender)+' · '+when(x.created_at)+'</div>'+esc(x.body)+'</div>').join(""))+'</div><form id="replyForm"><label>Your reply / decision</label><textarea id="replyBody" class="field" rows="3" maxlength="5000" required placeholder="Give Alex the decision or clarification…"></textarea><div class="row" style="margin-top:9px"><button class="btn primary" type="submit">Send reply</button><button class="btn" type="button" id="markDone">Mark completed</button></div><p id="replyError" class="error"></p></form>';
 $("replyForm").addEventListener("submit",async e=>{e.preventDefault();const body=$("replyBody").value.trim();if(!body)return;const {error}=await db.from("handoff_messages").insert({owner_id:currentUser.id,handoff_id:id,sender:"owner",body});if(error){$("replyError").textContent=error.message;return;}await db.from("handoff_items").update({status:"owner_replied"}).eq("id",id);await db.from("workflow_runs").update({state:"ready_to_resume"}).eq("waiting_on_handoff_id",id);await audit("owner_replied","handoff_item",id,"Owner replied to: "+item.title);await refreshAll();});
 $("markDone").addEventListener("click",async()=>{const {error}=await db.from("handoff_items").update({status:"completed",resolved_at:new Date().toISOString()}).eq("id",id);if(error){$("replyError").textContent=error.message;return;}await db.from("workflow_runs").update({state:"ready_to_resume"}).eq("waiting_on_handoff_id",id);await audit("handoff_completed","handoff_item",id,"Owner marked completed: "+item.title);await refreshAll();});
}
async function audit(type,entity,id,summary){await db.from("audit_events").insert({owner_id:currentUser.id,actor:"owner",event_type:type,entity_type:entity,entity_id:id,summary});}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginError").textContent="";const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error){$("loginError").textContent=error.message;return;}setWorkspace(data.user);await refreshAll();});
$("messageForm").addEventListener("submit",async e=>{e.preventDefault();$("messageError").textContent="";const title=$("messageTitle").value.trim(),body=$("messageBody").value.trim();if(!title||!body)return;const {data,error}=await db.from("handoff_items").insert({owner_id:currentUser.id,title,details:body,category:"other",status:"owner_replied",priority:"normal",requires_owner:false}).select().single();if(error){$("messageError").textContent=error.message;return;}await db.from("handoff_messages").insert({owner_id:currentUser.id,handoff_id:data.id,sender:"owner",body});await audit("owner_message_sent","handoff_item",data.id,"Owner sent Alex a message: "+title);e.target.reset();await refreshAll();});
$("refresh").addEventListener("click",refreshAll);
$("signout").addEventListener("click",async()=>{await db.auth.signOut();selectedId=null;setWorkspace(null);});
db.auth.onAuthStateChange((_event,session)=>{if(session?.user){setWorkspace(session.user);refreshAll();}else setWorkspace(null);});
const {data:{session}}=await db.auth.getSession();setWorkspace(session?.user||null);if(session?.user)await refreshAll();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/service-worker.js").catch(()=>{}));
