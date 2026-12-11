const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'Front')));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sistema_dygs',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Solo estos roles pueden iniciar sesión o registrarse ("docente" queda fuera)
const ROLES_PERMITIDOS = ['alumno', 'coordinador', 'admin'];

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, mensaje: 'Backend y MySQL conectados correctamente' });
  } catch (error) {
    console.error('Error en /api/health:', error);
    res.status(500).json({ ok: false, error: 'Error conectando a MySQL' });
  }
});

app.post('/api/login', async (req, res) => {
  const { cuenta, password, perfil } = req.body;

  if (!cuenta || !password || !ROLES_PERMITIDOS.includes(perfil)) {
    return res.status(403).json({
      message: 'Credenciales incompletas o perfil no autorizado para iniciar sesión'
    });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, cuenta, perfil, area FROM usuarios WHERE cuenta = ? AND password = ? AND perfil = ?',
      [cuenta.trim(), password, perfil]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales o perfil incorrectos' });
    }

    res.json({ message: 'Inicio de sesión exitoso', usuario: rows[0] });
  } catch (error) {
    console.error('Error en /api/login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

app.post('/api/registro', async (req, res) => {
  const { cuenta, password, perfil, nombre, carrera, grupo, area } = req.body;

  if (!cuenta || !password || !ROLES_PERMITIDOS.includes(perfil)) {
    return res.status(400).json({ error: 'Datos inválidos o perfil no permitido' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existentes] = await connection.query(
      'SELECT id FROM usuarios WHERE cuenta = ?',
      [cuenta.trim()]
    );

    if (existentes.length > 0) {
      await connection.rollback();
      return res.status(409).json({ error: 'La cuenta o correo ya está registrado' });
    }

    const areaUsuario = perfil === 'coordinador' ? (area || 'Ingeniería') : null;

    const [resultadoUsuario] = await connection.query(
      'INSERT INTO usuarios (cuenta, password, perfil, area) VALUES (?, ?, ?, ?)',
      [cuenta.trim(), password, perfil, areaUsuario]
    );

    if (perfil === 'alumno') {
      await connection.query(
        'INSERT INTO alumnos (usuario_id, nombre, carrera, grupo) VALUES (?, ?, ?, ?)',
        [
          resultadoUsuario.insertId,
          nombre?.trim() || `Alumno ${cuenta.trim()}`,
          carrera?.trim() || 'Ingeniería',
          grupo?.trim() || 'Grupo A'
        ]
      );
    }

    await connection.commit();
    res.status(201).json({ message: 'Usuario registrado correctamente', id: resultadoUsuario.insertId });
  } catch (error) {
    await connection.rollback();
    console.error('Error en /api/registro:', error);
    res.status(500).json({ error: 'Error al registrar el usuario' });
  } finally {
    connection.release();
  }
});

app.post('/api/cambiar-password', async (req, res) => {
  const { cuenta, passwordActual, passwordNueva } = req.body;

  if (!cuenta || !passwordActual || !passwordNueva) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id FROM usuarios WHERE cuenta = ? AND password = ?',
      [cuenta.trim(), passwordActual]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: 'Cuenta o contraseña actual incorrecta' });
    }

    await pool.query(
      'UPDATE usuarios SET password = ? WHERE id = ?',
      [passwordNueva, rows[0].id]
    );

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error en /api/cambiar-password:', error);
    res.status(500).json({ error: 'Error al cambiar la contraseña' });
  }
});

app.get('/api/alumnos/:cuenta/cursos', async (req, res) => {
  const { cuenta } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT
          i.id_inscripcion,
          c.id_curso,
          m.nombre AS materia,
          d.nombre AS docente,
          d.area,
          c.grupo,
          c.periodo,
          CASE
              WHEN e.id_evaluacion IS NOT NULL THEN 'Completado'
              ELSE 'Pendiente'
          END AS estatus,
          e.promedio
       FROM usuarios u
       INNER JOIN alumnos a ON a.usuario_id = u.id
       INNER JOIN inscripciones i ON i.id_alumno = a.id_alumno
       INNER JOIN cursos c ON c.id_curso = i.id_curso
       INNER JOIN materias m ON m.id_materia = c.id_materia
       INNER JOIN docentes d ON d.id_docente = c.id_docente
       LEFT JOIN evaluaciones e ON e.id_inscripcion = i.id_inscripcion
       WHERE u.cuenta = ?
       ORDER BY i.id_inscripcion ASC`,
      [cuenta.trim()]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error en /api/alumnos/:cuenta/cursos:', error);
    res.status(500).json({ error: 'Error al obtener los cursos del alumno' });
  }
});

app.get('/api/evaluaciones/:id_inscripcion', async (req, res) => {
  const { id_inscripcion } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT
          e.id_evaluacion,
          e.id_inscripcion,
          e.q1, e.q2, e.q3, e.q4, e.q5,
          e.promedio,
          m.nombre AS materia,
          d.nombre AS docente
       FROM evaluaciones e
       INNER JOIN inscripciones i ON i.id_inscripcion = e.id_inscripcion
       INNER JOIN cursos c ON c.id_curso = i.id_curso
       INNER JOIN materias m ON m.id_materia = c.id_materia
       INNER JOIN docentes d ON d.id_docente = c.id_docente
       WHERE e.id_inscripcion = ?`,
      [id_inscripcion]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Evaluación no encontrada' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error en GET /api/evaluaciones/:id_inscripcion:', error);
    res.status(500).json({ error: 'Error al consultar la evaluación' });
  }
});

app.post('/api/guardar-evaluacion', async (req, res) => {
  const { id_inscripcion, q1, q2, q3, q4, q5 } = req.body;
  const respuestas = [q1, q2, q3, q4, q5];

  const sonValidas =
    id_inscripcion &&
    respuestas.every(
      (valor) => typeof valor === 'number' && !Number.isNaN(valor) && valor >= 0 && valor <= 10
    );

  if (!sonValidas) {
    return res.status(400).json({ error: 'Datos de evaluación inválidos (0 a 10)' });
  }

  const promedio = Number(
    (respuestas.reduce((suma, actual) => suma + actual, 0) / respuestas.length).toFixed(2)
  );

  try {
    const [yaEvaluada] = await pool.query(
      'SELECT id_evaluacion FROM evaluaciones WHERE id_inscripcion = ?',
      [id_inscripcion]
    );

    if (yaEvaluada.length > 0) {
      return res.status(409).json({ error: 'Este curso ya fue evaluado anteriormente' });
    }

    const [resultado] = await pool.query(
      `INSERT INTO evaluaciones (id_inscripcion, q1, q2, q3, q4, q5, promedio)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id_inscripcion, q1, q2, q3, q4, q5, promedio]
    );

    res.status(201).json({
      message: 'Evaluación registrada exitosamente',
      id_evaluacion: resultado.insertId,
      promedio
    });
  } catch (error) {
    console.error('Error en /api/guardar-evaluacion:', error);
    res.status(500).json({ error: 'Error al guardar la evaluación' });
  }
});

app.put('/api/evaluaciones/:id_inscripcion', async (req, res) => {
  const { id_inscripcion } = req.params;
  const { q1, q2, q3, q4, q5 } = req.body;
  const respuestas = [q1, q2, q3, q4, q5];

  const sonValidas = respuestas.every(
    (v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0 && v <= 10
  );

  if (!sonValidas) {
    return res.status(400).json({ error: 'Calificaciones inválidas (0 a 10)' });
  }

  const promedio = Number(
    (respuestas.reduce((acc, n) => acc + n, 0) / respuestas.length).toFixed(2)
  );

  try {
    const [result] = await pool.query(
      `UPDATE evaluaciones
       SET q1 = ?, q2 = ?, q3 = ?, q4 = ?, q5 = ?, promedio = ?, fecha_evaluacion = CURRENT_TIMESTAMP
       WHERE id_inscripcion = ?`,
      [q1, q2, q3, q4, q5, promedio, id_inscripcion]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'No existe evaluación para modificar' });
    }

    res.json({ message: 'Evaluación modificada correctamente', promedio });
  } catch (error) {
    console.error('Error en PUT /api/evaluaciones/:id_inscripcion:', error);
    res.status(500).json({ error: 'Error al modificar la evaluación' });
  }
});

app.get('/api/cursos', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
          c.id_curso,
          c.id_materia,
          c.id_docente,
          m.nombre AS materia,
          d.nombre AS docente,
          d.area,
          c.grupo,
          c.periodo
       FROM cursos c
       INNER JOIN materias m ON m.id_materia = c.id_materia
       INNER JOIN docentes d ON d.id_docente = c.id_docente
       ORDER BY c.id_curso ASC`
    );

    res.json(rows);
  } catch (error) {
    console.error('Error en GET /api/cursos:', error);
    res.status(500).json({ error: 'Error al obtener los cursos' });
  }
});

app.put('/api/cursos/:id_curso', async (req, res) => {
  const { id_curso } = req.params;
  const { docente_nombre, materia_nombre, grupo, periodo, area } = req.body;

  if (!docente_nombre?.trim() || !materia_nombre?.trim()) {
    return res.status(400).json({ error: 'Docente y materia son obligatorios' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [cursoRows] = await connection.query(
      'SELECT id_curso, grupo, periodo FROM cursos WHERE id_curso = ?',
      [id_curso]
    );

    if (cursoRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Curso no encontrado' });
    }

    const cursoActual = cursoRows[0];
    const nombreMateriaLimpio = materia_nombre.trim();
    const nombreDocenteLimpio = docente_nombre.trim();

    let idMateria;
    const [matRows] = await connection.query(
      'SELECT id_materia FROM materias WHERE nombre = ?',
      [nombreMateriaLimpio]
    );

    if (matRows.length > 0) {
      idMateria = matRows[0].id_materia;
    } else {
      const [insertMat] = await connection.query(
        'INSERT INTO materias (nombre) VALUES (?)',
        [nombreMateriaLimpio]
      );
      idMateria = insertMat.insertId;
    }

    let idDocente;
    const [docRows] = await connection.query(
      'SELECT id_docente FROM docentes WHERE nombre = ?',
      [nombreDocenteLimpio]
    );

    if (docRows.length > 0) {
      idDocente = docRows[0].id_docente;
      if (area?.trim()) {
        await connection.query(
          'UPDATE docentes SET area = ? WHERE id_docente = ?',
          [area.trim(), idDocente]
        );
      }
    } else {
      const [insertDoc] = await connection.query(
        'INSERT INTO docentes (nombre, area) VALUES (?, ?)',
        [nombreDocenteLimpio, area?.trim() || 'Ingeniería']
      );
      idDocente = insertDoc.insertId;
    }

    await connection.query(
      `UPDATE cursos
       SET id_materia = ?, id_docente = ?, grupo = ?, periodo = ?
       WHERE id_curso = ?`,
      [
        idMateria,
        idDocente,
        grupo?.trim() || cursoActual.grupo,
        periodo?.trim() || cursoActual.periodo,
        id_curso
      ]
    );

    await connection.commit();
    res.json({ message: 'Docente y materia actualizados correctamente' });
  } catch (error) {
    await connection.rollback();
    console.error('Error en PUT /api/cursos/:id_curso:', error);
    res.status(500).json({ error: 'Error al modificar el curso' });
  } finally {
    connection.release();
  }
});

app.get('/api/coordinador/:area/docentes', async (req, res) => {
  const { area } = req.params;

  try {
    const [rows] = await pool.query(
      `SELECT
          d.id_docente,
          d.nombre AS docente,
          d.area,
          m.nombre AS materia,
          c.grupo,
          c.periodo,
          COUNT(e.id_evaluacion) AS total_evaluaciones,
          COALESCE(ROUND(AVG(e.promedio), 2), 0.00) AS calificacion_promedio
       FROM docentes d
       INNER JOIN cursos c ON c.id_docente = d.id_docente
       INNER JOIN materias m ON m.id_materia = c.id_materia
       LEFT JOIN inscripciones i ON i.id_curso = c.id_curso
       LEFT JOIN evaluaciones e ON e.id_inscripcion = i.id_inscripcion
       WHERE d.area = ?
       GROUP BY d.id_docente, d.nombre, d.area, m.id_materia, m.nombre, c.grupo, c.periodo
       ORDER BY d.nombre ASC, m.nombre ASC`,
      [area.trim()]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error en /api/coordinador/:area/docentes:', error);
    res.status(500).json({ error: 'Error al obtener docentes del área' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});