#Módulo de IA (Python + scikit-learn)

import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib

# 1. Carregar dados
dados = pd.read_csv("dados_triagem.csv")

# 2. Pré-processamento
X = dados.drop("prioridade", axis=1)
y = dados["prioridade"]

# 3. Divisão treino/teste
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 4. Treinar modelo
modelo = RandomForestClassifier(n_estimators=200, random_state=42)
modelo.fit(X_train, y_train)

# 5. Salvar modelo
joblib.dump(modelo, "modelo_triagem.pkl")
print("✅ Modelo treinado e salvo com sucesso!")
