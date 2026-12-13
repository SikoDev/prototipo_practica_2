-- CreateEnum
CREATE TYPE "estado_inscripcion" AS ENUM ('activa', 'cerrada');

-- CreateEnum
CREATE TYPE "responsable_acuerdo" AS ENUM ('estudiante', 'profesor');

-- CreateEnum
CREATE TYPE "estado_acuerdo" AS ENUM ('pendiente', 'cumplido', 'vencido');

-- CreateEnum
CREATE TYPE "tipo_reunion" AS ENUM ('individual', 'grupal');

-- CreateEnum
CREATE TYPE "medio_atencion" AS ENUM ('presencial', 'videollamada', 'correo_electronico', 'otro');

-- CreateTable
CREATE TABLE "rol" (
    "id_rol" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "rol_pkey" PRIMARY KEY ("id_rol")
);

-- CreateTable
CREATE TABLE "usuario" (
    "id_usuario" SERIAL NOT NULL,
    "rut" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellido_paterno" TEXT NOT NULL,
    "apellido_materno" TEXT,
    "correo_institucional" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "id_rol" INTEGER NOT NULL,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id_usuario")
);

-- CreateTable
CREATE TABLE "carrera" (
    "id_carrera" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "carrera_pkey" PRIMARY KEY ("id_carrera")
);

-- CreateTable
CREATE TABLE "periodo_academico" (
    "id_periodo_academico" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "semestre" INTEGER NOT NULL,
    "es_activo" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "periodo_academico_pkey" PRIMARY KEY ("id_periodo_academico")
);

-- CreateTable
CREATE TABLE "asignatura_practica" (
    "id_asignatura_practica" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "numero_practica" INTEGER NOT NULL,

    CONSTRAINT "asignatura_practica_pkey" PRIMARY KEY ("id_asignatura_practica")
);

-- CreateTable
CREATE TABLE "estudiante" (
    "id_estudiante" SERIAL NOT NULL,
    "rut" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellido_paterno" TEXT NOT NULL,
    "apellido_materno" TEXT,
    "correo_institucional" TEXT NOT NULL,
    "id_carrera" INTEGER NOT NULL,

    CONSTRAINT "estudiante_pkey" PRIMARY KEY ("id_estudiante")
);

-- CreateTable
CREATE TABLE "inscripcion_practica" (
    "id_inscripcion_practica" SERIAL NOT NULL,
    "fecha_inscripcion" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" "estado_inscripcion" NOT NULL DEFAULT 'activa',
    "id_estudiante" INTEGER NOT NULL,
    "id_periodo_academico" INTEGER NOT NULL,
    "id_asignatura_practica" INTEGER NOT NULL,

    CONSTRAINT "inscripcion_practica_pkey" PRIMARY KEY ("id_inscripcion_practica")
);

-- CreateTable
CREATE TABLE "consulta" (
    "id_consulta" SERIAL NOT NULL,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "medio_atencion" "medio_atencion" NOT NULL,
    "categoria" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "respuesta" TEXT,
    "id_inscripcion_practica" INTEGER NOT NULL,
    "id_usuario" INTEGER NOT NULL,

    CONSTRAINT "consulta_pkey" PRIMARY KEY ("id_consulta")
);

-- CreateTable
CREATE TABLE "reunion" (
    "id_reunion" SERIAL NOT NULL,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "duracion_minutos" INTEGER,
    "tipo" "tipo_reunion" NOT NULL,
    "minuta" TEXT,
    "id_usuario" INTEGER NOT NULL,

    CONSTRAINT "reunion_pkey" PRIMARY KEY ("id_reunion")
);

-- CreateTable
CREATE TABLE "acuerdo" (
    "id_acuerdo" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "responsable" "responsable_acuerdo" NOT NULL,
    "fecha_limite" DATE,
    "estado" "estado_acuerdo" NOT NULL DEFAULT 'pendiente',
    "id_reunion" INTEGER NOT NULL,

    CONSTRAINT "acuerdo_pkey" PRIMARY KEY ("id_acuerdo")
);

-- CreateTable
CREATE TABLE "guia" (
    "id_usuario" INTEGER NOT NULL,
    "id_inscripcion_practica" INTEGER NOT NULL,

    CONSTRAINT "guia_pkey" PRIMARY KEY ("id_usuario","id_inscripcion_practica")
);

-- CreateTable
CREATE TABLE "participa_en" (
    "id_inscripcion_practica" INTEGER NOT NULL,
    "id_reunion" INTEGER NOT NULL,

    CONSTRAINT "participa_en_pkey" PRIMARY KEY ("id_inscripcion_practica","id_reunion")
);

-- CreateIndex
CREATE UNIQUE INDEX "rol_nombre_key" ON "rol"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_rut_key" ON "usuario"("rut");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_correo_institucional_key" ON "usuario"("correo_institucional");

-- CreateIndex
CREATE UNIQUE INDEX "carrera_codigo_key" ON "carrera"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "periodo_academico_codigo_key" ON "periodo_academico"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "asignatura_practica_numero_practica_key" ON "asignatura_practica"("numero_practica");

-- CreateIndex
CREATE UNIQUE INDEX "estudiante_rut_key" ON "estudiante"("rut");

-- CreateIndex
CREATE UNIQUE INDEX "estudiante_correo_institucional_key" ON "estudiante"("correo_institucional");

-- AddForeignKey
ALTER TABLE "usuario" ADD CONSTRAINT "usuario_id_rol_fkey" FOREIGN KEY ("id_rol") REFERENCES "rol"("id_rol") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estudiante" ADD CONSTRAINT "estudiante_id_carrera_fkey" FOREIGN KEY ("id_carrera") REFERENCES "carrera"("id_carrera") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscripcion_practica" ADD CONSTRAINT "inscripcion_practica_id_estudiante_fkey" FOREIGN KEY ("id_estudiante") REFERENCES "estudiante"("id_estudiante") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscripcion_practica" ADD CONSTRAINT "inscripcion_practica_id_periodo_academico_fkey" FOREIGN KEY ("id_periodo_academico") REFERENCES "periodo_academico"("id_periodo_academico") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inscripcion_practica" ADD CONSTRAINT "inscripcion_practica_id_asignatura_practica_fkey" FOREIGN KEY ("id_asignatura_practica") REFERENCES "asignatura_practica"("id_asignatura_practica") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulta" ADD CONSTRAINT "consulta_id_inscripcion_practica_fkey" FOREIGN KEY ("id_inscripcion_practica") REFERENCES "inscripcion_practica"("id_inscripcion_practica") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consulta" ADD CONSTRAINT "consulta_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reunion" ADD CONSTRAINT "reunion_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "acuerdo" ADD CONSTRAINT "acuerdo_id_reunion_fkey" FOREIGN KEY ("id_reunion") REFERENCES "reunion"("id_reunion") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guia" ADD CONSTRAINT "guia_id_usuario_fkey" FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "guia" ADD CONSTRAINT "guia_id_inscripcion_practica_fkey" FOREIGN KEY ("id_inscripcion_practica") REFERENCES "inscripcion_practica"("id_inscripcion_practica") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participa_en" ADD CONSTRAINT "participa_en_id_inscripcion_practica_fkey" FOREIGN KEY ("id_inscripcion_practica") REFERENCES "inscripcion_practica"("id_inscripcion_practica") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participa_en" ADD CONSTRAINT "participa_en_id_reunion_fkey" FOREIGN KEY ("id_reunion") REFERENCES "reunion"("id_reunion") ON DELETE CASCADE ON UPDATE CASCADE;
