/* App settings you may want to change. Money is stored in cents, so 4 cents = Ksh 0.04. */
window.ELIMU_CONFIG = {
  appName: "Elimu24 Academy",

  // Quiz rules
  freeQuestions: 15,        // free questions for each student, counted across ALL subjects and classes together
  freeResetDaily: false,    // true = the free questions come back every day; false = only 15 in total, then Premium
  sessionLength: 10,        // questions per quiz round
  pointsPerCorrect: 2,      // points for a correct answer (only the first time a question is answered correctly)
  centsPerCorrect: 4,       // 4 cents = Ksh 0.04
  minWithdrawCents: 500,    // Ksh 5.00

  // Premium (manual M-Pesa approval, see README)
  premium: {
    priceKsh: 10,
    hours: 12,
    mpesaNumber: "0740185347",
    mpesaName: "Amani Mwaka",
    requireMessage: true,   // student must paste the whole M-Pesa message (the app reads code, amount, name and time)
    maxAgeMinutes: 60       // a payment message older than this cannot be used
  },

  // Top-level folder name inside the Firebase Realtime Database
  dbRoot: "elimu24"
};