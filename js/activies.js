/* ===== DADOS EDITÁVEIS DE TURMAS, CAPACIDADES E HORÁRIOS =====
   Altere abaixo ou use o botão "Editar" direto na página.
   EXCEÇÕES: Biblioteca e Bebê-teca funcionam em horário livre.

   Formato de cada turma:
   { nome: "Turma 1", dia: "Quarta-feira", horario: "17h às 19h", faixaEtaria: "Livre", local: "Sala 2" }
   Campos vazios ("") exibem "Consulte a unidade".
*/
window.TURMAS_DATA = {
  /* ---------- CULTURA ---------- */
  desenho: [
    { nome: "Turma 1", dia: "Quarta-feira", horario: "17h às 19h (provisório)", faixaEtaria: "", local: "" }
  ],
  libras: [
    { nome: "Turma 1", dia: "Segunda-feira", horario: "17h (provisório)", faixaEtaria: "", local: "" }
  ],
  teatro: [
    { nome: "Turma 1", dia: "Quarta-feira", horario: "17h às 18h", faixaEtaria: "18 a 59 anos", local: "" }
  ],

  /* ---------- ESPORTES ---------- */
  futsal: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Prédio das quadras" }
  ],
  natacao: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Piscinas" }
  ],
  volei: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Prédio das quadras" }
  ],
  basquete: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Prédio das quadras" }
  ],
  capoeira: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "" }
  ],
  jiujitsu: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "" }
  ],
  musculacao: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "" }
  ],

  /* ---------- CURSOS ---------- */
  avancatech: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Salas de atividades" }
  ],
  violao: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Salas de atividades" }
  ],
  espanhol: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Salas de atividades" }
  ],
  ingles: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Salas de atividades" }
  ],
  audiovisual: [
    { nome: "Turma 1", dia: "", horario: "", faixaEtaria: "", local: "Salas de atividades" }
  ]
};

/* Capacidade e horário de uso dos espaços em "Nossa Estrutura" */
window.ESTRUTURA_DATA = {
  quadras: { capacidade: "", horario: "" },
  piscinas: { capacidade: "", horario: "" },
  biblioteca: { capacidade: "" },
  bebeteca: { capacidade: "" },
  auditorio: { capacidade: "", horario: "" },
  salas: { capacidade: "", horario: "" }
};