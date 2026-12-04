import tarfile, io, sys
src, dst = sys.argv[1], sys.argv[2]
fix = {'etc/hostname': b'srv-novabyte\n', 'etc/hosts': b'127.0.0.1 localhost\n127.0.1.1 srv-novabyte\n'}
with tarfile.open(src) as a, tarfile.open(dst, 'w') as b:
    for m in a:
        if m.name in fix: continue
        if m.name.startswith(('dev/', 'proc/', 'sys/')) and m.name.count('/') > 1 and m.type != tarfile.DIRTYPE: continue
        b.addfile(m, a.extractfile(m) if m.isfile() else None)
    for k, v in fix.items():
        i = tarfile.TarInfo(k); i.size = len(v); i.mode = 0o644; b.addfile(i, io.BytesIO(v))
