"""
Atmosfera — backend do protótipo de app de clima.

Este servidor tem duas funções:
  1. Servir os arquivos estáticos do front-end (index.html, style.css, script.js).
  2. Fazer de "ponte" (proxy) para a API da OpenWeather, guardando a chave
     apenas no servidor (variável de ambiente OPENWEATHER_API_KEY).

Assim, quem abre o app no navegador nunca vê nem digita nenhuma chave —
o front-end só conversa com os endpoints /api/... deste servidor.
"""

import os

import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

load_dotenv()  # lê o arquivo .env, se existir, e carrega as variáveis de ambiente

app = Flask(__name__, static_folder="static", static_url_path="")

OPENWEATHER_API_KEY = os.environ.get("OPENWEATHER_API_KEY", "").strip()

GEO_URL = "https://api.openweathermap.org/geo/1.0/direct"
REVERSE_GEO_URL = "https://api.openweathermap.org/geo/1.0/reverse"
CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather"
FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast"
UVI_URL = "https://api.openweathermap.org/data/2.5/uvi"

REQUEST_TIMEOUT = 10  # segundos


def _missing_key_response():
    return (
        jsonify(
            {
                "error": (
                    "O servidor ainda não tem uma OPENWEATHER_API_KEY configurada. "
                    "Veja o README.md para saber como configurar."
                )
            }
        ),
        500,
    )


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/geocode")
def geocode():
    """Busca cidades por nome (autocomplete)."""
    if not OPENWEATHER_API_KEY:
        return _missing_key_response()

    query = request.args.get("q", "").strip()
    if not query:
        return jsonify([])

    resp = requests.get(
        GEO_URL,
        params={"q": query, "limit": 5, "appid": OPENWEATHER_API_KEY},
        timeout=REQUEST_TIMEOUT,
    )
    return jsonify(resp.json()), resp.status_code


@app.route("/api/reverse")
def reverse_geocode():
    """Converte latitude/longitude em nome de cidade (para o botão de localização)."""
    if not OPENWEATHER_API_KEY:
        return _missing_key_response()

    lat = request.args.get("lat")
    lon = request.args.get("lon")
    if not lat or not lon:
        return jsonify({"error": "Parâmetros lat e lon são obrigatórios."}), 400

    resp = requests.get(
        REVERSE_GEO_URL,
        params={"lat": lat, "lon": lon, "limit": 1, "appid": OPENWEATHER_API_KEY},
        timeout=REQUEST_TIMEOUT,
    )
    return jsonify(resp.json()), resp.status_code


@app.route("/api/weather")
def weather():
    """Retorna clima atual + previsão (5 dias / passos de 3h) + índice UV, já combinados."""
    if not OPENWEATHER_API_KEY:
        return _missing_key_response()

    lat = request.args.get("lat")
    lon = request.args.get("lon")
    if not lat or not lon:
        return jsonify({"error": "Parâmetros lat e lon são obrigatórios."}), 400

    common_params = {
        "lat": lat,
        "lon": lon,
        "units": "metric",
        "lang": "pt_br",
        "appid": OPENWEATHER_API_KEY,
    }

    current_resp = requests.get(CURRENT_URL, params=common_params, timeout=REQUEST_TIMEOUT)
    if current_resp.status_code != 200:
        return jsonify(current_resp.json()), current_resp.status_code

    forecast_resp = requests.get(FORECAST_URL, params=common_params, timeout=REQUEST_TIMEOUT)
    forecast_list = forecast_resp.json().get("list", []) if forecast_resp.status_code == 200 else []

    # O índice UV é um endpoint separado e nem toda conta gratuita tem acesso —
    # se falhar, seguimos sem ele em vez de quebrar a resposta inteira.
    uvi_value = None
    try:
        uvi_resp = requests.get(
            UVI_URL,
            params={"lat": lat, "lon": lon, "appid": OPENWEATHER_API_KEY},
            timeout=5,
        )
        if uvi_resp.status_code == 200:
            uvi_value = uvi_resp.json().get("value")
    except requests.RequestException:
        pass

    return jsonify(
        {
            "current": current_resp.json(),
            "forecast": forecast_list,
            "uvi": uvi_value,
        }
    )


if __name__ == "__main__":
    if not OPENWEATHER_API_KEY:
        print(
            "\n⚠️  Aviso: variável de ambiente OPENWEATHER_API_KEY não encontrada.\n"
            "   O app vai abrir, mas as chamadas de clima vão falhar até você configurá-la.\n"
            "   Veja o README.md para instruções.\n"
        )
    app.run(debug=True, host="0.0.0.0", port=5000)
