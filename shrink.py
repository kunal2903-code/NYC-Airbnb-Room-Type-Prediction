import joblib

model = joblib.load('Room_Type_Model.pkl')
forest = model.named_steps['classifier']
forest.estimators_ = forest.estimators_[:50]
forest.n_estimators = 50
joblib.dump(model, 'Room_Type_Model.pkl', compress=3)