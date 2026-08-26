<p align="center"> <img src="static/assets/logo-wordmark.svg" alt="Atmosfera" width="420"> </p> <p align="center"><strong>Um app de clima com dados reais, localização automática e zero fricção para quem usa.</strong></p>

Atmosfera é um protótipo full-stack de aplicativo de previsão do tempo. Em vez de pedir localização, cidade ou qualquer configuração manual, o app detecta onde você está e já mostra o clima — temperatura atual, sensação térmica, previsão hora a hora e para os próximos dias, tudo isso direto na tela, com um visual que muda conforme o céu lá fora.

<p align="center">
  <img src="https://img.shields.io/badge/Python-3670A0?style=flat&logo=python&logoColor=ffdd54" alt="Python">
  <img src="https://img.shields.io/badge/Flask-000000?style=flat&logo=flask&logoColor=white" alt="Flask">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS3">
</p>

---

## 💭 O que o Atmosfera faz

- 📍 **Localização automática** — assim que o app abre, ele já pede sua localização e carrega o clima local, sem nenhum clique extra
- 🔍 **Busca de cidade com autocomplete** — digite o nome de qualquer cidade e veja sugestões em tempo real
- ⏱️ **Previsão hora a hora** — as próximas 24 horas, em scroll horizontal
- 📅 **Previsão estendida** — visão dos próximos dias com mínima, máxima e chance de chuva
- 🌡️ **Alternância °C / °F** — troca de unidade com um toque, sem recarregar a página
- 🎨 **Fundo dinâmico** — o gradiente da tela muda de acordo com a condição climática real (sol, chuva, tempestade, neve, névoa)
- 🔒 **Chave de API protegida** — a chave da OpenWeather nunca é exposta no navegador; um backend em Python atua como intermediário seguro

## 🧱 Como foi construído

| Camada | Tecnologia |
|---|---|
| Front-end | HTML5, CSS3, JavaScript puro (sem frameworks) |
| Back-end | Python + Flask, como proxy seguro para a API |
| Dados climáticos | [OpenWeather](https://openweathermap.org/) (Geocoding, Current Weather e Forecast API) |
| Localização | Geolocation API nativa do navegador |
| Segurança | Variáveis de ambiente via `python-dotenv` — a chave de API nunca vai para o repositório |

O front-end nunca conversa diretamente com a OpenWeather: ele chama rotas locais (`/api/weather`, `/api/geocode`...) do servidor Flask, que é quem de fato guarda a chave e faz as chamadas externas. Isso significa que qualquer pessoa pode abrir o app sem nunca ver, digitar ou se preocupar com nenhuma credencial.

## 🚀 Como rodar localmente

```bash
# 1. Clone o repositório
git clone https://github.com/gabipinheiro-dev/Atmosfera_Prototipo.git
cd Atmosfera_Prototipo

# 2. Instale as dependências
pip install -r requirements.txt

# 3. Configure sua chave de API
cp .env.example .env
# abra o .env e cole sua chave gratuita da OpenWeatherMap
# (gere a sua em https://home.openweathermap.org/api_keys)

# 4. Rode o servidor
python app.py
```

Depois é só acessar **http://localhost:5000** no navegador.

## 📁 Estrutura do projeto

```
Atmosfera_Prototipo/
├── app.py                 # servidor Flask + proxy seguro da API
├── requirements.txt        # dependências Python
├── .env.example             # modelo de configuração da chave de API
└── static/
    ├── index.html          # estrutura da tela do app
    ├── style.css           # visual e responsividade
    └── script.js           # lógica de interação e chamadas à API
```

## 🛣️ Próximos passos

- [ ] Cache local para permitir uso offline com o último dado carregado
- [ ] Testes de usabilidade com usuários reais
- [ ] Versão mobile nativa (React Native)
- [ ] Deploy em produção (Render / Railway)

## 👩‍💻 Autoria

Desenvolvido por [Gabrielle Pinheiro](https://github.com/gabipinheiro-dev) como projeto de estudo em desenvolvimento full-stack.

---

<p align="center">Feito com 🌦️ e Python</p>
