/**
 * Datos de prueba del prototipo.
 *
 * Crea carreras, prácticas, períodos, usuarios de cada rol, estudiantes, inscripciones con sus
 * profesores guía, consultas, reuniones y acuerdos. Se usan desde dos lugares:
 * - server.ts los carga al arrancar si la base de datos está vacía (poblarSiEstaVacia).
 * - npm run seed los carga a mano (poblarDatosPrueba).
 *
 * Se puede ejecutar más de una vez: los catálogos, usuarios y estudiantes no se duplican, y el
 * seguimiento (inscripciones en adelante) solo se crea si todavía no hay inscripciones.
 * Requiere que los roles existan (asegurarRoles).
 */
import { auth } from './auth.js';
import { prisma } from './prisma.js';
import type { NombreRol } from './roles.js';
import type { MedioAtencion, ResponsableAcuerdo } from '../generated/prisma/client.js';

// Contraseña de todos los usuarios de prueba
const PASSWORD = 'Prototipo2026';

// =====================================================================
// Utilidades
// =====================================================================

// Dígito verificador del RUT (módulo 11)
const digitoVerificador = (cuerpo: number): string => {
  let suma = 0;
  let multiplicador = 2;
  for (const digito of String(cuerpo).split('').reverse()) {
    suma += Number(digito) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  return resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
};

// 20123456 -> "20.123.456-7"
const rut = (cuerpo: number): string =>
  `${String(cuerpo).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${digitoVerificador(cuerpo)}`;

const sumarDias = (fecha: Date, dias: number): Date => {
  const resultado = new Date(fecha);
  resultado.setDate(resultado.getDate() + dias);
  return resultado;
};

// =====================================================================
// Catálogos
// =====================================================================

const CARRERAS = [
  { codigo: 'ICINF', nombre: 'Ingeniería Civil en Informática' },
  { codigo: 'IECI', nombre: 'Ingeniería de Ejecución en Computación e Informática' },
];

const PRACTICAS = [
  { numero_practica: 1, nombre: 'Práctica Profesional 1' },
  { numero_practica: 2, nombre: 'Práctica Profesional 2' },
];

// inicio: primer día de clases; las atenciones se reparten en las semanas siguientes
const PERIODOS = [
  { codigo: '2025-2', anio: 2025, semestre: 2, es_activo: false, inicio: new Date(2025, 7, 18) },
  { codigo: '2026-1', anio: 2026, semestre: 1, es_activo: false, inicio: new Date(2026, 2, 16) },
  { codigo: '2026-2', anio: 2026, semestre: 2, es_activo: true, inicio: new Date(2026, 7, 17) },
];

const crearCatalogos = async () => {
  for (const carrera of CARRERAS) {
    await prisma.carrera.upsert({ where: { codigo: carrera.codigo }, update: {}, create: carrera });
  }
  for (const practica of PRACTICAS) {
    await prisma.asignaturaPractica.upsert({
      where: { numero_practica: practica.numero_practica },
      update: {},
      create: practica,
    });
  }
  for (const { inicio: _inicio, ...periodo } of PERIODOS) {
    await prisma.periodoAcademico.upsert({
      where: { codigo: periodo.codigo },
      update: { es_activo: periodo.es_activo },
      create: periodo,
    });
  }
  console.log('✔ Catálogos: 2 carreras, 2 prácticas, 3 períodos (2026-2 activo)');
};

// =====================================================================
// Usuarios (uno por rol de coordinación y jefatura, tres profesores)
// =====================================================================

const USUARIOS: {
  clave: string;
  nombres: string;
  apellido_paterno: string;
  apellido_materno: string;
  correo: string;
  rut: number;
  rol: NombreRol;
}[] = [
  { clave: 'coordinadora', nombres: 'Carolina', apellido_paterno: 'Muñoz', apellido_materno: 'Soto', correo: 'coordinacion@ubiobio.cl', rut: 12345678, rol: 'coordinador_practica' },
  { clave: 'jefatura', nombres: 'Ricardo', apellido_paterno: 'Fuentes', apellido_materno: 'Lagos', correo: 'jefatura@ubiobio.cl', rut: 11222333, rol: 'jefatura_carrera' },
  { clave: 'andrea', nombres: 'Andrea', apellido_paterno: 'Contreras', apellido_materno: 'Vidal', correo: 'andrea.contreras@ubiobio.cl', rut: 13456789, rol: 'profesor_practica' },
  { clave: 'marcelo', nombres: 'Marcelo', apellido_paterno: 'Rivas', apellido_materno: 'Pino', correo: 'marcelo.rivas@ubiobio.cl', rut: 14567890, rol: 'profesor_practica' },
  { clave: 'paula', nombres: 'Paula', apellido_paterno: 'Sepúlveda', apellido_materno: 'Ortiz', correo: 'paula.sepulveda@ubiobio.cl', rut: 15678901, rol: 'profesor_practica' },
];

type IdsUsuarios = Record<string, number>;

const crearUsuarios = async (): Promise<IdsUsuarios> => {
  const roles = await prisma.rol.findMany();
  const idRol = (nombre: NombreRol) => roles.find((rol) => rol.nombre === nombre)!.id_rol;
  const ids: IdsUsuarios = {};
  const creados: number[] = [];

  for (const u of USUARIOS) {
    const existente = await prisma.usuario.findUnique({ where: { correo_institucional: u.correo } });
    if (existente) {
      ids[u.clave] = existente.id;
      continue;
    }

    // Se registra con Better Auth para que la contraseña quede en cuenta.password_hash
    const { user } = await auth.api.signUpEmail({
      body: {
        name: u.nombres,
        email: u.correo,
        password: PASSWORD,
        rut: rut(u.rut),
        apellido_paterno: u.apellido_paterno,
        apellido_materno: u.apellido_materno,
        id_rol: idRol(u.rol),
      },
    });
    ids[u.clave] = Number(user.id);
    creados.push(Number(user.id));
  }

  // El registro inicia sesión automáticamente: se borran esas sesiones, nadie las usa
  await prisma.sesion.deleteMany({ where: { id_usuario: { in: creados } } });

  console.log(`✔ Usuarios: ${USUARIOS.map((u) => u.correo).join(', ')} (contraseña: ${PASSWORD})`);
  return ids;
};

// =====================================================================
// Estudiantes
// =====================================================================

// [nombres, apellido paterno, apellido materno, carrera]
const ESTUDIANTES: [string, string, string, 'ICINF' | 'IECI'][] = [
  ['Valentina', 'González', 'Rojas', 'ICINF'],
  ['Matías', 'Pérez', 'Castillo', 'ICINF'],
  ['Camila', 'Rodríguez', 'Flores', 'IECI'],
  ['Benjamín', 'Silva', 'Morales', 'IECI'],
  ['Javiera', 'Torres', 'Navarro', 'ICINF'],
  ['Sebastián', 'Araya', 'Espinoza', 'IECI'],
  ['Fernanda', 'Vargas', 'Reyes', 'ICINF'],
  ['Diego', 'Jara', 'Cárdenas', 'IECI'],
  ['Antonia', 'Figueroa', 'Medina', 'ICINF'],
  ['Tomás', 'Herrera', 'Gutiérrez', 'IECI'],
  ['Catalina', 'Núñez', 'Salazar', 'ICINF'],
  ['Joaquín', 'Bravo', 'Sandoval', 'IECI'],
];

// Correo institucional: nombre.apellido@alumnos.ubiobio.cl, sin tildes
const correoAlumno = (nombres: string, apellido: string) =>
  `${nombres}.${apellido}@alumnos.ubiobio.cl`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const crearEstudiantes = async (): Promise<number[]> => {
  const carreras = await prisma.carrera.findMany();
  const ids: number[] = [];

  for (const [i, [nombres, apellido_paterno, apellido_materno, codigoCarrera]] of ESTUDIANTES.entries()) {
    const datos = {
      rut: rut(20100000 + i * 37421),
      nombres,
      apellido_paterno,
      apellido_materno,
      correo_institucional: correoAlumno(nombres, apellido_paterno),
      id_carrera: carreras.find((c) => c.codigo === codigoCarrera)!.id_carrera,
    };
    const estudiante = await prisma.estudiante.upsert({ where: { rut: datos.rut }, update: {}, create: datos });
    ids.push(estudiante.id_estudiante);
  }

  console.log(`✔ Estudiantes: ${ids.length}`);
  return ids;
};

// =====================================================================
// Seguimiento: inscripciones, guías, consultas, reuniones y acuerdos
// =====================================================================

// [estudiante (índice en ESTUDIANTES), período, práctica, profesores guía]
// Hay estudiantes con Práctica 1 en un semestre y Práctica 2 en otro (historial),
// y una inscripción con dos guías (RF-03).
const INSCRIPCIONES: [number, string, number, string[]][] = [
  [0, '2025-2', 1, ['andrea']],
  [1, '2025-2', 1, ['andrea']],
  [2, '2025-2', 1, ['marcelo']],
  [3, '2025-2', 1, ['marcelo']],
  [4, '2026-1', 1, ['paula']],
  [5, '2026-1', 1, ['paula']],
  [6, '2026-1', 1, ['andrea']],
  [7, '2026-1', 2, ['marcelo']],
  [0, '2026-2', 2, ['marcelo']],
  [1, '2026-2', 2, ['marcelo']],
  [2, '2026-2', 2, ['andrea']],
  [3, '2026-2', 2, ['andrea', 'paula']],
  [4, '2026-2', 2, ['paula']],
  [8, '2026-2', 1, ['andrea']],
  [9, '2026-2', 1, ['paula']],
  [10, '2026-2', 1, ['paula']],
  [11, '2026-2', 1, ['marcelo']],
];

const PLANTILLAS_CONSULTA: { categoria: string; descripcion: string; respuesta: string }[] = [
  {
    categoria: 'Validación de proyecto',
    descripcion: 'Consulta si el proyecto propuesto por la empresa cumple con los requisitos de la práctica.',
    respuesta: 'Se valida la propuesta. Debe detallar los objetivos y entregables en el plan de trabajo.',
  },
  {
    categoria: 'Problema técnico',
    descripcion: 'No logra configurar el entorno de desarrollo de la empresa: le falta acceso a la VPN y al repositorio.',
    respuesta: 'Solicitar las credenciales al supervisor y documentar la configuración en el informe.',
  },
  {
    categoria: 'Problema con empresa/supervisor',
    descripcion: 'El supervisor no responde los correos y aún no firma la carta de aceptación.',
    respuesta: 'Coordinación contactará a la empresa. Mientras tanto, enviar un recordatorio con copia al profesor.',
  },
  {
    categoria: 'Plazos/Informes',
    descripcion: 'Pregunta por la fecha de entrega del informe de avance y el formato requerido.',
    respuesta: 'El informe de avance se entrega en la semana 6 con la plantilla publicada en el aula virtual.',
  },
  {
    categoria: 'Administrativo',
    descripcion: 'Necesita un certificado de alumno regular para presentarlo en la empresa.',
    respuesta: 'Se indica solicitarlo en la intranet; se emite en 48 horas.',
  },
  {
    categoria: 'Plazos/Informes',
    descripcion: 'Solicita una prórroga de una semana para el informe final por carga laboral.',
    respuesta: 'Se otorga prórroga hasta el viernes siguiente, sin descuento.',
  },
  {
    categoria: 'Problema técnico',
    descripcion: 'Tiene dudas sobre cómo desplegar la aplicación en el servidor de la empresa.',
    respuesta: 'Se recomienda usar contenedores y coordinar una ventana de despliegue con el área de TI.',
  },
];

const MEDIOS: MedioAtencion[] = ['presencial', 'videollamada', 'correo_electronico', 'presencial', 'otro'];

const PLANTILLAS_REUNION_INDIVIDUAL: {
  minuta: string;
  acuerdos: { descripcion: string; responsable: ResponsableAcuerdo; dias: number }[];
}[] = [
  {
    minuta: 'Revisión del avance: el estudiante presenta el estado del desarrollo y los principales obstáculos.',
    acuerdos: [{ descripcion: 'Corregir las observaciones del informe de avance', responsable: 'estudiante', dias: 10 }],
  },
  {
    minuta: 'Seguimiento por atraso en las entregas: se acuerda un plan para ponerse al día.',
    acuerdos: [
      { descripcion: 'Entregar los informes semanales pendientes', responsable: 'estudiante', dias: 7 },
      { descripcion: 'Contactar al supervisor externo para confirmar la asistencia del estudiante', responsable: 'profesor', dias: 5 },
    ],
  },
];

const REUNION_GRUPAL = {
  minuta: 'Reunión de inicio: se revisan las fechas del semestre, la pauta de evaluación y el formato de los informes.',
  acuerdos: [
    { descripcion: 'Enviar el plan de trabajo firmado por el supervisor', responsable: 'estudiante' as const, dias: 14 },
    { descripcion: 'Publicar la pauta de evaluación en el aula virtual', responsable: 'profesor' as const, dias: 7 },
  ],
};

const crearSeguimiento = async (usuarios: IdsUsuarios, estudiantes: number[]) => {
  if ((await prisma.inscripcionPractica.count()) > 0) {
    console.log('• Seguimiento: ya hay inscripciones, se omiten inscripciones, consultas y reuniones');
    return;
  }

  // Todo el seguimiento va en una transacción: si algo falla, no queda a medias y el
  // próximo arranque lo vuelve a intentar desde cero
  await prisma.$transaction(
    async (tx) => {
      const periodos = await tx.periodoAcademico.findMany();
      const practicas = await tx.asignaturaPractica.findMany();
      const hoy = new Date();
      const periodoActivo = PERIODOS.find((p) => p.es_activo)!.codigo;

      // Si la fecha límite ya pasó: cumplido, o vencido 1 de cada 4 veces. Si no ha pasado: pendiente
      let contadorAcuerdos = 0;
      const estadoAcuerdo = (fechaLimite: Date) => {
        contadorAcuerdos++;
        if (fechaLimite >= hoy) return 'pendiente' as const;
        return contadorAcuerdos % 4 === 0 ? ('vencido' as const) : ('cumplido' as const);
      };

      // 1. Inscripciones y guías
      const inscripciones: { id: number; periodo: string; guias: string[] }[] = [];
      for (const [indiceEstudiante, codigoPeriodo, numeroPractica, guias] of INSCRIPCIONES) {
        const inscripcion = await tx.inscripcionPractica.create({
          data: {
            id_estudiante: estudiantes[indiceEstudiante]!,
            id_periodo_academico: periodos.find((p) => p.codigo === codigoPeriodo)!.id_periodo_academico,
            id_asignatura_practica: practicas.find((p) => p.numero_practica === numeroPractica)!.id_asignatura_practica,
            fecha_inscripcion: PERIODOS.find((p) => p.codigo === codigoPeriodo)!.inicio,
            estado: codigoPeriodo === periodoActivo ? 'activa' : 'cerrada',
            guias: { create: guias.map((clave) => ({ id_usuario: usuarios[clave]! })) },
          },
        });
        inscripciones.push({ id: inscripcion.id_inscripcion_practica, periodo: codigoPeriodo, guias });
      }

      // 2. Consultas: 2 por inscripción; 1 de cada 4 la atiende coordinación
      let totalConsultas = 0;
      for (const [i, inscripcion] of inscripciones.entries()) {
        const inicio = PERIODOS.find((p) => p.codigo === inscripcion.periodo)!.inicio;
        for (let k = 0; k < 2; k++) {
          const n = i * 2 + k;
          const plantilla = PLANTILLAS_CONSULTA[n % PLANTILLAS_CONSULTA.length]!;
          const fecha = sumarDias(inicio, 7 + ((n * 11) % 90));
          fecha.setHours(9 + (n % 8), (n * 15) % 60);

          await tx.consulta.create({
            data: {
              id_inscripcion_practica: inscripcion.id,
              id_usuario: n % 4 === 3 ? usuarios['coordinadora']! : usuarios[inscripcion.guias[0]!]!,
              fecha_hora: fecha,
              medio_atencion: MEDIOS[n % MEDIOS.length]!,
              ...plantilla,
            },
          });
          totalConsultas++;
        }
      }

      // 3. Reuniones grupales: una de inicio por profesor y período, con todos sus estudiantes
      let totalReuniones = 0;
      const grupos = new Map<string, number[]>();
      for (const inscripcion of inscripciones) {
        const clave = `${inscripcion.guias[0]}|${inscripcion.periodo}`;
        grupos.set(clave, [...(grupos.get(clave) ?? []), inscripcion.id]);
      }
      for (const [clave, ids] of grupos) {
        if (ids.length < 2) continue;
        const [profesor, periodo] = clave.split('|') as [string, string];
        const fecha = sumarDias(PERIODOS.find((p) => p.codigo === periodo)!.inicio, 3);
        fecha.setHours(10, 0);

        await tx.reunion.create({
          data: {
            id_usuario: usuarios[profesor]!,
            fecha_hora: fecha,
            duracion_minutos: 60,
            tipo: 'grupal',
            minuta: REUNION_GRUPAL.minuta,
            participaciones: { create: ids.map((id) => ({ id_inscripcion_practica: id })) },
            acuerdos: {
              create: REUNION_GRUPAL.acuerdos.map(({ dias, ...acuerdo }) => {
                const fecha_limite = sumarDias(fecha, dias);
                return { ...acuerdo, fecha_limite, estado: estadoAcuerdo(fecha_limite) };
              }),
            },
          },
        });
        totalReuniones++;
      }

      // 4. Reuniones individuales: una de cada dos inscripciones; 1 de cada 3 la registra coordinación
      for (const [i, inscripcion] of inscripciones.entries()) {
        if (i % 2 === 1) continue;
        const plantilla = PLANTILLAS_REUNION_INDIVIDUAL[(i / 2) % PLANTILLAS_REUNION_INDIVIDUAL.length]!;
        // En el semestre activo, a fines de noviembre: así quedan acuerdos pendientes
        const dias = inscripcion.periodo === periodoActivo ? 100 + (i % 12) : 40 + ((i * 7) % 50);
        const fecha = sumarDias(PERIODOS.find((p) => p.codigo === inscripcion.periodo)!.inicio, dias);
        fecha.setHours(15, 30);

        await tx.reunion.create({
          data: {
            id_usuario: (i / 2) % 3 === 2 ? usuarios['coordinadora']! : usuarios[inscripcion.guias[0]!]!,
            fecha_hora: fecha,
            duracion_minutos: 30,
            tipo: 'individual',
            minuta: plantilla.minuta,
            participaciones: { create: { id_inscripcion_practica: inscripcion.id } },
            acuerdos: {
              create: plantilla.acuerdos.map(({ dias, ...acuerdo }) => {
                const fecha_limite = sumarDias(fecha, dias);
                return { ...acuerdo, fecha_limite, estado: estadoAcuerdo(fecha_limite) };
              }),
            },
          },
        });
        totalReuniones++;
      }

      console.log(
        `✔ Seguimiento: ${inscripciones.length} inscripciones, ${totalConsultas} consultas, ${totalReuniones} reuniones`,
      );
    },
    { timeout: 60_000 },
  );
};

/** Carga todos los datos de prueba. Lo que ya existe no se duplica. */
export const poblarDatosPrueba = async (): Promise<void> => {
  await crearCatalogos();
  const usuarios = await crearUsuarios();
  const estudiantes = await crearEstudiantes();
  await crearSeguimiento(usuarios, estudiantes);
};

/**
 * Carga los datos de prueba solo si la base de datos no está poblada, es decir, si no hay
 * inscripciones. Así el arranque no repite el trabajo cuando los datos ya están.
 */
export const poblarSiEstaVacia = async (): Promise<void> => {
  if ((await prisma.inscripcionPractica.count()) > 0) {
    console.log('✔ Datos de prueba: la base de datos ya está poblada');
    return;
  }
  console.log('• Datos de prueba: la base de datos está vacía, cargando...');
  await poblarDatosPrueba();
};
