
const API = "https://dsi-mariel.onrender.com/api/estudiantes";

const tabla = document.getElementById("tablaEstudiantes");
const form = document.getElementById("formEstudiante");
const idInput = document.getElementById("id");       
const nombreInput = document.getElementById("nombre");
const apellidoInput = document.getElementById("apellido");
const edadInput = document.getElementById("edad");

// Utilidad: render seguro cuando lista vacía
function renderVacio() {
  tabla.innerHTML =
    "<tr><td colspan='5' class='text-center'>No hay estudiantes registrados.</td></tr>";
}

//Metodo para obtener estudiantes
async function obtenerEstudiantes() {
  try {
    const response = await fetch(API);
    if (!response.ok) throw new Error("La respuesta de la red no esta bien");
    const data = await response.json();
    console.log(data.data);
    console.log(data.data[0].attributes);
    return data.data;
  } catch (err) {
    console.error("Error al obtener estudiantes:", err);
    return [];
  }
}

function cargarTabla(estudiantes) {
  tabla.innerHTML = "";
  if (estudiantes.length === 0) {
    renderVacio();
    return;
  }
  estudiantes.forEach((est) => {
    const fila = `
      <tr data-document-id="${est.documentId}">
        <td>${est.id}</td>
        <td>${est.Nombre}</td>
        <td>${est.Apellido}</td>
        <td>${est.edad}</td>
        <td>
          <button class="btn btn-sm btn-warning btn-editar">Editar</button>
          <button class="btn btn-sm btn-danger btn-eliminar">Eliminar</button>
        </td>
      </tr>
    `;
    tabla.innerHTML += fila;
  });
}

async function init() {
  const estudiantes = await obtenerEstudiantes();
  cargarTabla(estudiantes);
}

init();

//Metodo para agregar estudiante
async function agregarEstudiante(estudiante) {
  try {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: estudiante }),
    });
    if (!response.ok) throw new Error("Error al agregar el estudiante.");
    await init(); // recargar tabla
    form.reset(); // limpiar formulario
  } catch (err) {
    console.error("Error en agregarEstudiante:", err);
  }
}

//Metodo para actualizar estudiante
async function actualizarEstudiante(docId, estudiante) {
  try {
    const response = await fetch(`${API}/${docId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: estudiante }),
    });
    if (!response.ok) throw new Error("Error al actualizar el estudiante.");
    await init();
    form.reset();
  } catch (err) {
    console.error("Error en actualizarEstudiante:", err);
  }
}

//Metodo para eliminar estudiante
async function eliminarEstudiante(docId) {
  try {
    const response = await fetch(`${API}/${docId}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Error al eliminar el estudiante.");
    await init();
  } catch (err) {
    console.error("Error en eliminarEstudiante:", err);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const docId = idInput.value;
  const estudianteData = {
    Nombre: nombreInput.value.trim(),
    Apellido: apellidoInput.value.trim(),
    edad: parseInt(edadInput.value.trim(), 10),
  };

  if (!estudianteData.Nombre || !estudianteData.Apellido || !estudianteData.edad) {
    alert("Por favor, complete todos los campos.");
    return;
  }

  if (docId) {
    await actualizarEstudiante(docId, estudianteData);
  } else {
    await agregarEstudiante(estudianteData);
  }
});

tabla.addEventListener("click", async (e) => {
  const fila = e.target.closest("tr");
  if (!fila) return;
  const docId = fila.dataset.documentId;

  if (e.target.classList.contains("btn-editar")) {
    idInput.value = docId;
    nombreInput.value = fila.children[1].textContent;
    apellidoInput.value = fila.children[2].textContent;
    edadInput.value = fila.children[3].textContent;
  } else if (e.target.classList.contains("btn-eliminar")) {
    if (confirm("¿Seguro que quieres eliminar este estudiante?")) {
      await eliminarEstudiante(docId);
    }
  }
});
