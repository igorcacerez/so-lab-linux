# Acrescenta a trilha da aula 07 (perícia do servidor) ao laboratório Linux
import pathlib
S = pathlib.Path(__file__).resolve().parent / 'site'
m = (S / 'missoes.js').read_text(encoding='utf8')
T = r"""  '07': {
    nome: 'Aula 07 · Perícia do servidor', ctx: 'A NovaByte comprou um servidor usado e ninguém sabe o que tem nele. Você é o perito: descubra tudo pelo terminal e escreva o laudo em ~/pericia. As respostas só existem dentro desta máquina.',
    m: [
      { id: 'pasta', t: 'Crie a pasta <code>pericia</code> na sua pasta pessoal. Todas as respostas vão para lá.', d: '<code>mkdir ~/pericia</code>', ok: sim(`test -d ${H}/pericia`) },
      { id: 'distro', t: 'Descubra qual distribuição e versão está instalada. Grave o nome e o número da versão em <code>pericia/distro.txt</code>.', d: 'O arquivo <code>/etc/os-release</code> guarda isso. Leia com <code>cat</code> e depois escreva com <code>echo "..." &gt; pericia/distro.txt</code>.', ok: sim(`grep -qi debian ${H}/pericia/distro.txt && grep -q "$(. /etc/os-release; echo $VERSION_ID)" ${H}/pericia/distro.txt`) },
      { id: 'kernel', t: 'Descubra a versão exata do kernel e grave em <code>pericia/kernel.txt</code>.', d: '<code>uname -r</code>. Dá para gravar direto: <code>uname -r &gt; pericia/kernel.txt</code>', ok: sim(`grep -qF "$(uname -r)" ${H}/pericia/kernel.txt`) },
      { id: 'arq', t: 'O processador é de 32 ou de 64 bits? Grave só o número (32 ou 64) em <code>pericia/bits.txt</code>.', d: '<code>uname -m</code> mostra a arquitetura. <b>i686</b> é 32 bits, <b>x86_64</b> é 64 bits.', ok: sim(`[ "$(tr -dc 0-9 < ${H}/pericia/bits.txt)" = 32 ]`) },
      { id: 'pacotes', t: 'Conte quantos pacotes estão instalados agora e grave só o número em <code>pericia/pacotes.txt</code>.', d: '<code>dpkg -l</code> lista. As linhas que começam com <b>ii</b> são os instalados: <code>dpkg -l | grep ^ii | wc -l</code>', ok: sim(`n=$(tr -dc 0-9 < ${H}/pericia/pacotes.txt); [ -n "$n" ] && [ "$n" -ge $(($(dpkg -l | grep -c ^ii) - 15)) ] && [ "$n" -le $(dpkg -l | grep -c ^ii) ]`) },
      { id: 'dono', t: 'Que pacote instalou o comando <code>ls</code>? Grave o nome do pacote em <code>pericia/dono-ls.txt</code>.', d: '<code>dpkg -S /bin/ls</code> (ou <code>dpkg -S $(which ls)</code>)', ok: sim(`grep -qw coreutils ${H}/pericia/dono-ls.txt`) },
      { id: 'gpl', t: 'Encontre no sistema o texto completo da licença GPL versão 3 e mostre as 5 primeiras linhas.', d: 'As licenças comuns ficam em <code>/usr/share/common-licenses</code>. Use <code>ls</code> e depois <code>head -5</code>.', ok: hist('^head .*common-licenses/GPL-3') },
      { id: 'licnano', t: 'Qual licença o editor <code>nano</code> usa? Grave o nome (ex.: GPL-2, MIT...) em <code>pericia/licenca-nano.txt</code>.', d: 'Todo pacote Debian traz o arquivo <code>/usr/share/doc/NOME/copyright</code>. Procure a linha <b>License:</b> com <code>grep</code>.', ok: sim(`grep -qi 'gpl-3' ${H}/pericia/licenca-nano.txt`) },
      { id: 'raiz', t: 'Que tipo de sistema de arquivos está montado na raiz <code>/</code>? Grave em <code>pericia/raiz.txt</code>.', d: '<code>df -T /</code> mostra a coluna <b>Type</b>. Aqui não é ext4: o disco vem do navegador.', ok: sim(`grep -qi 9p ${H}/pericia/raiz.txt`) },
      { id: 'ram', t: 'Quanta memória RAM o servidor tem, em MB? Grave só o número em <code>pericia/ram.txt</code>.', d: '<code>free -m</code>. Use a coluna <b>total</b> da linha <b>Mem</b>.', ok: sim(`n=$(tr -dc 0-9 < ${H}/pericia/ram.txt); t=$(free -m | awk '/^Mem/{print $2}'); [ -n "$n" ] && [ $((n - t)) -le 3 ] && [ $((t - n)) -le 3 ]`) },
      { id: 'grafico', t: 'Este servidor tem ambiente gráfico? Prove: procure se existe algum pacote do GNOME, KDE ou XFCE e grave <b>sim</b> ou <b>nao</b> em <code>pericia/grafico.txt</code>.', d: '<code>dpkg -l | grep -i -E "gnome|kde|xfce"</code>. Se não aparecer nada, não tem.', ok: sim(`grep -qiE '^ *n[aã]o' ${H}/pericia/grafico.txt && grep -qiE 'dpkg .*(gnome|kde|xfce)' ${HI}`) },
      { id: 'pacote', t: 'Instale o pacote <code>figlet</code> pelo gerenciador de pacotes e use-o para escrever NOVABYTE em letras grandes.', d: '<code>sudo apt update</code>, <code>sudo apt install figlet</code> e <code>figlet NOVABYTE</code>. A senha é <code>aluno</code>.', ok: sim(`dpkg -s figlet && grep -qiE '^figlet ' ${HI}`) },
      { id: 'laudo', t: 'Escreva o laudo final em <code>pericia/laudo.txt</code> (no nano), com pelo menos 6 linhas: distro, versão do kernel, bits, quantidade de pacotes, RAM e se tem ambiente gráfico.', d: '<code>nano pericia/laudo.txt</code>. Use os valores que VOCÊ descobriu: o laudo é conferido contra a máquina.', ok: sim(`f=${H}/pericia/laudo.txt; [ $(grep -c . $f) -ge 6 ] && grep -qF "$(uname -r)" $f && grep -qi debian $f && grep -q 32 $f`) },
      { id: 'x1', t: '<b>Extra 1:</b> qual é o MAIOR pacote instalado (em tamanho)? Grave o nome em <code>pericia/maior.txt</code>.', d: '<code>dpkg-query -W -f=\'${Installed-Size} ${Package}\\n\' | sort -n | tail -1</code>', ok: sim(`grep -qw "$(dpkg-query -W -f='\${Installed-Size} \${Package}\\n' | sort -n | tail -1 | cut -d' ' -f2)" ${H}/pericia/maior.txt`) },
      { id: 'x2', t: '<b>Extra 2:</b> quantas licenças diferentes existem em <code>/usr/share/common-licenses</code>? Grave o número em <code>pericia/licencas.txt</code>.', d: '<code>ls /usr/share/common-licenses | wc -l</code>', ok: sim(`[ "$(tr -dc 0-9 < ${H}/pericia/licencas.txt)" = "$(ls /usr/share/common-licenses | wc -l)" ]`) },
      { id: 'x3', t: '<b>Extra 3:</b> que pacote fornece o comando <code>free</code>, e qual é a licença dele? Grave os dois em <code>pericia/free.txt</code>.', d: '<code>dpkg -S $(which free)</code> e depois o <code>copyright</code> do pacote.', ok: sim(`grep -qw procps ${H}/pericia/free.txt && grep -qi gpl ${H}/pericia/free.txt`) }
    ]
  },
"""
m = m.replace("const TRILHAS = {\n", "const TRILHAS = {\n" + T, 1)
m = m.replace("const PERGUNTAS = {\n", "const PERGUNTAS = {\n  '07': ['Por que o certo é dizer que Linux é um kernel, e não o sistema inteiro? Use o que você achou na perícia.', 'O nano é GPL. Se a NovaByte modificar o nano e vender para clientes, o que ela é obrigada a fazer?', 'Este servidor não tem ambiente gráfico. Isso é um defeito? Explique.'],\n", 1)
(S / 'missoes.js').write_text(m, encoding='utf8')
a = (S / 'app.js').read_text(encoding='utf8')
a = a.replace("['09', '10', 'livre'].map(", "['07', '09', '10', 'livre'].map(")
(S / 'app.js').write_text(a, encoding='utf8')
i = (S / 'index.html').read_text(encoding='utf8')
i = i.replace('missoes.js?v=2', 'missoes.js?v=3').replace('app.js?v=3', 'app.js?v=4')
(S / 'index.html').write_text(i, encoding='utf8')
print('ok')
