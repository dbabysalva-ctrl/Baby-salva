# Publicar
Descomprime el ZIP. Cambia `URL_DE_TU_REPO` por la dirección de tu repositorio.

```bash
git clone URL_DE_TU_REPO tienda
cd tienda
git checkout -b nueva-tienda
git rm -rq .
cp -a /ruta/a/dbaby-salva-nueva/. .
git status        # revisa que no falte nada que quieras conservar
git add -A
git commit -m "Nueva tienda D'Baby Salva"
git push -u origin nueva-tienda
```

`git rm` borra los archivos rastreados: si tu repositorio tiene cosas que no estaban en el ZIP (por ejemplo `wrangler.toml` o `.github/`), recupéralas con `git checkout main -- ruta`.

Prueba la rama y luego únela a `main` con un Pull Request. Cloudflare publicará desde `main` si ya está conectado. Sin build; la raíz es la carpeta de salida. Para volver atrás, revierte ese Pull Request.
