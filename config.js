/* Réglages du site. Remplir editeur avant l'ouverture, puis : node tools/lancer.mjs https://domaine.fr
   Les offres doivent rester identiques à functions/_lib/offres.js */
window.CONFIG = {
  id: 'plan-prevention', marque: 'Plan de Prévention Express', url: '',
  lancement: false,
  editeur: { nom: '', statut: '', siret: '', adresse: '', email: '', telephone: '', directeur: '' },
  hebergeur: { nom: 'GitHub, Inc.', adresse: '88 Colin P Kelly Jr St, San Francisco, CA 94107, États-Unis' },
  offres: [
    { id: 'complet', nom: 'Un document', prix: 49, documents: 1, description: 'Un plan de prévention ou un protocole de sécurité, avec toutes ses annexes. Modifiable et téléchargeable pendant 12 mois.' },
    { id: 'pack10', nom: 'Pack 10 documents', prix: 199, documents: 10, inclut: ['complet'], description: 'Dix documents au choix, plans ou protocoles, à préparer dans les 12 mois.' }
  ]
};
