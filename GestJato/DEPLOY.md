# 🚀 Como Fazer Deploy do GestJato no Render (GRÁTIS)

## Passo 1: Criar conta no Render
1. Acesse: https://render.com
2. Clique em "Get Started for Free"
3. Cadastre-se com seu email ou GitHub

## Passo 2: Conectar seu código
Você tem 2 opções:

### Opção A: Usando GitHub (Recomendado)
1. Primeiro, faça push do código para o GitHub:
   - Crie um repositório no GitHub
   - No Replit, abra o terminal (Shell)
   - Execute os comandos:
     ```bash
     git remote add origin https://github.com/SEU-USUARIO/gestjato.git
     git push -u origin main
     ```

2. No Render:
   - Clique em "New +" → "Web Service"
   - Conecte sua conta do GitHub
   - Selecione o repositório "gestjato"

### Opção B: Deploy Direto (Mais Rápido)
1. No Render, clique em "New +" → "Web Service"
2. Escolha "Deploy from public Git repository"
3. Cole a URL do seu repositório público

## Passo 3: Configurar o Deploy
1. **Name**: `gestjato` (ou o nome que quiser)
2. **Region**: Escolha qualquer região (ex: Oregon)
3. **Branch**: `main`
4. **Runtime**: Node
5. **Build Command**: `npm install && npm run build`
6. **Start Command**: `npm start`
7. **Plan**: Escolha **Free** (IMPORTANTE!)

## Passo 4: Adicionar Variáveis de Ambiente
1. Na seção "Environment Variables", clique em "Add Environment Variable"
2. Adicione:
   - **Key**: `DATABASE_URL`
   - **Value**: Cole a URL do seu banco Neon (você tem essa URL nas variáveis de ambiente do Replit)

Para pegar a DATABASE_URL do Replit:
- Vá em "Secrets" no Replit
- Copie o valor de `DATABASE_URL`

## Passo 5: Deploy!
1. Clique em "Create Web Service"
2. Aguarde o build (demora uns 3-5 minutos)
3. Pronto! Seu app estará no ar em: `https://gestjato.onrender.com`

## ⚠️ Importante Saber:
- **Plano Free**: O app "dorme" após 15 minutos sem uso
- **Primeiro acesso**: Pode demorar 30-50 segundos para "acordar"
- **Custos**: 100% GRÁTIS (750 horas/mês = mais que suficiente!)
- **Banco de dados**: Seu Neon continua grátis também!

## 🔧 Se der erro:
1. Verifique se a `DATABASE_URL` está correta
2. Olhe os logs no Render (aba "Logs")
3. Me chame que eu te ajudo! 😊

## 📱 Como usar depois do deploy:
1. Acesse: `https://gestjato.onrender.com`
2. Adicione à tela inicial do celular (funciona como app!)
3. Use normalmente - todos os dados ficam salvos no banco Neon
