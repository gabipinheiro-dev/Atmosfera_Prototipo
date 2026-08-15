# Atmosfera — App de Clima (com backend automático)

Protótipo de app de clima em **HTML + CSS + JavaScript**, com um pequeno
**backend em Python (Flask)** que guarda a chave da API OpenWeather no
servidor. Quem usa o app só busca uma cidade ou toca em "usar localização" —
nunca precisa ver, copiar ou colar nenhuma chave.

## Estrutura

```
.
├── app.py              → backend Flask (serve o site + faz proxy pra OpenWeather)
├── requirements.txt
├── .env.example         → modelo do arquivo de configuração da chave
└── static/
    ├── index.html
    ├── style.css
    └── script.js
```

## Como rodar (uma vez só, quem administra o app)

**1. Pegue uma chave gratuita da OpenWeather**
Crie uma conta em https://home.openweathermap.org/users/sign_up e gere uma
chave em https://home.openweathermap.org/api_keys. Pode levar alguns minutos
para ativar.

**2. Configure a chave**
Copie `.env.example` para `.env` (mesma pasta do `app.py`) e cole sua chave:

```
OPENWEATHER_API_KEY=sua_chave_aqui
```

**3. Instale as dependências**

```bash
pip install -r requirements.txt
```

**4. Rode o servidor**

```bash
python app.py
```

**5. Abra o app**
Acesse http://localhost:5000 no navegador. Pronto — o app já busca a
localização automaticamente e funciona sem qualquer configuração do lado do
usuário.

## Por que um backend?

Chamar a OpenWeather diretamente do navegador exigiria expor a chave no
código JavaScript, visível a qualquer pessoa que abrir o "inspecionar
elemento". Com o Flask no meio, a chave fica só no servidor (variável de
ambiente) e o front-end conversa apenas com os endpoints do próprio app:

- `GET /api/geocode?q=<cidade>` — busca cidades por nome
- `GET /api/reverse?lat=&lon=` — descobre o nome da cidade a partir de coordenadas
- `GET /api/weather?lat=&lon=` — clima atual + previsão + índice UV, já combinados

## Publicando em produção

Para deixar o app acessível na internet (não só localmente), hospede o Flask
em um serviço como Render, Railway, Fly.io ou um VPS, configurando
`OPENWEATHER_API_KEY` nas variáveis de ambiente da plataforma (nunca dentro
do código). Use um servidor WSGI como `gunicorn` em vez do `app.run()` de
desenvolvimento, por exemplo:

```bash
gunicorn -w 2 -b 0.0.0.0:8000 app:app
```
