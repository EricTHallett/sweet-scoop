def signup_body(username="alice", password="Passw0rd!"):
	return {"username": username, "email": f"{username}@example.com",
		"password": password, "confirmPassword": password}

def test_signup_succeeds(client):
	res = client.post("/signup", json=signup_body())
	assert res.get_json()["success"] is True

def test_signup_rejects_weak_password(client):
	res = client.post("/signup", json=signup_body(password="password"))
	assert res.get_json()["success"] is False

def test_signup_rejects_duplicate_username(client):
	client.post("/signup", json=signup_body())
	res = client.post("/signup", json=signup_body())
	assert res.get_json()["success"] is False

def test_login_wrong_password_is_401(client):
	client.post("/signup", json=signup_body())
	res = client.post("/login", json={"username": "alice", "password": "WrongPass1!"})
	assert res.status_code == 401

def test_cart_requires_token(client):
	assert client.get("/cart").status_code == 401

def test_cart_rejects_tampered_token(client, make_user):
	headers = make_user()
	headers["Authorization"] += "x"
	assert client.get("/cart", headers=headers).status_code == 401

def test_public_users_route_is_gone(client):
	assert client.get("/users").status_code == 404

def test_login_returns_token(client):
	client.post("/signup", json=signup_body())
	res = client.post("/login", json={"username": "alice", "password": "Passw0rd!"})
	assert res.status_code == 200
	assert res.get_json()["token"]

