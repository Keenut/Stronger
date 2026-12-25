-- CreateEnum
CREATE TYPE "OrdreTri" AS ENUM ('ASC', 'DESC');

-- CreateEnum
CREATE TYPE "Visibilite" AS ENUM ('PRIVE', 'PUBLIC');

-- CreateTable
CREATE TABLE "utilisateur" (
    "id" SERIAL NOT NULL,
    "pseudo" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mot_de_passe_hash" TEXT NOT NULL,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "discipline" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "unite_mesure" TEXT NOT NULL,
    "ordre_tri" "OrdreTri" NOT NULL,

    CONSTRAINT "discipline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "performance" (
    "id" SERIAL NOT NULL,
    "valeur" DOUBLE PRECISION NOT NULL,
    "date_seance" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "utilisateur_id" INTEGER NOT NULL,
    "discipline_id" INTEGER NOT NULL,

    CONSTRAINT "performance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "groupe" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "visibilite" "Visibilite" NOT NULL,
    "code_invitation" TEXT,
    "createur_id" INTEGER NOT NULL,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "groupe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "groupe_discipline" (
    "groupe_id" INTEGER NOT NULL,
    "discipline_id" INTEGER NOT NULL,

    CONSTRAINT "groupe_discipline_pkey" PRIMARY KEY ("groupe_id","discipline_id")
);

-- CreateTable
CREATE TABLE "membre_groupe" (
    "utilisateur_id" INTEGER NOT NULL,
    "groupe_id" INTEGER NOT NULL,
    "date_adhesion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membre_groupe_pkey" PRIMARY KEY ("utilisateur_id","groupe_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "utilisateur_email_key" ON "utilisateur"("email");

-- CreateIndex
CREATE UNIQUE INDEX "discipline_nom_key" ON "discipline"("nom");

-- CreateIndex
CREATE UNIQUE INDEX "groupe_code_invitation_key" ON "groupe"("code_invitation");

-- AddForeignKey
ALTER TABLE "performance" ADD CONSTRAINT "performance_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance" ADD CONSTRAINT "performance_discipline_id_fkey" FOREIGN KEY ("discipline_id") REFERENCES "discipline"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "groupe" ADD CONSTRAINT "groupe_createur_id_fkey" FOREIGN KEY ("createur_id") REFERENCES "utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "groupe_discipline" ADD CONSTRAINT "groupe_discipline_groupe_id_fkey" FOREIGN KEY ("groupe_id") REFERENCES "groupe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "groupe_discipline" ADD CONSTRAINT "groupe_discipline_discipline_id_fkey" FOREIGN KEY ("discipline_id") REFERENCES "discipline"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membre_groupe" ADD CONSTRAINT "membre_groupe_utilisateur_id_fkey" FOREIGN KEY ("utilisateur_id") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membre_groupe" ADD CONSTRAINT "membre_groupe_groupe_id_fkey" FOREIGN KEY ("groupe_id") REFERENCES "groupe"("id") ON DELETE CASCADE ON UPDATE CASCADE;
