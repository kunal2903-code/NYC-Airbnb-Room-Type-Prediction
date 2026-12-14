# NYC Airbnb Room-Type Prediction

A machine learning web app that predicts whether a New York City Airbnb listing is an **entire home/apartment**, a **private room** or a **shared room**.

**Live demo:** [Airbnb Room Type Prediction](https://nyc-airbnb-room-type-prediction-1-xf16.onrender.com/)

> The first prediction can take up to a minute if the server has been idle.

## Features

- Predicts the room type and shows the probability of each class
- Borough and neighbourhood selection (5 boroughs, 218 neighbourhoods)
- Input validation with Pydantic
- Responsive, animated interface with a server status indicator

## Tech stack

| Part     | Tools                        |
| -------- | ---------------------------- |
| Model    | scikit-learn, pandas, joblib |
| API      | FastAPI, Pydantic, Uvicorn   |
| Frontend | HTML, CSS, JavaScript        |
| Hosting  | Render                       |

## Model

A scikit-learn pipeline:

- **Numerical features:** median imputation and standard scaling
- **Categorical features:** most-frequent imputation and one-hot encoding
- **Classifier:** Random Forest with balanced class weights

The deployed model uses 50 of the original 200 trees so that it fits within 512 MB of memory. `shrink.py` performs this step.

### Input features

`neighbourhood_group`, `neighbourhood`, `latitude`, `longitude`, `price`, `minimum_nights`, `number_of_reviews`, `reviews_per_month`, `calculated_host_listings_count`, `availability_365`

## API

| Method | Endpoint   | Description                           |
| ------ | ---------- | ------------------------------------- |
| GET    | `/`        | Welcome message                       |
| POST   | `/predict` | Predicted room type and probabilities |

Example request body:

```json
{
  "neighbourhood_group": "Manhattan",
  "neighbourhood": "Chelsea",
  "latitude": 40.7465,
  "longitude": -74.0014,
  "price": 120,
  "minimum_nights": 2,
  "number_of_reviews": 20,
  "reviews_per_month": 1.0,
  "calculated_host_listings_count": 1,
  "availability_365": 180
}
```

## Run locally

Requires Python 3.11 or newer.

```bash
git clone https://github.com/kunal2903-code/NYC-Airbnb-Room-Type-Prediction.git
cd NYC-Airbnb-Room-Type-Prediction
pip install -r requirements.txt
uvicorn main:app --reload
```

To use your local API, set `API_URL` in `script.js` to `http://127.0.0.1:8000`. Then, in a second terminal:

```bash
python -m http.server 5500
```

Open http://localhost:5500. Interactive API docs are at http://127.0.0.1:8000/docs.

## Project structure

```
├── main.py               # FastAPI app
├── Room_Type_Model.pkl   # Trained model
├── shrink.py             # Reduces model size
├── requirements.txt
├── index.html
├── style.css
└── script.js
```

## Author

[kunal2903-code](https://github.com/kunal2903-code)
