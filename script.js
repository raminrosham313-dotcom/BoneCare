const KEY = "bonecare_appointments";
let data = [];
try { data = JSON.parse(localStorage.getItem(KEY)) || []; } catch(e) { data = []; }

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch(e) {} };
const todayStr = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,10); };

$("date").min = todayStr();

function toast(msg){
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function render(){
  var q = $("search").value.trim().toLowerCase();
  var list = data
    .filter(function(a){ return a.name.toLowerCase().indexOf(q) !== -1 || a.phone.indexOf(q) !== -1; })
    .sort(function(a,b){ return (a.date + a.time).localeCompare(b.date + b.time); });

  $("totalCount").textContent = data.length;
  $("todayCount").textContent = data.filter(function(a){ return a.date === todayStr(); }).length;

  if(!list.length){
    var title = q ? "No Results Found" : "No Appointments Yet";
    var text = q ? "Try a different search." : "New appointments will appear here.";
    $("appointmentList").innerHTML =
      '<div class="empty"><span>📋</span><h3>' + title + '</h3><p>' + text + '</p></div>';
    return;
  }
  var html = "";
  list.forEach(function(a){
    html += '<div class="card">' +
      '<div class="card-top">' +
        '<div><h3>' + esc(a.name) + '</h3><span class="tag">' + esc(a.problem) + '</span></div>' +
        '<button class="del" onclick="removeItem(' + a.id + ')">Delete</button>' +
      '</div>' +
      '<div class="meta">' +
        '<div>Age / Gender: <b>' + esc(a.age) + ' · ' + esc(a.gender) + '</b></div>' +
        '<div>Phone: <b>' + esc(a.phone) + '</b></div>' +
        '<div>Doctor: <b>' + esc(a.doctor) + '</b></div>' +
        '<div>When: <b>' + esc(a.date) + ' · ' + esc(a.time) + '</b></div>' +
      '</div>' +
      (a.notes ? '<div class="note">' + esc(a.notes) + '</div>' : '') +
    '</div>';
  });
  $("appointmentList").innerHTML = html;
}

function removeItem(id){
  if(!confirm("Delete this appointment?")) return;
  data = data.filter(a => a.id !== id);
  save(); render(); toast("Appointment deleted");
}

$("appointmentForm").addEventListener("submit", e => {
  e.preventDefault();
  const item = {
    id: Date.now(),
    name: $("patientName").value.trim(),
    age: $("age").value,
    gender: $("gender").value,
    phone: $("phone").value.trim(),
    doctor: $("doctor").value,
    problem: $("problem").value,
    date: $("date").value,
    time: $("time").value,
    notes: $("notes").value.trim()
  };
  if(data.some(a => a.doctor === item.doctor && a.date === item.date && a.time === item.time)){
    toast("This doctor is already booked at that time");
    return;
  }
  data.push(item);
  save(); render();
  e.target.reset();
  toast("Appointment booked ✓");
});

$("search").addEventListener("input", render);
render();
function setTheme(n){
  document.body.dataset.theme = n;
  document.querySelectorAll("[data-theme-btn]").forEach(b => b.classList.toggle("active", b.dataset.themeBtn === n));
  try { localStorage.setItem("bonecare_theme", n); } catch(e) {}
}
document.querySelectorAll("[data-theme-btn]").forEach(b => b.addEventListener("click", () => setTheme(b.dataset.themeBtn)));
let savedTheme = "1";
try { savedTheme = localStorage.getItem("bonecare_theme") || "1"; } catch(e) {}
setTheme(savedTheme === "2" ? "2" : "1");