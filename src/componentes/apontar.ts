/**
 * Numa rede lenta a página já se lê, mas o JavaScript ainda vem a caminho.
 * Este bocadinho corre logo e aponta o que a pessoa escolhe, escreve ou toca entretanto.
 */
export const APONTAR = `(function(){var c=window.cedo={campos:{},botao:null},n=["input","click"],o=function(e){var t=e.target;if(e.type=="click"){var b=t.closest&&t.closest("button");if(b)c.botao=b}else if(t.id&&!/radio|checkbox|file/.test(t.type))c.campos[t.id]=t.value};n.forEach(function(i){addEventListener(i,o,true)});c.parar=function(){n.forEach(function(i){removeEventListener(i,o,true)});window.cedo=null}})()`;
