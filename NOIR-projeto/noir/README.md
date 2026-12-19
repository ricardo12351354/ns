# NOIR

Aplicação desktop para Windows (Electron). 11 secções: Início, HUD, Fundos, Aplicações, Ficheiros, Widgets, Modos, Áudio, Sono, Definições, Sobre.

## Gerar o instalador .exe (a forma mais fácil — sem instalar nada)
1. Cria uma conta em https://github.com e um repositório novo (privado serve).
2. Carrega para lá o conteúdo desta pasta (botão "Add file" > "Upload files", arrasta tudo menos `node_modules`).
3. Vai ao separador **Actions** > "Gerar instalador NOIR (Windows)" > **Run workflow**.
4. Quando terminar (uns 3 a 5 minutos), abre a execução e descarrega **NOIR-instalador**. Lá dentro está `NOIR-Setup-1.0.0.exe`.

## Gerar o instalador no próprio Windows
1. Instala o Node.js LTS (https://nodejs.org).
2. Na pasta do projeto, abre o PowerShell e corre:
   ```
   npm install
   npm run dist
   ```
3. O instalador aparece em `dist\NOIR-Setup-1.0.0.exe`.

## Só experimentar (sem instalar)
```
npm install
npm start
```

## Testes
`npm test` (preferências e pesquisa de ficheiros).
