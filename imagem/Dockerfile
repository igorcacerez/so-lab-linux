FROM i386/debian:bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive

# Sistema base (modo texto, sem interface grafica: mais leve no navegador)
RUN apt-get update && apt-get install -y --no-install-recommends \
    linux-image-686 systemd-sysv locales sudo nano vim-tiny less procps psmisc \
    iproute2 iputils-ping openssh-server cron tree file bash-completion \
    man-db manpages ncurses-term apt-utils ca-certificates zip unzip dbus libpam-systemd libterm-readline-perl-perl whiptail kexec-tools \
 && rm -rf /var/lib/apt/lists/*

# Repositorio local: apt install funciona sem internet
RUN mkdir -p /var/local/repo && cd /var/local/repo && apt-get update && \
    apt-get install -y --download-only --no-install-recommends htop nginx curl cowsay sl neofetch figlet && \
    mv /var/cache/apt/archives/*.deb . && \
    apt-ftparchive packages . > Packages && gzip -k Packages && apt-ftparchive release . > Release && \
    rm -rf /var/lib/apt/lists/* && \
    rm -f /etc/apt/sources.list.d/debian.sources /etc/apt/sources.list && \
    echo 'deb [trusted=yes] file:/var/local/repo ./' > /etc/apt/sources.list

RUN sed -i 's/# pt_BR.UTF-8/pt_BR.UTF-8/' /etc/locale.gen && echo 'pt_BR.UTF-8 UTF-8' >> /etc/locale.gen && locale-gen && \
    echo 'LANG=pt_BR.UTF-8' > /etc/default/locale && \
    ln -sf /usr/share/zoneinfo/America/Sao_Paulo /etc/localtime

# Usuarios: aluno (senha aluno, sudo pede senha de verdade)
RUN useradd -m -s /bin/bash -G sudo,adm aluno && echo 'aluno:aluno' | chpasswd && \
    echo 'root:senai-root-2026' | chpasswd && \
    echo 'srv-novabyte' > /etc/hostname && \
    sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin yes/' /etc/ssh/sshd_config

COPY arquivos/ /
RUN cat /etc/profile.d/novabyte.sh >> /home/aluno/.bashrc && chmod 600 /home/aluno/.segredo && chmod 700 /root && \
    chmod +x /usr/local/bin/* && chown -R aluno:aluno /home/aluno && \
    chown root:adm /var/log/syslog && chmod 640 /var/log/syslog && \
    systemctl enable backup.service minerador.service agente-v86.service && \
    systemctl disable systemd-timesyncd.service apt-daily.timer apt-daily-upgrade.timer man-db.timer e2scrub_all.timer fstrim.timer 2>/dev/null || true

# Login automatico do aluno no console serial
RUN mkdir -p /etc/systemd/system/console-getty.service.d && \
    printf '[Service]\nExecStart=\nExecStart=-/sbin/agetty --autologin aluno --noclear --keep-baud console 115200,38400,9600 xterm-256color\n' \
    > /etc/systemd/system/console-getty.service.d/autologin.conf && \
    systemctl mask getty@tty1.service getty-static.service

# Boot pelo sistema de arquivos 9p do v86
RUN printf '%s\n' 9p 9pnet 9pnet_virtio virtio virtio_ring virtio_pci >> /etc/initramfs-tools/modules && \
    printf '%s\n' '#!/bin/sh' 'case $1 in prereqs) exit 0;; esac' '. /scripts/functions' \
    'mkdir -p ${rootmnt}' \
    'mount -n -t 9p -o trans=virtio,version=9p2000.L,cache=loose,rw host9p ${rootmnt}' \
    > /etc/initramfs-tools/scripts/boot-9p && chmod +x /etc/initramfs-tools/scripts/boot-9p && \
    echo 'BOOT=boot-9p' >> /etc/initramfs-tools/initramfs.conf && update-initramfs -u

# Historico gravado a cada comando (para conferir as missoes) e journal persistente
RUN printf '\nshopt -s histappend\nPROMPT_COMMAND="history -a"\nHISTTIMEFORMAT="%%d/%%m %%H:%%M  "\n' >> /etc/bash.bashrc && \
    mkdir -p /var/log/journal && systemctl enable agente-v86.service

# remove o bloqueio de servicos que o Docker deixa (senao o nginx nao inicia apos instalar)
RUN rm -f /usr/sbin/policy-rc.d /.dockerenv
