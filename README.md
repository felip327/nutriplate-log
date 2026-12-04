# NutriPlate Log (Aluno #06)

Diário fotográfico de refeições e calorias. React + Vite + TailwindCSS + Supabase + Capacitor.

- Login e cadastro (Supabase Auth) com rota protegida
- Foto (`@capacitor/camera`), GPS (`@capacitor/geolocation`)
- Lembrete de hidratação 30 min após registrar (`@capacitor/local-notifications`)
- CRUD completo na tabela `refeicoes_diario` e fotos no bucket `pratos-nutricao`
- SQL em `supabase/schema.sql`; APK gerado por `.github/workflows/android.yml`

---

# Passo a passo

Precisa ter instalado: **Node.js 22 ou mais novo** (`node -v`) e **Git**.

## 1. Supabase (banco, login e fotos)
1. Entre em https://supabase.com e crie um projeto (**New project**).
2. Abra **SQL Editor**, cole **todo** o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication > Sign In / Providers > Email**, desligue **Confirm email** e salve (assim o cadastro já entra direto).
4. Copie a **Project URL** e a chave **anon public** (ou **publishable**), em **Project Settings > API Keys** ou no botão **Connect**.
   Nunca use a chave `service_role` / `secret`.

## 2. Rodar no computador
Abra o terminal dentro da pasta do projeto:

    npm install
    cp .env.example .env      (no Prompt de Comando do Windows: copy .env.example .env)

Edite o arquivo `.env` com a URL e a chave do passo 1. Depois:

    npm run dev

Abra o endereço que aparecer (normalmente http://localhost:5173) e permita câmera, localização e notificações.
Para ver em formato de celular: F12 > ícone de celular.

## 3. GitHub
1. Em https://github.com/new crie o repositório `nutriplate-log`, **Public**, sem README.
2. No repositório: **Settings > Secrets and variables > Actions > New repository secret**. Crie os dois, com os mesmos valores do `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. No terminal, dentro da pasta (troque SEU-USUARIO):

        git init
        git add .
        git commit -m "NutriPlate Log: auth, camera, GPS, notificacao e CRUD"
        git branch -M main
        git remote add origin https://github.com/SEU-USUARIO/nutriplate-log.git
        git push -u origin main

O `.env` não é enviado (está no `.gitignore`).

## 4. APK
1. No GitHub, aba **Actions** > execução **Build Android APK** > espere ficar verde.
2. No fim da página, em **Artifacts**, baixe `app-debug-apk`.
3. Extraia o zip, passe o `app-debug.apk` para o celular Android e instale (permita "fontes desconhecidas").

Se criou os secrets só depois do push: **Actions > Re-run all jobs**.

## 5. Prints para entregar
Pode usar o APK no celular ou o navegador do computador.
1. Tela de login.
2. Formulário **com a foto e LAT/LON aparecendo** (tire o print **antes** de clicar em "Registrar refeição").
3. Supabase > **Table Editor > refeicoes_diario** mostrando o registro.
4. Supabase > **Storage > pratos-nutricao** (abra a pasta) mostrando a imagem.

Não exclua o registro antes de tirar os prints 3 e 4.
Entregue o link do repositório público + os prints.

## Dica para a apresentação
Para a notificação não demorar 30 min, mude `MINUTOS_LEMBRETE` para `1` em `src/services/nativeHardware.js`
(volte para `30` depois). No navegador a aba precisa ficar aberta; no Android o aviso pode atrasar um pouco
por causa da economia de bateria. Depois de mudar o código, para valer no APK é preciso fazer commit e push de novo.
