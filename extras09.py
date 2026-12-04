# Acrescenta 3 missões extras à trilha 09 do laboratório Linux (para quem termina antes)
import pathlib
S = pathlib.Path(__file__).resolve().parent / 'site'
m = (S / 'missoes.js').read_text(encoding='utf8')
X = r""",
      { id: 'x1', t: '<b>Extra 1:</b> qual é o MAIOR arquivo direto dentro de <code>/var/log</code>? Grave só o nome em <code>novabyte/ti/maior-log.txt</code>.', d: '<code>ls -lS /var/log</code> ordena por tamanho. Ou: <code>ls -S /var/log | head -1</code>', ok: sim(`grep -qw "$(ls -S /var/log | head -1)" ${N}/ti/maior-log.txt`) },
      { id: 'x2', t: '<b>Extra 2:</b> conte quantos clientes existem em CADA cidade e salve em <code>novabyte/financeiro/por-cidade.txt</code>.', d: 'A cidade é a 3ª coluna e o separador é o ponto e vírgula: <code>cut -d&quot;;&quot; -f3 Documentos/clientes.csv | sort | uniq -c</code>', ok: sim(`grep -qE '^ *3 +Campinas' ${N}/financeiro/por-cidade.txt && [ $(grep -c . ${N}/financeiro/por-cidade.txt) -ge 3 ]`) },
      { id: 'x3', t: '<b>Extra 3:</b> sem abrir pasta por pasta, descubra QUAL arquivo de <code>/etc</code> contém o texto <code>srv-novabyte</code> e salve o caminho em <code>novabyte/ti/onde.txt</code>.', d: '<code>grep -rl srv-novabyte /etc 2&gt;/dev/null</code>', ok: sim(`grep -q '/etc/hostname' ${N}/ti/onde.txt`) }"""
alvo = r"relatorio\\.sh *$' ${HI}`) }"
i = m.index(alvo) + len(alvo)
m = m[:i] + X + m[i:]
(S / 'missoes.js').write_text(m, encoding='utf8')
i2 = (S / 'index.html').read_text(encoding='utf8').replace('missoes.js?v=3', 'missoes.js?v=4')
(S / 'index.html').write_text(i2, encoding='utf8')
print('ok')
