# Criar o script de treinamento

#importa 'pandas"
import pandas as pd 
#importar 'sklearn.model_selection
from sklearn.model_selection import train_test_split
#
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
import joblib

# Carregar dados
df = pd.read_csv("dados_triagem_300.csv")

# Codificar especie
le = LabelEncoder()
df["especie"] = le.fit_transform(df["especie"])

X = df.drop("prioridade", axis=1)
y = df["prioridade"]

# Treino/teste
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# Modelo
modelo = RandomForestClassifier(n_estimators=200, random_state=42)
modelo.fit(X_train, y_train)

# Salvar modelo
joblib.dump(modelo, "modelo_triagem.pkl")
print("✅ Modelo treinado e salvo como modelo_triagem.pkl")


#python treinar_modelo.py
#Isso vai gerar o arquivo modelo_triagem.pkl.
