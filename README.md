# Emendas — 43 municípios do interior de PE (versão GitHub Pages)

Mesma versão do dashboard com dados reais (federais e estaduais, reaproveitados do projeto
[hermesalvesbr/emendas](https://github.com/hermesalvesbr/emendas)), adaptada para publicar
como site estático direto no **GitHub Pages** — sem depender do Vercel.

## O que muda em relação à versão Vercel

- `next.config.js` usa `output: "export"` (gera arquivos HTML/CSS/JS estáticos em vez de
  precisar de um servidor Node rodando).
- `basePath` dinâmico: como um repositório de projeto no GitHub Pages publica em
  `usuario.github.io/nome-do-repositorio/` (não na raiz), o app precisa saber desse prefixo
  para carregar corretamente os arquivos JS/CSS e os JSONs de dados. Isso é resolvido
  automaticamente pelo workflow (não precisa editar nada à mão), *exceto* se o seu
  repositório se chamar `<seu-usuario>.github.io` — nesse caso específico o GitHub Pages
  publica na raiz, sem prefixo algum, e o workflow também já detecta isso sozinho.
- `.github/workflows/deploy.yml`: builda e publica automaticamente a cada `git push` na
  branch `main`.
- `public/.nojekyll`: sem esse arquivo, o GitHub Pages ignora pastas que começam com `_`
  (como `_next`), quebrando o site.

## Como publicar

1. Suba este projeto para um repositório no GitHub (mesmos comandos de sempre):
   ```bash
   git init
   git add .
   git commit -m "Dashboard inicial"
   git branch -M main
   git remote add origin <URL_DO_SEU_REPOSITORIO>
   git push -u origin main
   ```

2. No GitHub, vá em **Settings → Pages** do repositório. Em "Build and deployment" →
   "Source", escolha **GitHub Actions** (não "Deploy from a branch" — o workflow já cuida
   disso).

3. Vá na aba **Actions** do repositório. O workflow "Deploy para o GitHub Pages" já deve
   estar rodando (disparado pelo push do passo 1). Se não rodou automaticamente, clique nele
   e depois em "Run workflow".

4. Quando o workflow terminar (ícone verde), seu site estará em:
   `https://<seu-usuario>.github.io/<nome-do-repositorio>/`

   Esse endereço também aparece em Settings → Pages depois do primeiro deploy bem-sucedido.

## Atualizar os dados

Mesmo processo do README da versão Vercel: substitua `public/data/federal.json` e
`public/data/estadual.json`, faça commit e push — o workflow builda e publica a nova versão
sozinho, sem nenhum passo manual adicional.

## Testar localmente antes de publicar

```bash
npm install
npm run dev          # modo desenvolvimento normal, em localhost:3000

# ou simular o build de produção estático:
NEXT_PUBLIC_BASE_PATH=/nome-do-seu-repositorio npm run build
npx serve out         # ou: cd out && python3 -m http.server 8080
```

## Créditos e limitações

Mesmas notas da versão anterior — ver rodapé do próprio painel: dados vêm do projeto
[hermesalvesbr/emendas](https://github.com/hermesalvesbr/emendas) (sem licença explícita no
momento da criação deste projeto; dê crédito visível se for publicar amplamente), o campo
"município" reflete a sede do beneficiário (não necessariamente o destino final do gasto), e
~14% das emendas federais executadas não têm autor identificável em fonte pública.
