// Tipos de dia aceitos pelo backend (enum TipoDia) e o texto mostrado na tela.
// A US11T06 reaproveita nomeTipoDia() para mostrar o tipo de cada horário.
export const TIPOS_DIA = [
  { valor: 'DIAUTIL', nome: 'Dia útil' },
  { valor: 'SABADO', nome: 'Sábado' },
  { valor: 'DOMINGO', nome: 'Domingo' },
  { valor: 'FERIADO', nome: 'Feriado' },
]

export function nomeTipoDia(valor) {
  return TIPOS_DIA.find((t) => t.valor === valor)?.nome ?? valor
}
