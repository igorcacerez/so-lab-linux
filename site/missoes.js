/* Missões. "ok" é um comando bash rodado como root num canal invisível; a missão vale se imprimir 1. */
'use strict';
const H = '/home/aluno', N = H + '/novabyte', HI = H + '/.bash_history';
const sim = c => `(${c}) >/dev/null 2>&1 && echo 1`;
const hist = re => sim(`grep -qE '${re}' ${HI}`);
const TRILHAS = {
  '09': {
    nome: 'Aula 09 · Terminal', ctx: 'A NovaByte recebeu um servidor Linux. Seu primeiro dia: organizar os arquivos e investigar o log, sem mouse.',
    m: [
      { id: 'pwd', t: 'Descubra em que pasta você está.', d: 'Use <code>pwd</code> (print working directory).', ok: hist('^pwd') },
      { id: 'oculto', t: 'Liste a sua pasta mostrando os arquivos ocultos, em formato longo.', d: '<code>ls -la</code>. Arquivos ocultos começam com ponto.', ok: hist('^(ll( |$)|ls( +-[a-zA-Z]+)* +-[a-zA-Z]*(a[a-zA-Z]*l|l[a-zA-Z]*a)|ls( +-[a-zA-Z]+)* +-[a-zA-Z]*a[a-zA-Z]* +-[a-zA-Z]*l|ls( +-[a-zA-Z]+)* +-[a-zA-Z]*l[a-zA-Z]* +-[a-zA-Z]*a)') },
      { id: 'segredo', t: 'Leia o conteúdo do arquivo oculto.', d: '<code>cat .segredo</code>', ok: hist('^(cat|less|more|head|tail|nano).*\\.segredo') },
      { id: 'estrutura', t: 'Crie a pasta <code>novabyte</code> com as subpastas <code>financeiro</code>, <code>rh</code> e <code>ti</code>.', d: '<code>mkdir -p novabyte/financeiro novabyte/rh novabyte/ti</code>', ok: sim(`test -d ${N}/financeiro -a -d ${N}/rh -a -d ${N}/ti`) },
      { id: 'inventario', t: 'Crie <code>novabyte/ti/inventario.txt</code> com pelo menos 3 equipamentos, um por linha.', d: 'Use o nano, ou: <code>echo "notebook" >> novabyte/ti/inventario.txt</code> três vezes.', ok: sim(`[ $(grep -c . ${N}/ti/inventario.txt) -ge 3 ]`) },
      { id: 'imagens', t: 'Mova todas as imagens de <code>Downloads</code> (.jpg e .png) para <code>novabyte/imagens</code>.', d: 'Crie a pasta e use curingas: <code>mv Downloads/*.jpg Downloads/*.png novabyte/imagens/</code>', ok: sim(`test -f ${N}/imagens/foto1.jpg -a -f ${N}/imagens/foto2.jpg -a -f ${N}/imagens/logo.png && ! ls ${H}/Downloads/*.jpg ${H}/Downloads/*.png`) },
      { id: 'copia', t: 'Copie <code>contrato.pdf</code> para <code>novabyte/financeiro</code>, sem tirar o original de Downloads.', d: '<code>cp Downloads/contrato.pdf novabyte/financeiro/</code>', ok: sim(`test -f ${N}/financeiro/contrato.pdf -a -f ${H}/Downloads/contrato.pdf`) },
      { id: 'renomeia', t: 'Renomeie <code>Documentos/reuniao.txt</code> para <code>pauta-segunda.txt</code>.', d: 'No Linux, renomear é mover: <code>mv Documentos/reuniao.txt Documentos/pauta-segunda.txt</code>', ok: sim(`test -f ${H}/Documentos/pauta-segunda.txt -a ! -e ${H}/Documentos/reuniao.txt`) },
      { id: 'apaga', t: 'Apague o arquivo suspeito <code>Downloads/instalador.sh</code>.', d: '<code>rm Downloads/instalador.sh</code>. Atenção: não existe lixeira.', ok: sim(`! find ${H} -name instalador.sh | grep -q .`) },
      { id: 'log', t: 'No log <code>/var/log/syslog</code>, mostre só as linhas de login que falharam.', d: '<code>grep Failed /var/log/syslog</code>', ok: sim(`grep -qiE '^grep .*failed.*syslog' ${HI}`) },
      { id: 'conta', t: 'Conte essas linhas e salve só o número em <code>novabyte/ti/falhas.txt</code>.', d: 'Use pipe e redirecionamento: <code>grep Failed /var/log/syslog | wc -l > novabyte/ti/falhas.txt</code>', ok: sim(`[ "$(tr -d ' \\n' < ${N}/ti/falhas.txt)" = 4 ]`) },
      { id: 'campinas', t: 'Salve em <code>novabyte/financeiro/campinas.csv</code> só os clientes de Campinas.', d: '<code>grep Campinas Documentos/clientes.csv > novabyte/financeiro/campinas.csv</code>', ok: sim(`f=${N}/financeiro/campinas.csv; [ $(grep -c Campinas $f) -eq 3 ] && [ $(grep -c . $f) -eq 3 ]`) },
      { id: 'find', t: 'Use o <code>find</code> para listar todos os arquivos .txt dentro de <code>novabyte</code>.', d: '<code>find novabyte -name "*.txt"</code>', ok: hist('^find .*-i?name') },
      { id: 'script', t: 'Crie o script <code>novabyte/ti/relatorio.sh</code>, dê permissão de execução e rode.', d: 'No nano escreva:<br><code>#!/bin/bash</code><br><code>date</code><br><code>ls ~/novabyte</code><br>Depois: <code>chmod +x novabyte/ti/relatorio.sh</code> e <code>./novabyte/ti/relatorio.sh</code>', ok: sim(`test -x ${N}/ti/relatorio.sh && grep -qE '^(\\./|~/|/home/aluno/|bash |sh |[a-z]).*relatorio\\.sh *$' ${HI}`) }
    ]
  },
  '10': {
    nome: 'Aula 10 · Administração', ctx: 'Agora você é o administrador do servidor da NovaByte: pacotes, usuários, permissões, processos, serviços e boot.',
    m: [
      { id: 'update', t: 'Atualize a lista de pacotes.', d: '<code>sudo apt update</code>. A senha do aluno é <code>aluno</code>. Ao digitar senha, nada aparece na tela: é normal.', ok: sim(`ls /var/lib/apt/lists | grep -q Packages`) },
      { id: 'instala', t: 'Instale o <code>htop</code> e o servidor web <code>nginx</code>.', d: '<code>sudo apt install htop nginx</code>', ok: sim(`dpkg -s htop && dpkg -s nginx`) },
      { id: 'site', t: 'Confira se o nginx está rodando e se o site responde.', d: '<code>systemctl status nginx</code>, depois <code>sudo apt install curl</code> e <code>curl localhost</code>', ok: sim(`systemctl is-active nginx && grep -qE '^(sudo )?systemctl status nginx' ${HI} && grep -qE 'curl .*(localhost|127)' ${HI}`) },
      { id: 'grupos', t: 'Crie os grupos <code>financeiro</code> e <code>rh</code>.', d: '<code>sudo groupadd financeiro</code> e <code>sudo groupadd rh</code>', ok: sim(`getent group financeiro && getent group rh`) },
      { id: 'usuarios', t: 'Crie <code>maria</code> (financeiro) e <code>joao</code> (rh), cada um com pasta pessoal.', d: '<code>sudo useradd -m -s /bin/bash -G financeiro maria</code><br><code>sudo useradd -m -s /bin/bash -G rh joao</code>', ok: sim(`id -nG maria | grep -qw financeiro && id -nG joao | grep -qw rh && test -d /home/maria -a -d /home/joao`) },
      { id: 'senhas', t: 'Defina uma senha para maria e para joao.', d: '<code>sudo passwd maria</code> e <code>sudo passwd joao</code>', ok: sim(`[ "$(passwd -S maria | cut -d' ' -f2)$(passwd -S joao | cut -d' ' -f2)" = PP ]`) },
      { id: 'pasta', t: 'Crie <code>/srv/financeiro</code> com dono root, grupo financeiro e permissão 770.', d: '<code>sudo mkdir /srv/financeiro</code><br><code>sudo chown root:financeiro /srv/financeiro</code><br><code>sudo chmod 770 /srv/financeiro</code>', ok: sim(`[ "$(stat -c '%U:%G %a' /srv/financeiro)" = "root:financeiro 770" ]`) },
      { id: 'maria', t: 'Entre como maria e crie <code>/srv/financeiro/relatorio.txt</code>.', d: '<code>su - maria</code>, depois <code>touch /srv/financeiro/relatorio.txt</code>. Para voltar: <code>exit</code>', ok: sim(`[ "$(stat -c %U /srv/financeiro/relatorio.txt)" = maria ]`) },
      { id: 'joao', t: 'Prove que joao NÃO consegue entrar em <code>/srv/financeiro</code>.', d: '<code>su - joao</code> e tente <code>ls /srv/financeiro</code>. A mensagem de erro é a prova.', ok: sim(`grep -q /srv/financeiro /home/joao/.bash_history`) },
      { id: 'minerador', t: 'Tem um processo suspeito rodando. Ache e encerre.', d: '<code>ps aux</code> mostra todos os processos. Procure algo estranho, anote o PID e use <code>kill PID</code>. Ele volta? Investigue com <code>systemctl</code>.', ok: sim(`! pgrep -f '^\./minerador'`) },
      { id: 'backup', t: 'O serviço <code>backup</code> falhou. Descubra o motivo e escreva em <code>~/ocorrencia.txt</code>.', d: '<code>systemctl status backup</code> e <code>journalctl -u backup</code>. Depois: <code>nano ~/ocorrencia.txt</code>', ok: sim(`grep -qiE 'espa|cheio|disco' ${H}/ocorrencia.txt`) },
      { id: 'ssh', t: 'Alguém tentou entrar como root pela rede. Proíba o login do root no SSH e reinicie o serviço.', d: '<code>sudo nano /etc/ssh/sshd_config</code>, troque para <code>PermitRootLogin no</code>, salve e rode <code>sudo systemctl restart ssh</code>', ok: sim(`grep -qE '^\\s*PermitRootLogin\\s+no' /etc/ssh/sshd_config && [ $(date -d "$(systemctl show ssh -p ActiveEnterTimestamp --value)" +%s) -ge $(stat -c %Y /etc/ssh/sshd_config) ]`) },
      { id: 'reboot', t: 'Reinicie o servidor e confira se o nginx voltou sozinho.', d: '<code>sudo reboot</code>. Depois do boot: <code>systemctl status nginx</code>', ok: sim(`[ $(grep -c . /var/lib/novabyte/boots) -ge 2 ] && systemctl is-active nginx`) }
    ]
  },
  livre: { nome: 'Livre', ctx: 'Terminal sem missões, para treinar e para o professor demonstrar.', m: [] }
};
const PERGUNTAS = {
  '09': ['Qual a diferença entre caminho absoluto e relativo? Dê um exemplo que você usou hoje.', 'Por que o rm é perigoso no Linux?'],
  '10': ['Por que o servidor não deixa o aluno instalar pacotes sem sudo?', 'O que os números 770 significam para dono, grupo e outros?']
};
