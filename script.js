// URL base del backend
const BASE_URL = "http://localhost:3000/api";
// Estudiantes
const formEstudiante = document.getElementById("formEstudiante");
const tablaEstudiantes = document.querySelector("#tablaEstudiantes tbody");
// Cursos
const formCurso = document.getElementById("formCurso");
const tablaCursos = document.querySelector("#tablaCursos tbody");
// --- Funciones para actualizar tablas desde backend ---
// EN script.js
// EN script.js
async function cargarEstudiantes() {
  const res = await fetch(`${BASE_URL}/estudiantes`);
  const data = await res.json();
  tablaEstudiantes.innerHTML = "";
  data.forEach(est => {
    const tr = document.createElement("tr");
    // ESTE CÓDIGO GENERA EXACTAMENTE 5 CELDAS (TDs)
    tr.innerHTML = `
      <td>${est.nombre}</td>
      <td>${est.documento}</td>
      <td>${est.correo || ""}</td>
      <td>${est.semestre || 1}</td> 
      <td>
        <button onclick="eliminarEstudiante('${est._id}')">Eliminar</button>
      </td>
    `;
    tablaEstudiantes.appendChild(tr);
  });
}
async function cargarCursos() {
  const res = await fetch(`${BASE_URL}/cursos`);
  const data = await res.json();
  tablaCursos.innerHTML = "";
  data.forEach(curso => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${curso.nombre}</td>
      <td>${curso.codigo}</td>
      <td>${curso.creditos}</td>
      <td>
        <button onclick="eliminarCurso('${curso._id}')">Eliminar</button>
        <button onclick="verEstudiantesCurso('${curso._id}')">Ver Estudiantes</button>
      </td>
    `;
    tablaCursos.appendChild(tr);
  });
}
// --- Funciones para eliminar ---
async function eliminarEstudiante(id) {
  await fetch(`${BASE_URL}/estudiantes/${id}`, { method: "DELETE" });
  cargarEstudiantes();
}
async function eliminarCurso(id) {
  await fetch(`${BASE_URL}/cursos/${id}`, { method: "DELETE" });
  cargarCursos();
}
// --- Inicializar ---
cargarEstudiantes();
cargarCursos();

// --- FUNCIONES PARA EDITAR ESTUDIANTE ---
let estudianteEditandoId = null; // Variable para saber qué estudiante estamos editando
async function iniciarEdicionEstudiante(id) {
    const res = await fetch(`${BASE_URL}/estudiantes/${id}`);
    const estudiante = await res.json();
    if (!estudiante._id) {
        alert("Error al cargar datos del estudiante para edición.");
        return;
    }
    // Guardar el ID que estamos editando
    estudianteEditandoId = estudiante._id;
    // 1. Ocultar la tabla y cambiar el título del formulario de creación
    const tituloForm = document.querySelector('#formEstudiante h2') || document.querySelector('#formEstudiante + h2');
    if (tituloForm) tituloForm.textContent = 'Editar Estudiante';
    // 2. Llenar el formulario con los datos actuales del estudiante
    document.getElementById("nombre").value = estudiante.nombre;
    document.getElementById("documento").value = estudiante.documento;
    document.getElementById("correo").value = estudiante.correo || '';
    document.getElementById("semestre").value = estudiante.semestre || 1;
    // 3. Cambiar el texto del botón
    document.querySelector('#formEstudiante button[type="submit"]').textContent = "Guardar Cambios";
}
// 4. Modificar el listener del formulario para manejar POST (crear) y PUT (editar)
formEstudiante.addEventListener("submit", manejarEnvioEstudiante); // Asignamos el nuevo
async function manejarEnvioEstudiante(e) {
    e.preventDefault();
    const nombre = document.getElementById("nombre").value;
    const documento = document.getElementById("documento").value;
    const correo = document.getElementById("correo").value;
    const semestre = document.getElementById("semestre").value;
    const metodo = estudianteEditandoId ? "PUT" : "POST";
    const url = estudianteEditandoId ? `${BASE_URL}/estudiantes/${estudianteEditandoId}` : `${BASE_URL}/estudiantes`;
    await fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, documento, correo, semestre })
    });
    // 5. Restablecer el formulario y la vista
    formEstudiante.reset();
    cargarEstudiantes();
    cargarSelects();
    // Resetear el estado de edición
    estudianteEditandoId = null;
    document.querySelector('#formEstudiante button[type="submit"]').textContent = "Agregar Estudiante";
    const tituloForm = document.querySelector('#formEstudiante h2') || document.querySelector('#formEstudiante + h2');
    if (tituloForm) tituloForm.textContent = 'Estudiantes';
}
// Función para cargar estudiantes y cursos en los select
async function cargarSelects() {
  const estudiantesResponse = await fetch(`${BASE_URL}/estudiantes`);
  const estudiantes = await estudiantesResponse.json();
  const cursosResponse = await fetch(`${BASE_URL}/cursos`);
  const cursos = await cursosResponse.json();
  const selectEstudiante = document.getElementById("selectEstudiante");
  const selectCurso = document.getElementById("selectCurso");
  // Limpiar antes de agregar
  selectEstudiante.innerHTML = "";
  selectCurso.innerHTML = "";
  estudiantes.forEach(est => {
    const option = document.createElement("option");
    option.value = est._id;
    option.textContent = est.nombre;
    selectEstudiante.appendChild(option);
  });
  cursos.forEach(cur => {
    const option = document.createElement("option");
    option.value = cur._id;
    option.textContent = cur.nombre;
    selectCurso.appendChild(option);
  });
}
// Escuchar el submit del formulario de inscripción
document.getElementById("formInscripcion").addEventListener("submit", async (e) => {
  e.preventDefault();
  const cursoId = document.getElementById("selectCurso").value;
  const estudianteId = document.getElementById("selectEstudiante").value;
  const res = await fetch(`${BASE_URL}/cursos/${cursoId}/inscribir/${estudianteId}`, {
    method: "POST",
  });
  const data = await res.json();
  if (res.ok) {
    alert(`Estudiante inscrito en el curso: ${data.estudiante.nombre}`);
  } else {
    alert(`Error: ${data.error}`);
  }
  // Actualizar selects por si hay cambio
  cargarSelects();
});
// Llamar a la función al cargar la página
cargarSelects();
// --- Ver estudiantes de un curso ---
// --- Ver estudiantes de un curso con notas y promedio ---
// --- Ver estudiantes de un curso con notas y promedio ---
async function verEstudiantesCurso(cursoId) {
  try {
    const res = await fetch(`${BASE_URL}/estudiantes`);
    const estudiantes = await res.json();
    // Filtrar los estudiantes inscritos en el curso
    const inscritos = estudiantes.filter(est => est.cursoIds && est.cursoIds.includes(cursoId));
    // Crear la tabla si no existe
    let tabla = document.getElementById("tablaEstudiantesCurso");
    if (!tabla) {
      const seccion = document.createElement("section");
      seccion.innerHTML = `
        <h3>Estudiantes inscritos</h3>
        <table id="tablaEstudiantesCurso">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Documento</th>
              <th>Correo</th>
              <th>Semestre</th>
              <th>Notas</th>
              <th>Promedio</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      `;
      document.body.appendChild(seccion);
      tabla = document.getElementById("tablaEstudiantesCurso");
    }
    const tbody = tabla.querySelector("tbody");
    tbody.innerHTML = "";
    // Agregar filas
    inscritos.forEach(est => {
      const notas = est.notas && est.notas[cursoId] ? est.notas[cursoId] : [];
      const promedio = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(2) : "-";
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${est.nombre}</td>
        <td>${est.documento}</td>
        <td>${est.correo || ""}</td>
        <td>${est.semestre || 1}</td>
        <td>
          ${notas.length ? notas.join(", ") : "Sin notas"}
          <button onclick="mostrarFormularioNotas('${est._id}', '${est.nombre}', '${cursoId}')">Agregar/Editar</button>
        </td>
        <td>${promedio}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    alert("Error al cargar estudiantes: " + error.message);
  }
}
// --- Formulario para agregar notas ---
function mostrarFormularioNotas(estudianteId, nombre, cursoId) {
  let formExistente = document.getElementById("formNotas");
  if (formExistente) formExistente.remove();
  const form = document.createElement("form");
  form.id = "formNotas";
  form.innerHTML = `
    <h4>Agregar notas a ${nombre}</h4>
    <input type="number" id="nota1" placeholder="Nota 1" min="0" max="5" step="0.1" required>
    <input type="number" id="nota2" placeholder="Nota 2" min="0" max="5" step="0.1" required>
    <input type="number" id="nota3" placeholder="Nota 3" min="0" max="5" step="0.1" required>
    <button type="submit">Guardar Notas</button>
  `;
  document.body.appendChild(form);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const n1 = parseFloat(document.getElementById("nota1").value);
    const n2 = parseFloat(document.getElementById("nota2").value);
    const n3 = parseFloat(document.getElementById("nota3").value);
    try {
      const res = await fetch(`${BASE_URL}/notas/${estudianteId}/curso/${cursoId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notas: [n1, n2, n3] })
      });
      const data = await res.json();
      if (res.ok) {
        form.remove();
        alert(`Notas registradas: ${n1}, ${n2}, ${n3}`);
        // --- Aquí está la clave: recargar la tabla con datos actualizados ---
        verEstudiantesCurso(cursoId);
      } else {
        alert(`Error al registrar notas: ${data.error}`);
      }
    } catch (err) {
      alert("Error de conexión: " + err.message);
    }
  });
}
// --- FUNCIONES PARA CREAR CURSOS ---

formCurso.addEventListener("submit", async (e) => {
    e.preventDefault();
    // Obtener los valores de los campos del formulario de cursos
    const nombre = document.getElementById("nombreCurso").value;
    const codigo = document.getElementById("codigoCurso").value;
    const creditos = document.getElementById("creditosCurso").value;

    try {
        await fetch(`${BASE_URL}/cursos`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            // ¡CRUCIAL! Asegurarse de que 'creditos' se envíe como un número (integer)
            body: JSON.stringify({ 
                nombre, 
                codigo, 
                creditos: parseInt(creditos) 
            })
        });

        // Limpiar formulario y actualizar tablas
        formCurso.reset();
        cargarCursos();
        cargarSelects();
    } catch (error) {
        console.error("Error al crear curso:", error);
        alert("No se pudo conectar al servidor para crear el curso.");
    }
});
