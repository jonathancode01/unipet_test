#API de Predição (FastAPI em Python)

from fastapi import FastAPI
import joblib
import pandas as pd

# Carregar modelo treinado
modelo = joblib.load("modelo_triagem.pkl")

app = FastAPI(title="API de Triagem Veterinária")

@app.post("/classificar")
def classificar_dados(dados: dict):
    df = pd.DataFrame([dados])  # transformar JSON em dataframe
    pred = modelo.predict(df)[0]
    return {"prioridade": pred}


#BASH.. Rodar com 
#uvicorn api_ia:app --reload --host 0.0.0.0 --port 8000
