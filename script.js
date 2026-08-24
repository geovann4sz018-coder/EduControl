const KEY="educontrol_data_v1";
const defaultData={
 students:[
  {id:1,name:"Ana Beatriz Souza",cpf:"123.456.789-00",className:"2º Desenvolvimento de Sistemas",guardian:"Mariana Souza",phone:"(61) 99999-1111"},
  {id:2,name:"Carlos Eduardo Lima",cpf:"234.567.890-11",className:"1º Desenvolvimento de Sistemas",guardian:"João Lima",phone:"(61) 98888-2222"},
  {id:3,name:"Julia Martins",cpf:"345.678.901-22",className:"2º Administração",guardian:"Patrícia Martins",phone:"(61) 97777-3333"},
  {id:4,name:"Lucas Almeida",cpf:"456.789.012-33",className:"3º Desenvolvimento de Sistemas",guardian:"Renata Almeida",phone:"(61) 96666-4444"}
 ],
 warnings:[
  {id:1,studentId:1,date:"2026-08-21",reason:"Uso inadequado do celular",severity:"Leve",description:"Uso do aparelho durante a aula sem autorização."},
  {id:2,studentId:2,date:"2026-08-19",reason:"Atraso recorrente",severity:"Média",description:"Chegada após o início da aula em três ocasiões."},
  {id:3,studentId:3,date:"2026-08-14",reason:"Comportamento inadequado",severity:"Grave",description:"Ocorrência registrada pela coordenação."}
 ]};
let data=JSON.parse(localStorage.getItem(KEY)||"null")||defaultData;
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
function save(){localStorage.setItem(KEY,JSON.stringify(data));}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function student(id){return data.students.find(s=>s.id===Number(id))}
function formatDate(d){return new Date(d+"T12:00:00").toLocaleDateString("pt-BR")}
function openModal(id){$("#"+id).classList.add("open")}
function closeModals(){$$(".modal").forEach(m=>m.classList.remove("open"))}
function showPage(id){$$(".page").forEach(p=>p.classList.toggle("active",p.id===id));$$(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.page===id));window.scrollTo(0,0)}
function render(){
 $("#statStudents").textContent=data.students.length;
 $("#statWarnings").textContent=data.warnings.length;
 const month=new Date().toISOString().slice(0,7); $("#statMonth").textContent=data.warnings.filter(w=>w.date.startsWith(month)).length;
 $("#statGuardians").textContent=new Set(data.students.map(s=>s.phone)).size;
 renderRecent();renderStudents();renderWarnings();renderGuardians();populateStudentSelect();populateClasses();
}
function renderRecent(){
 const ws=[...data.warnings].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
 $("#recentWarnings").innerHTML=ws.length?ws.map(w=>`<div class="list-item"><div><strong>${student(w.studentId)?.name||"Aluno removido"}</strong><div class="muted">${w.reason} • ${formatDate(w.date)}</div></div><span class="badge ${w.severity.toLowerCase()}">${w.severity}</span></div>`).join(""):`<div class="muted" style="padding:18px 0">Nenhuma advertência registrada.</div>`;
 $("#recentStudents").innerHTML=data.students.slice(-4).reverse().map(s=>`<div class="list-item"><div><strong>${s.name}</strong><div class="muted">${s.className}</div></div><span class="muted">${data.warnings.filter(w=>w.studentId===s.id).length} adv.</span></div>`).join("");
}
function renderStudents(){
 const q=($("#studentSearch")?.value||$("#globalSearch").value).toLowerCase();
 const cls=$("#classFilter")?.value||"";
 const rows=data.students.filter(s=>(!q||(s.name+" "+s.cpf).toLowerCase().includes(q))&&(!cls||s.className===cls));
 $("#studentsTable").innerHTML=rows.length?rows.map(s=>`<tr><td><strong>${s.name}</strong></td><td>${s.cpf}</td><td>${s.className}</td><td>${data.warnings.filter(w=>w.studentId===s.id).length}</td><td>${s.guardian}</td><td><div class="actions"><button class="small-btn" onclick="editStudent(${s.id})">✏️</button><button class="small-btn" onclick="deleteStudent(${s.id})">🗑️</button></div></td></tr>`).join(""):`<tr><td colspan="6" class="muted">Nenhum aluno encontrado.</td></tr>`;
}
function renderWarnings(){
 const q=($("#warningSearch")?.value||$("#globalSearch").value).toLowerCase(), sev=$("#severityFilter")?.value||"";
 const rows=data.warnings.filter(w=>{const s=student(w.studentId);return(!q||((s?.name||"")+" "+w.reason).toLowerCase().includes(q))&&(!sev||w.severity===sev)});
 $("#warningsTable").innerHTML=rows.length?rows.sort((a,b)=>b.date.localeCompare(a.date)).map(w=>`<tr><td><strong>${student(w.studentId)?.name||"Aluno removido"}</strong></td><td>${formatDate(w.date)}</td><td>${w.reason}</td><td><span class="badge ${w.severity.toLowerCase()}">${w.severity}</span></td><td>${w.description}</td><td><button class="small-btn" onclick="deleteWarning(${w.id})">🗑️</button></td></tr>`).join(""):`<tr><td colspan="6" class="muted">Nenhuma advertência encontrada.</td></tr>`;
}
function renderGuardians(){
 $("#guardiansGrid").innerHTML=data.students.map(s=>`<div class="guardian card"><div class="guardian-head"><div class="avatar">${s.guardian.split(" ").map(x=>x[0]).slice(0,2).join("")}</div><div><h3>${s.guardian}</h3><p>Responsável por ${s.name}</p></div></div><p style="margin-top:16px">📞 ${s.phone}</p><a class="wa" target="_blank" href="https://wa.me/55${s.phone.replace(/\D/g,"")}">💬 Conversar no WhatsApp</a></div>`).join("");
}
function populateStudentSelect(){const el=$("#warningStudent");el.innerHTML=data.students.map(s=>`<option value="${s.id}">${s.name} — ${s.className}</option>`).join("")}
function populateClasses(){const el=$("#classFilter");if(!el)return;const old=el.value;el.innerHTML='<option value="">Todas as turmas</option>'+[...new Set(data.students.map(s=>s.className))].map(c=>`<option>${c}</option>`).join("");el.value=old}
function editStudent(id){
 const s=student(id);$("#studentModalTitle").textContent="Editar aluno";$("#studentId").value=s.id;$("#studentName").value=s.name;$("#studentCpf").value=s.cpf;$("#studentClass").value=s.className;$("#studentGuardian").value=s.guardian;$("#studentPhone").value=s.phone;openModal("studentModal");
}
function deleteStudent(id){if(!confirm("Excluir este aluno? As advertências dele também serão removidas."))return;data.students=data.students.filter(s=>s.id!==id);data.warnings=data.warnings.filter(w=>w.studentId!==id);save();render();toast("Aluno excluído.")}
function deleteWarning(id){if(!confirm("Excluir esta advertência?"))return;data.warnings=data.warnings.filter(w=>w.id!==id);save();render();toast("Advertência excluída.")}
$$(".nav-btn").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
$$("[data-open]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.open==="studentModal")$("#studentForm").reset();$("#studentId").value="";$("#studentModalTitle").textContent="Novo aluno";if(b.dataset.open==="warningModal"){$("#warningForm").reset();$("#warningDate").value=new Date().toISOString().slice(0,10)}openModal(b.dataset.open)}));
$$("[data-close]").forEach(b=>b.addEventListener("click",closeModals));
$$(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModals()}));
$("#studentForm").addEventListener("submit",e=>{e.preventDefault();const id=Number($("#studentId").value), obj={id:id||Date.now(),name:$("#studentName").value.trim(),cpf:$("#studentCpf").value.trim(),className:$("#studentClass").value.trim(),guardian:$("#studentGuardian").value.trim(),phone:$("#studentPhone").value.trim()};if(id){data.students=data.students.map(s=>s.id===id?obj:s);toast("Aluno atualizado!")}else{data.students.push(obj);toast("Aluno cadastrado!")}save();closeModals();render()});
$("#warningForm").addEventListener("submit",e=>{e.preventDefault();data.warnings.push({id:Date.now(),studentId:Number($("#warningStudent").value),date:$("#warningDate").value,reason:$("#warningReason").value.trim(),severity:$("#warningSeverity").value,description:$("#warningDescription").value.trim()});save();closeModals();render();toast("Advertência registrada!")});
["studentSearch","classFilter","warningSearch","severityFilter"].forEach(id=>$("#"+id)?.addEventListener("input",render));
$("#globalSearch").addEventListener("input",()=>{if($("#alunos").classList.contains("active"))renderStudents();else if($("#advertencias").classList.contains("active"))renderWarnings()});
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");$("#darkMode").checked=document.body.classList.contains("dark");localStorage.setItem("dark",document.body.classList.contains("dark"))});
$("#darkMode").addEventListener("change",e=>{document.body.classList.toggle("dark",e.target.checked);localStorage.setItem("dark",e.target.checked)});
$("#accentColor").addEventListener("input",e=>{document.documentElement.style.setProperty("--accent",e.target.value);localStorage.setItem("accent",e.target.value)});
$("#searchColor").addEventListener("input",e=>{document.documentElement.style.setProperty("--search",e.target.value);localStorage.setItem("search",e.target.value)});
$("#resetSettings").addEventListener("click",()=>{localStorage.removeItem("dark");localStorage.removeItem("accent");localStorage.removeItem("search");document.body.classList.remove("dark");document.documentElement.style.setProperty("--accent","#4f46e5");document.documentElement.style.setProperty("--search","#f1f5f9");$("#darkMode").checked=false;$("#accentColor").value="#4f46e5";$("#searchColor").value="#f1f5f9";toast("Configurações restauradas.")});
(function init(){const dark=localStorage.getItem("dark")==="true",accent=localStorage.getItem("accent"),search=localStorage.getItem("search");document.body.classList.toggle("dark",dark);$("#darkMode").checked=dark;if(accent){document.documentElement.style.setProperty("--accent",accent);$("#accentColor").value=accent}if(search){document.documentElement.style.setProperty("--search",search);$("#searchColor").value=search}render()})();
