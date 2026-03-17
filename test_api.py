import requests

def test_api():
    try:
        # Test HTML serving
        r = requests.get('http://localhost:5000')
        if r.status_code == 200:
            print("HTML template served successfully")
        
        # Test API prediction
        payload = {
            "age": 30,
            "bmi": 23.0,
            "glucose": 120,
            "bp": 120,
            "cholesterol": 180
        }
        r = requests.post('http://localhost:5000/api/predict', json=payload)
        if r.status_code == 200:
            print("API prediction successful")
            print(r.json()['diet'])
        else:
            print(f"API Failed: {r.status_code}")
            print(r.text)
    except Exception as e:
        print(f"Connection Failed: {e}")

if __name__ == "__main__":
    test_api()
