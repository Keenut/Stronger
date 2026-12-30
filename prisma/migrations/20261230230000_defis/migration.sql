-- CreateTable
CREATE TABLE "defi" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "date_debut" TIMESTAMP(3) NOT NULL,
    "date_fin" TIMESTAMP(3) NOT NULL,
    "groupe_id" INTEGER NOT NULL,
    "discipline_id" INTEGER NOT NULL,
    "createur_id" INTEGER NOT NULL,
    "date_creation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "defi_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "defi" ADD CONSTRAINT "defi_groupe_id_fkey" FOREIGN KEY ("groupe_id") REFERENCES "groupe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "defi" ADD CONSTRAINT "defi_discipline_id_fkey" FOREIGN KEY ("discipline_id") REFERENCES "discipline"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "defi" ADD CONSTRAINT "defi_createur_id_fkey" FOREIGN KEY ("createur_id") REFERENCES "utilisateur"("id") ON DELETE CASCADE ON UPDATE CASCADE;
