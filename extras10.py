# Acrescenta 3 missões extras à trilha 10 do laboratório Linux
import pathlib
S = pathlib.Path(__file__).resolve().parent / 'site'
m = (S / 'missoes.js').read_text(encoding='utf8')
X = r""",
      { id: 'x1', t: '<b>Extra 1:</b> descubra qual serviço FALHOU no boot sem olhar a lista inteira e grave o nome em <code>~/falhou.txt</code>.', d: '<code>systemctl --failed</code> mostra só os que falharam.', ok: sim(`grep -qi backup ${H}/falhou.txt && grep -qE 'systemctl .*--failed' ${HI}`) },
      { id: 'x2', t: '<b>Extra 2:</b> deixe <code>~/ocorrencia.txt</code> com permissão <b>640</b>: você lê e escreve, o grupo só lê, os outros nada.', d: '<code>chmod 640 ~/ocorrencia.txt</code> e confira com <code>ls -l</code>.', ok: sim(`[ "$(stat -c %a ${H}/ocorrencia.txt)" = 640 ]`) },
      { id: 'x3', t: '<b>Extra 3:</b> crie o grupo <code>ti</code>, coloque o <b>aluno</b> nele e prove com o comando que lista os grupos de um usuário.', d: '<code>sudo groupadd ti</code>, <code>sudo usermod -aG ti aluno</code> e depois <code>id aluno</code> (ou <code>groups aluno</code>).', ok: sim(`id -nG aluno | grep -qw ti && grep -qE '^(id|groups)( aluno)?\\s*$' ${HI}`) }"""
alvo = "systemctl is-active nginx`) }"
i = m.rindex(alvo) + len(alvo)
m = m[:i] + X + m[i:]
(S / 'missoes.js').write_text(m, encoding='utf8')
h = (S / 'index.html').read_text(encoding='utf8').replace('missoes.js?v=4', 'missoes.js?v=5')
(S / 'index.html').write_text(h, encoding='utf8')
print('ok')
