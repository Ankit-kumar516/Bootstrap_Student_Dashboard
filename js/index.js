let students = [];
let filteredStudents = [];

// ---------------- INIT ----------------
updateNavbar();
loadStudents();

// ---------------- NAVBAR ----------------
function updateNavbar() {
  document.getElementById("navbarUserName").innerText = "Admin";
}

// ---------------- LOAD STUDENTS ----------------
async function loadStudents() {
  const saved = localStorage.getItem("students");

  if (saved) {
    students = JSON.parse(saved);
  } else {
    const res = await fetch("https://dummyjson.com/users");
    const data = await res.json();

    students = data.users.map(u => ({
      id: u.id,
      name: `${u.firstName} ${u.lastName}`,
      class: "10-A",
      marks: Math.floor(Math.random() * 100)
    }));

    saveToStorage();
  }

  filteredStudents = [...students];
  render();
}

// ---------------- STORAGE ----------------
function saveToStorage() {
  localStorage.setItem("students", JSON.stringify(students));
}

// ---------------- RENDER ALL ----------------
function render() {
  renderTable(filteredStudents);
  updateCards(filteredStudents);
}

// ---------------- TABLE ----------------
function renderTable(data) {
  const table = document.getElementById("studentTable");
  table.innerHTML = "";

  data.forEach(s => {
    const status = s.marks >= 40 ? "Pass" : "Fail";

    table.innerHTML += `
      <tr>
        <td>${s.id}</td>
        <td>${s.name}</td>
        <td>${s.class}</td>
        <td>${s.marks}</td>
        <td>
          <span class="badge ${status === "Pass" ? "bg-success" : "bg-danger"}">${status}</span>
        </td>
        <td>
          <button class="btn btn-sm btn-warning" onclick="editStudent(${s.id})">Edit</button>
          <button class="btn btn-sm btn-danger" onclick="deleteStudent(${s.id})">Delete</button>
        </td>
      </tr>
    `;
  });
}

// ---------------- CARDS ----------------
function updateCards(data) {
  const total = data.length;
  const passed = data.filter(s => s.marks >= 40).length;
  const failed = total - passed;
  const avg = total ? Math.round(data.reduce((a, b) => a + b.marks, 0) / total) : 0;

  document.getElementById("totalStudents").innerText = total;
  document.getElementById("passedStudents").innerText = passed;
  document.getElementById("failedStudents").innerText = failed;
  document.getElementById("avgMarks").innerText = avg;
}

// ---------------- SEARCH ----------------
document.getElementById("searchInput").addEventListener("input", e => {
  const value = e.target.value.toLowerCase();
  filteredStudents = students.filter(s => s.name.toLowerCase().includes(value));
  render();
});

// ---------------- FILTER ----------------
document.getElementById("statusFilter").addEventListener("change", e => {
  const value = e.target.value;

  if (value === "all") {
    filteredStudents = [...students];
  } else if (value === "pass") {
    filteredStudents = students.filter(s => s.marks >= 40);
  } else {
    filteredStudents = students.filter(s => s.marks < 40);
  }

  render();
});

// ---------------- DELETE ----------------
function deleteStudent(id) {
  if (!confirm("Delete this student?")) return;

  students = students.filter(s => s.id !== id);
  saveToStorage();
  filteredStudents = [...students];
  render();
}

// ---------------- EDIT ----------------
function editStudent(id) {
  const s = students.find(stu => stu.id === id);

  editId.value = s.id;
  editName.value = s.name;
  editClass.value = s.class;
  editMarks.value = s.marks;

  new bootstrap.Modal(document.getElementById("editModal")).show();
}

function saveEdit() {
  const id = Number(editId.value);
  const s = students.find(stu => stu.id === id);

  s.name = editName.value;
  s.class = editClass.value;
  s.marks = Number(editMarks.value);

  saveToStorage();
  filteredStudents = [...students];
  render();

  bootstrap.Modal.getInstance(editModal).hide();
}
