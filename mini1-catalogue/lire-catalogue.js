const fs = require("fs");
const path = require("path");

const ANNEE_COURANTE = 2026;

const arreter = (message) => {
  console.error(`Erreur : ${message}`);
  process.exit(1);
};

const lireFichier = (chemin) => {
  try {
    return fs.readFileSync(chemin, "utf-8");
  } catch {
    arreter(`fichier introuvable (${path.basename(chemin)})`);
  }
};

const convertirJSON = (texte) => {
  try {
    return JSON.parse(texte);
  } catch {
    arreter("le contenu n'est pas un JSON valide");
  }
};

const chargerCatalogue = (chemin) => {
  const livres = convertirJSON(lireFichier(chemin));
  if (!Array.isArray(livres)) {
    arreter("le catalogue doit être un tableau de livres");
  }
  return livres;
};

const formaterPrix = (prix) =>
  typeof prix === "number" ? `${prix} FCFA` : "Prix non communiqué";

const afficherFiche = (livre) => {
  console.log(`
${livre.titre}
  Auteur    : ${livre.auteur}
  Année     : ${livre.annee} (${ANNEE_COURANTE - livre.annee} ans)
  Catégorie : ${livre.categorie}
  Prix      : ${formaterPrix(livre.prix)}
  Statut    : ${livre.disponible ? "Disponible" : "Emprunté"}`);
};

const compterDisponibles = (livres) => {
  let total = 0;
  for (const livre of livres) {
    if (livre.disponible) total++;
  }
  return total;
};

const calculerPrixMoyen = (livres) => {
  let somme = 0;
  let nombre = 0;
  for (const livre of livres) {
    if (typeof livre.prix === "number") {
      somme += livre.prix;
      nombre++;
    }
  }
  return nombre > 0 ? Math.round(somme / nombre) : 0;
};

const trouverPlusAncien = (livres) => {
  let plusAncien = livres[0];
  for (const livre of livres) {
    if (livre.annee < plusAncien.annee) plusAncien = livre;
  }
  return plusAncien;
};

const afficherStatistiques = (livres) => {
  const ancien = trouverPlusAncien(livres);
  console.log(`
=== STATISTIQUES ===
Nombre de livres     : ${livres.length}
Livres disponibles   : ${compterDisponibles(livres)}
Prix moyen           : ${calculerPrixMoyen(livres)} FCFA
Livre le plus ancien : ${ancien ? `${ancien.titre} (${ancien.annee})` : "aucun"}`);
};

const livres = chargerCatalogue(path.join(__dirname, "catalogue.json"));

console.log("=== CATALOGUE DE LA BIBLIOTHÈQUE ISTILE ===");
for (const livre of livres) {
  afficherFiche(livre);
}
afficherStatistiques(livres);
