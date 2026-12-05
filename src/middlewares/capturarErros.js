/**
 * O Express 4 não captura sozinho os erros de funções async.
 * Este "embrulho" garante que qualquer erro caia no tratador de erros global.
 */
module.exports = function capturarErros(funcao) {
  return (req, res, next) => Promise.resolve(funcao(req, res, next)).catch(next);
};
