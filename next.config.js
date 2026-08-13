/** @type {import('next').NextConfig} */

// Em GitHub Pages de projeto (não do tipo <usuario>.github.io), o site fica publicado
// em usuario.github.io/<nome-do-repositorio>/ -- ou seja, com um "basePath". Esse valor
// é definido em tempo de build pelo workflow do GitHub Actions (.github/workflows/deploy.yml),
// que usa o nome do repositório automaticamente. Para rodar localmente (npm run dev),
// a variável fica vazia e o site funciona normalmente em localhost:3000/.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
  output: "export",
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  images: {
    unoptimized: true, // export estático não roda o otimizador de imagem do Next
  },
  reactStrictMode: true,
};

module.exports = nextConfig;
