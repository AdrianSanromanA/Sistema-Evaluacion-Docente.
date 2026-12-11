const API_URL = 'http://localhost:3000/api';
let usuarioActual = '';
let docenteActual = '';
let materiaActual = '';
let inscripcionActual = null;
<<<<<<< HEAD
let editandoEvaluacion = false;
let listaCursosAdmin = [];

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(screenId);
  if (target) target.classList.add('active');
}

async function login() {
  const cuenta = document.getElementById('userInput').value.trim();
=======


function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

async function login() {
  const cuenta = document.getElementById('userInput').value;
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
  const password = document.getElementById('passInput').value;
  const perfil = document.getElementById('roleSelect').value;

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cuenta, password, perfil })
    });

    const data = await response.json();

    if (response.ok) {
<<<<<<< HEAD
      usuarioActual = cuenta;
      alert('¡Inicio de sesión validado correctamente en la Base de Datos MySQL!');

      document.getElementById('nav-menu').style.display = 'flex';
      document.getElementById('btn-nav-alumno').style.display = 'none';
      document.getElementById('btn-nav-coord').style.display = 'none';
      document.getElementById('btn-nav-ind').style.display = 'none';

      if (perfil === 'alumno') {
        document.getElementById('btn-nav-alumno').style.display = 'inline-block';
        showScreen('screen-alumno');
        await cargarCursosAlumno();
      } else if (perfil === 'coordinador') {
        document.getElementById('btn-nav-coord').style.display = 'inline-block';
        document.getElementById('btn-nav-ind').style.display = 'inline-block';
        showScreen('screen-coordinacion');
        const areaCoordinador = data.usuario?.area || 'Ingeniería';
        await cargarDocentesCoordinador(areaCoordinador);
        await cargarCursosParaEditar();
      } else if (perfil === 'admin') {
        document.getElementById('btn-nav-alumno').style.display = 'inline-block';
        document.getElementById('btn-nav-coord').style.display = 'inline-block';
        document.getElementById('btn-nav-ind').style.display = 'inline-block';
        showScreen('screen-coordinacion');
        await cargarDocentesCoordinador('Ingeniería');
        await cargarCursosParaEditar();
      } else {
        alert('Perfil no autorizado para acceder al sistema.');
      }
    } else {
      alert(data.message || 'Credenciales o perfil incorrectos');
    }
  } catch (err) {
    console.error('Error en login:', err);
    alert('No se pudo conectar con el servidor Backend/MySQL. Verifica que "node Back/server.js" esté corriendo.');
  }
}

async function cargarCursosAlumno() {
  try {
    const response = await fetch(
      `${API_URL}/alumnos/${encodeURIComponent(usuarioActual)}/cursos`
    );

    if (!response.ok) throw new Error('No se pudieron obtener los cursos');

    const cursos = await response.json();
    const tbody = document.getElementById('tabla-docentes-body');
    tbody.innerHTML = '';

    if (cursos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4">No tienes materias asignadas actualmente.</td></tr>';
      actualizarProgreso(cursos);
      return;
    }

    cursos.forEach(curso => {
      const fila = document.createElement('tr');

      const tdMateria = document.createElement('td');
      tdMateria.textContent = curso.materia;

      const tdDocente = document.createElement('td');
      tdDocente.textContent = curso.docente;

      const tdEstatus = document.createElement('td');
      const badge = document.createElement('span');
      badge.textContent = curso.estatus;
      badge.className = curso.estatus === 'Completado'
        ? 'badge badge-success'
        : 'badge badge-warning';
      tdEstatus.appendChild(badge);

      const tdAccion = document.createElement('td');
      const boton = document.createElement('button');
      boton.className = 'btn';
      boton.style.width = 'auto';
      boton.style.padding = '5px 10px';

      if (curso.estatus === 'Completado') {
        boton.textContent = 'Modificar';
        boton.onclick = function () {
          openEvaluation(curso.id_inscripcion, curso.docente, curso.materia, true);
        };
      } else {
        boton.textContent = 'Evaluar';
        boton.onclick = function () {
          openEvaluation(curso.id_inscripcion, curso.docente, curso.materia, false);
        };
      }

      tdAccion.appendChild(boton);
      fila.appendChild(tdMateria);
      fila.appendChild(tdDocente);
      fila.appendChild(tdEstatus);
      fila.appendChild(tdAccion);
      tbody.appendChild(fila);
    });

    actualizarProgreso(cursos);
  } catch (error) {
    console.error('Error cargando los cursos:', error);
    alert('No se pudieron cargar las materias del alumno.');
  }
}

async function registrarUsuario() {
  const cuenta = document.getElementById('regUser').value.trim();
=======

        usuarioActual = cuenta;

        alert('¡Inicio de sesión validado correctamente en la Base de Datos MySQL!');

        document.getElementById('nav-menu').style.display = 'flex';

        // Ocultamos primero todas las opciones
        document.getElementById('btn-nav-alumno').style.display = 'none';
        document.getElementById('btn-nav-coord').style.display = 'none';
        document.getElementById('btn-nav-ind').style.display = 'none';


        if (perfil === 'alumno') {

            document.getElementById('btn-nav-alumno').style.display = 'inline-block';

            showScreen('screen-alumno');

            // Obtener materias y docentes del alumno
            cargarCursosAlumno();


        } else if (perfil === 'coordinador') {

            document.getElementById('btn-nav-coord').style.display = 'inline-block';
            document.getElementById('btn-nav-ind').style.display = 'inline-block';

            showScreen('screen-coordinacion');

            // Cargar los docentes filtrados por el área de la coordinadora
            const areaCoordinador = cuenta === 'esmeralda' ? 'Ingeniería' : 'Idiomas';
            cargarDocentesCoordinador(areaCoordinador);

        } else if (perfil === 'docente') {

            document.getElementById('btn-nav-ind').style.display = 'inline-block';

            showScreen('screen-indicadores');


        } else if (perfil === 'admin') {

            document.getElementById('btn-nav-alumno').style.display = 'inline-block';
            document.getElementById('btn-nav-coord').style.display = 'inline-block';
            document.getElementById('btn-nav-ind').style.display = 'inline-block';

            showScreen('screen-coordinacion');
        }

    } else {

        alert(data.message || 'Credenciales o perfil incorrectos');

    }
  } catch (err) {
    alert('No se pudo conectar con el servidor Backend/MySQL. Verifica que "node server.js" esté corriendo.');
  }
}


async function cargarCursosAlumno() {

    try {

        const response = await fetch(
            `${API_URL}/alumnos/${usuarioActual}/cursos`
        );

        if (!response.ok) {
            throw new Error('No se pudieron obtener los cursos');
        }

        const cursos = await response.json();

        const tbody = document.getElementById('tabla-docentes-body');

        // Limpiar la tabla antes de cargar datos
        tbody.innerHTML = '';


        // Si el alumno no tiene materias
        if (cursos.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="4">
                        No tienes materias asignadas actualmente.
                    </td>
                </tr>
            `;

            return;
        }


        // Crear una fila por cada curso
        cursos.forEach(curso => {

            const fila = document.createElement('tr');


            // -----------------------------------------
            // MATERIA
            // -----------------------------------------

            const tdMateria = document.createElement('td');

            tdMateria.textContent = curso.materia;


            // -----------------------------------------
            // DOCENTE
            // -----------------------------------------

            const tdDocente = document.createElement('td');

            tdDocente.textContent = curso.docente;


            // -----------------------------------------
            // ESTATUS
            // -----------------------------------------

            const tdEstatus = document.createElement('td');

            const badge = document.createElement('span');

            badge.textContent = curso.estatus;


            if (curso.estatus === 'Completado') {

                badge.className = 'badge badge-success';

            } else {

                badge.className = 'badge badge-warning';

            }


            tdEstatus.appendChild(badge);


            // -----------------------------------------
            // BOTÓN
            // -----------------------------------------

            const tdAccion = document.createElement('td');

            const boton = document.createElement('button');

            boton.className = 'btn';

            boton.style.width = 'auto';
            boton.style.padding = '5px 10px';


            if (curso.estatus === 'Completado') {

                boton.textContent = 'Completado';

                boton.disabled = true;

            } else {

                boton.textContent = 'Evaluar';

                boton.onclick = function () {

                    openEvaluation(
                        curso.id_inscripcion,
                        curso.docente,
                        curso.materia
                    );

                };

            }


            tdAccion.appendChild(boton);


            // -----------------------------------------
            // AGREGAR COLUMNAS A LA FILA
            // -----------------------------------------

            fila.appendChild(tdMateria);
            fila.appendChild(tdDocente);
            fila.appendChild(tdEstatus);
            fila.appendChild(tdAccion);


            // -----------------------------------------
            // AGREGAR FILA A LA TABLA
            // -----------------------------------------

            tbody.appendChild(fila);

        });


        actualizarProgreso(cursos);


    } catch (error) {

        console.error(
            'Error cargando los cursos:',
            error
        );

        alert(
            'No se pudieron cargar las materias del alumno.'
        );

    }

}



async function registrarUsuario() {
  const cuenta = document.getElementById('regUser').value;
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
  const password = document.getElementById('regPass').value;
  const perfil = document.getElementById('regRole').value;

  try {
    const response = await fetch(`${API_URL}/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cuenta, password, perfil })
    });

    const data = await response.json();

    if (response.ok) {
      alert('¡Usuario registrado e insertado con éxito en MySQL!');
      showScreen('screen-login');
    } else {
      alert(data.error || 'Error al registrar usuario.');
    }
  } catch (err) {
<<<<<<< HEAD
    console.error('Error en registroUsuario:', err);
=======
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
    alert('Error de conexión con el servidor.');
  }
}

async function cambiarPass() {
<<<<<<< HEAD
  const cuenta = document.getElementById('changeUser').value.trim();
=======
  const cuenta = document.getElementById('changeUser').value;
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
  const passwordActual = document.getElementById('changePassOld').value;
  const passwordNueva = document.getElementById('changePassNew').value;

  try {
    const response = await fetch(`${API_URL}/cambiar-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cuenta, passwordActual, passwordNueva })
    });

    const data = await response.json();

    if (response.ok) {
      alert('¡Contraseña actualizada con éxito en la Base de Datos MySQL!');
      showScreen('screen-login');
    } else {
      alert(data.error || 'Error al actualizar contraseña.');
    }
  } catch (err) {
<<<<<<< HEAD
    console.error('Error en cambiarPass:', err);
=======
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
    alert('Error de conexión con el servidor.');
  }
}

<<<<<<< HEAD
async function openEvaluation(idInscripcion, docente, materia, yaCompletado = false) {
  inscripcionActual = idInscripcion;
  docenteActual = docente;
  materiaActual = materia;
  editandoEvaluacion = yaCompletado;

  const card = document.getElementById('eval-form-card');
  document.getElementById('eval-title').innerText = yaCompletado
    ? `Modificando a: ${docente} (${materia})`
    : `Evaluando a: ${docente} (${materia})`;

  const detalleEl = document.getElementById('eval-detalle');
  if (detalleEl) {
    detalleEl.innerText = `Docente: ${docente} | Materia: ${materia}`;
  }

  document.getElementById('form-evaluacion').reset();

  if (yaCompletado) {
    try {
      const res = await fetch(`${API_URL}/evaluaciones/${idInscripcion}`);
      if (res.ok) {
        const evalData = await res.json();
        ['q1', 'q2', 'q3', 'q4', 'q5'].forEach(campo => {
          const valorNum = Number(evalData[campo]);
          const radio = document.querySelector(
            `input[name="${campo}"][value="${valorNum}"]`
          );
          if (radio) radio.checked = true;
        });
      }
    } catch (err) {
      console.error('Error cargando evaluación previa:', err);
    }
  }

  card.style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth' });
}

async function submitEvaluation() {
  const q1 = parseFloat(document.querySelector('input[name="q1"]:checked').value);
  const q2 = parseFloat(document.querySelector('input[name="q2"]:checked').value);
  const q3 = parseFloat(document.querySelector('input[name="q3"]:checked').value);
  const q4 = parseFloat(document.querySelector('input[name="q4"]:checked').value);
  const q5 = parseFloat(document.querySelector('input[name="q5"]:checked').value);

  const url = editandoEvaluacion
    ? `${API_URL}/evaluaciones/${inscripcionActual}`
    : `${API_URL}/guardar-evaluacion`;

  const method = editandoEvaluacion ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_inscripcion: inscripcionActual, q1, q2, q3, q4, q5 })
    });

    const data = await response.json();

    if (response.ok) {
      alert(
        editandoEvaluacion
          ? '¡Evaluación modificada exitosamente en MySQL!'
          : '¡Evaluación registrada exitosamente en MySQL!'
      );

      document.getElementById('eval-form-card').style.display = 'none';
      document.getElementById('form-evaluacion').reset();
      await cargarCursosAlumno();

      inscripcionActual = null;
      docenteActual = '';
      materiaActual = '';
      editandoEvaluacion = false;
    } else {
      alert(data.error || 'Error al guardar la evaluación');
    }
  } catch (error) {
    console.error('Error guardando evaluación:', error);
    alert('Error guardando la evaluación en el servidor.');
  }
}

=======

function openEvaluation(idInscripcion, docente, materia) {

    inscripcionActual = idInscripcion;
    docenteActual = docente;
    materiaActual = materia;

    const card = document.getElementById('eval-form-card');

    document.getElementById('eval-title').innerText =
        'Evaluando a: ' +
        docente +
        ' (' +
        materia +
        ')';

    card.style.display = 'block';

    card.scrollIntoView({
        behavior: 'smooth'
    });

}



async function submitEvaluation() {

    const q1 = parseFloat(
        document.querySelector('input[name="q1"]:checked').value
    );

    const q2 = parseFloat(
        document.querySelector('input[name="q2"]:checked').value
    );

    const q3 = parseFloat(
        document.querySelector('input[name="q3"]:checked').value
    );

    const q4 = parseFloat(
        document.querySelector('input[name="q4"]:checked').value
    );

    const q5 = parseFloat(
        document.querySelector('input[name="q5"]:checked').value
    );


    try {

        const response = await fetch(
            `${API_URL}/guardar-evaluacion`,
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({

                    id_inscripcion: inscripcionActual,

                    q1,
                    q2,
                    q3,
                    q4,
                    q5

                })
            }
        );


        const data = await response.json();


        if (response.ok) {

            alert(
                '¡Evaluación registrada exitosamente en MySQL!'
            );


            // Ocultar cuestionario
            document.getElementById(
                'eval-form-card'
            ).style.display = 'none';


            // Limpiar respuestas anteriores
            document.getElementById(
                'form-evaluacion'
            ).reset();


            // Volver a consultar MySQL
            await cargarCursosAlumno();


            // Limpiar variables
            inscripcionActual = null;
            docenteActual = '';
            materiaActual = '';


        } else {

            alert(
                data.error ||
                'Error al guardar la evaluación'
            );

        }


    } catch (error) {

        console.error(
            'Error guardando evaluación:',
            error
        );

        alert(
            'Error guardando la evaluación en el servidor.'
        );

    }

}


>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
function updateDashboardMetrics() {
  const carrera = document.getElementById('filterCarrera').value;
  const grupo = document.getElementById('filterGrupo').value;

  let total = 500;
  let realizadas = 2100;
  let esperadas = 2500;

<<<<<<< HEAD
  if (carrera === 'ingenieria') {
    total = 300;
    esperadas = 1500;
    realizadas = 1350;
  } else if (carrera === 'administracion') {
    total = 200;
    esperadas = 1000;
    realizadas = 750;
  }

  if (grupo === 'grupoA') {
    total = Math.round(total * 0.6);
    esperadas = Math.round(esperadas * 0.6);
    realizadas = Math.round(realizadas * 0.6);
  } else if (grupo === 'grupoB') {
=======
  if(carrera === 'ingenieria') {
    total = 300; esperadas = 1500; realizadas = 1350;
  } else if(carrera === 'administracion') {
    total = 200; esperadas = 1000; realizadas = 750;
  }

  if(grupo === 'grupoA') {
    total = Math.round(total * 0.6);
    esperadas = Math.round(esperadas * 0.6);
    realizadas = Math.round(realizadas * 0.6);
  } else if(grupo === 'grupoB') {
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
    total = Math.round(total * 0.4);
    esperadas = Math.round(esperadas * 0.4);
    realizadas = Math.round(realizadas * 0.4);
  }

  const pendientes = esperadas - realizadas;
  const pct = Math.round((realizadas / esperadas) * 100);

  document.getElementById('dash-tot-alumnos').innerText = total;
  document.getElementById('dash-eval-esp').innerText = esperadas.toLocaleString();
  document.getElementById('dash-eval-real').innerText = realizadas.toLocaleString();
  document.getElementById('dash-eval-pen').innerText = pendientes.toLocaleString();
  document.getElementById('dash-porcentaje').innerText = pct + '%';
}

<<<<<<< HEAD
function logout() {
  usuarioActual = '';
=======

function logout() {
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
  document.getElementById('nav-menu').style.display = 'none';
  showScreen('screen-login');
}

<<<<<<< HEAD
function actualizarProgreso(cursos) {
  const total = cursos.length;
  const completados = cursos.filter(curso => curso.estatus === 'Completado').length;
  const porcentaje = total > 0 ? Math.round((completados / total) * 100) : 0;

  const fill = document.getElementById('progress-fill');
  fill.style.width = porcentaje + '%';
  fill.innerText = porcentaje + '% Completado';

  const estatusTexto = document.getElementById('estatus-texto');
  if (total === 0) {
    estatusTexto.innerText = 'No tienes evaluaciones asignadas.';
  } else if (completados === total) {
    estatusTexto.innerText = 'Todas las evaluaciones del ciclo lectivo actual han sido completadas.';
  } else {
    estatusTexto.innerText = `Tienes ${total - completados} evaluación(es) pendiente(s).`;
  }
}

async function cargarDocentesCoordinador(area) {
  try {
    const response = await fetch(`${API_URL}/coordinador/${encodeURIComponent(area)}/docentes`);
    if (!response.ok) throw new Error('Error al obtener los docentes del área');

    const docentes = await response.json();
    const tituloArea = document.getElementById('subtitulo-area');
    if (tituloArea) {
      tituloArea.textContent = `Coordinación de ${area}`;
    }

    const tbody = document.getElementById('tabla-coordinador-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (docentes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3">No hay docentes registrados en esta área.</td></tr>';
      return;
    }

    docentes.forEach(doc => {
      const fila = document.createElement('tr');
      fila.innerHTML = `
        <td>${doc.docente}</td>
        <td>${doc.materia}</td>
        <td>${Number(doc.calificacion_promedio).toFixed(2)}</td>
      `;
      tbody.appendChild(fila);
    });
  } catch (error) {
    console.error('Error:', error);
    alert('No se pudieron cargar los datos de la coordinación.');
  }
}

async function cargarCursosParaEditar() {
  try {
    const res = await fetch(`${API_URL}/cursos`);
    if (!res.ok) return;

    listaCursosAdmin = await res.json();
    const select = document.getElementById('selectCursoEditar');
    if (!select) return;

    select.innerHTML = '';
    listaCursosAdmin.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id_curso;
      opt.textContent = `${c.materia} — ${c.docente} (${c.grupo})`;
      select.appendChild(opt);
    });

    cargarDatosCursoForm();
  } catch (err) {
    console.error('Error cargando cursos para editar:', err);
  }
}

function cargarDatosCursoForm() {
  const select = document.getElementById('selectCursoEditar');
  if (!select) return;

  const idCurso = Number(select.value);
  const curso = listaCursosAdmin.find(c => c.id_curso === idCurso);
  if (!curso) return;

  document.getElementById('editDocenteNombre').value = curso.docente;
  document.getElementById('editMateriaNombre').value = curso.materia;
  document.getElementById('editAreaDocente').value = curso.area || '';
}

async function guardarModificacionCurso() {
  const idCurso = document.getElementById('selectCursoEditar')?.value;
  const docente_nombre = document.getElementById('editDocenteNombre')?.value;
  const materia_nombre = document.getElementById('editMateriaNombre')?.value;
  const area = document.getElementById('editAreaDocente')?.value;

  if (!idCurso) return;

  try {
    const res = await fetch(`${API_URL}/cursos/${idCurso}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ docente_nombre, materia_nombre, area })
    });

    const data = await res.json();

    if (res.ok) {
      alert('¡Docente y materia modificados en MySQL!');
      await cargarCursosParaEditar();
      await cargarDocentesCoordinador(area || 'Ingeniería');
      if (usuarioActual) {
        await cargarCursosAlumno();
      }
    } else {
      alert(data.error || 'No se pudo modificar el curso');
    }
  } catch (err) {
    console.error('Error modificando curso:', err);
    alert('Error de conexión al modificar docente/materia.');
  }
=======

function actualizarProgreso(cursos) {

    const total = cursos.length;

    const completados = cursos.filter(
        curso => curso.estatus === 'Completado'
    ).length;


    let porcentaje = 0;


    if (total > 0) {

        porcentaje = Math.round(
            (completados / total) * 100
        );

    }


    const fill = document.getElementById(
        'progress-fill'
    );


    fill.style.width = porcentaje + '%';

    fill.innerText =
        porcentaje + '% Completado';


    const estatusTexto = document.getElementById(
        'estatus-texto'
    );


    if (total === 0) {

        estatusTexto.innerText =
            'No tienes evaluaciones asignadas.';

    } else if (completados === total) {

        estatusTexto.innerText =
            'Todas las evaluaciones del ciclo lectivo actual han sido completadas.';

    } else {

        const pendientes = total - completados;

        estatusTexto.innerText =
            `Tienes ${pendientes} evaluación(es) pendiente(s).`;

    }

}


// =========================================================
// FUNCIÓN PARA CARGAR DOCENTES DEL COORDINADOR
// =========================================================

async function cargarDocentesCoordinador(area) {
    try {
        const response = await fetch(`${API_URL}/coordinador/${area}/docentes`);
        if (!response.ok) {
            throw new Error('Error al obtener los docentes del área');
        }
        const docentes = await response.json();
        
        // Actualizar el título con el área correspondiente
        const tituloArea = document.getElementById('subtitulo-area');
        if (tituloArea) {
            tituloArea.textContent = `Coordinación de ${area}`;
        }

        const tbody = document.getElementById('tabla-coordinador-body'); 
        if (!tbody) return;
        
        tbody.innerHTML = '';

        if (docentes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3">No hay docentes registrados en esta área.</td></tr>';
            return;
        }

        docentes.forEach(doc => {
            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${doc.docente}</td>
                <td>${doc.materia}</td>
                <td>${Number(doc.calificacion_promedio).toFixed(2)}</td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error:', error);
        alert('No se pudieron cargar los datos de la coordinación.');
    }
>>>>>>> 9a704d792dc4872ec8bf070eabf88d1c446b6d71
}